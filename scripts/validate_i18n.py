#!/usr/bin/env python3
"""ANANTA Wiki — Local i18n, SEO, Canonical, Hreflang & Asset Validator.

Standard-library-only validation script compatible with Python 3.10+
(verified for WSL2 Ubuntu Python 3.14.4).

Usage:
    python3 scripts/validate_i18n.py --root .
    python3 scripts/validate_i18n.py --root . --strict --json
"""

from __future__ import annotations

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from typing import Any
from urllib.parse import unquote, urlparse
import xml.etree.ElementTree as ET

SITE_ORIGIN = "https://anantawiki.app"
EXCLUDED_DIRS = {".git", ".github", "docs", "scripts", "node_modules"}
EXCLUDED_HTML_FILES = {"404.html"}

# Japanese Privacy Policy and Terms of Service were approved and published (33/33 parity).
DEFERRED_JA_URLS: set[str] = set()
DEFERRED_JA_PATHS: set[str] = set()

# Traditional Chinese (zh-Hant) legal pages are drafted on feature branch pending legal review (B4).
# They must remain noindex/nofollow, excluded from sitemap.xml, hreflang, search index, and public dropdowns.
ISOLATED_ZH_HANT_LEGAL_PATHS: set[str] = {
    "zh-hant/privacy/index.html",
    "zh-hant/terms/index.html",
}
ISOLATED_ZH_HANT_LEGAL_URLS: set[str] = {
    f"{SITE_ORIGIN}/zh-hant/privacy/",
    f"{SITE_ORIGIN}/zh-hant/terms/",
}

REQUIRED_SEARCH_KEYS = {"title", "category", "summary", "url", "keywords", "rank"}
UNRELEASED_LANG_SLUGS = ("/zh-tw/",)

ZH_HANT_PLACEHOLDER_PATTERNS = [
    (re.compile(r"\b(?:TBD|TBC)\b", re.IGNORECASE), "Placeholder token TBD/TBC detected"),
]
ZH_HANT_TERM_ERROR_PATTERNS = [
    (re.compile(r"台灣時間|台灣玩家|台灣版|台灣伺服器|台灣市場|面向台灣|台港澳|台灣地區|臺灣"), "Region label detected in public zh-Hant copy"),
    (re.compile(r"鳴浦區|金庫保全|新啓|龍栖村|里奇|混沌對策局|刷初始|氪金|數據庫|視頻|信息|幀率|黑客"), "Non-official or Mainland/stale term detected"),
    (re.compile(r"/zh-tw/|zh-TW\b"), "Legacy zh-TW / /zh-tw/ identifier detected"),
    (re.compile(r"[启体戏发装据链账帧]"), "Simplified Chinese character detected"),
]

# Hybrid heuristic checks for Japanese pages (warnings only; manual QA still required).
JP_PLACEHOLDER_PATTERNS = [
    (re.compile(r"\b(?:TBD|TBC)\b", re.IGNORECASE), "Placeholder token TBD/TBC detected"),
    (re.compile(r"公式発表待ち"), "Placeholder phrasing '公式発表待ち' used; prefer natural explicit sentence"),
]
JP_TERM_ERROR_PATTERNS = [
    (re.compile(r"タフィ(?!ー)"), "Possible misspelling 'タフィ' (official spelling: 'タフィー')"),
    (re.compile(r"中霄"), "Possible misspelling '中霄' (official name: '重霄')"),
    (re.compile(r"ノヴァシティ"), "Non-official city name 'ノヴァシティ' (official JP name: '新啓')"),
]

# Hybrid heuristic checks for Korean pages (warnings only; manual QA still required).
KO_PLACEHOLDER_PATTERNS = [
    (re.compile(r"\b(?:TBD|TBC)\b", re.IGNORECASE), "Placeholder token TBD/TBC detected"),
]
KO_TERM_ERROR_PATTERNS = [
    (re.compile(r"혼돈"), "Non-official term '혼돈' detected (official KR term: '카오스')"),
    (re.compile(r"노바\s*시티"), "Non-official city name '노바 시티' detected (official KR name: '신계' / '신계시')"),
    (re.compile(r"위란\s*호|웨이란"), "Non-official location name detected (official KR name: '미란호')"),
    (re.compile(r"밍푸\s*구"), "Non-official location name detected (official KR name: '명포구')"),
    (re.compile(r"롱치\s*마을|용치촌"), "Non-official location name detected (official KR name: '용서촌')"),
    (re.compile(r"벨룩시티\s*존"), "Non-official location name detected (official KR name: '석속구')"),
]

SITEMAP_NS = {
    "sm": "http://www.sitemaps.org/schemas/sitemap/0.9",
    "xhtml": "http://www.w3.org/1999/xhtml",
}


class PageParser(HTMLParser):
    """Lightweight HTML parser extracting SEO, i18n, links, and lang-menu metadata."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.html_lang: str | None = None
        self.canonicals: list[str] = []
        self.hreflangs: list[dict[str, str]] = []
        self.og_locale: str | None = None
        self.robots_content: str = ""
        self.local_refs: list[dict[str, str]] = []
        self.lang_menu_links: list[dict[str, Any]] = []
        self.body_text_parts: list[str] = []
        self._in_ignored_text = 0
        self._in_lang_menu = 0
        self._div_depth_at_lang_menu: list[int] = []
        self._div_depth = 0
        self._cur_lang_link: dict[str, Any] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): (v if v is not None else "") for k, v in attrs}
        t = tag.lower()

        if t == "html" and self.html_lang is None:
            self.html_lang = attr_map.get("lang")

        if t in {"script", "style", "noscript"}:
            self._in_ignored_text += 1

        if t == "meta":
            name = attr_map.get("name", "").lower()
            prop = attr_map.get("property", "").lower()
            content = attr_map.get("content", "")
            if name == "robots":
                self.robots_content = content
            if prop == "og:locale":
                self.og_locale = content

        if t == "link":
            rel_tokens = set(attr_map.get("rel", "").lower().split())
            href = attr_map.get("href", "").strip()
            if "canonical" in rel_tokens and href:
                self.canonicals.append(href)
            if "alternate" in rel_tokens and "hreflang" in attr_map and href:
                self.hreflangs.append(
                    {
                        "hreflang": attr_map.get("hreflang", "").strip(),
                        "href": href,
                    }
                )

        if t in {"a", "link", "script", "img"}:
            ref_attr = "src" if t in {"script", "img"} else "href"
            val = attr_map.get(ref_attr, "").strip()
            if val:
                self.local_refs.append({"tag": t, "attr": ref_attr, "value": val})

        if t == "div":
            self._div_depth += 1
            classes = set(attr_map.get("class", "").split())
            if "nav-lang-menu" in classes or attr_map.get("id") == "nav-lang-menu":
                self._in_lang_menu += 1
                self._div_depth_at_lang_menu.append(self._div_depth)

        if self._in_lang_menu > 0 and t in {"a", "span", "button"}:
            role = attr_map.get("role", "").lower()
            classes = set(attr_map.get("class", "").split())
            if role == "menuitem" or "nav-lang-option" in classes:
                self._cur_lang_link = {
                    "tag": t,
                    "href": attr_map.get("href", "").strip(),
                    "aria_disabled": attr_map.get("aria-disabled", "").lower(),
                    "classes": sorted(classes),
                    "text": "",
                }

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in {"script", "style", "noscript"} and self._in_ignored_text > 0:
            self._in_ignored_text -= 1

        if self._cur_lang_link is not None and t == self._cur_lang_link["tag"]:
            self._cur_lang_link["text"] = " ".join(self._cur_lang_link["text"].split())
            self.lang_menu_links.append(self._cur_lang_link)
            self._cur_lang_link = None

        if t == "div":
            if self._div_depth_at_lang_menu and self._div_depth == self._div_depth_at_lang_menu[-1]:
                self._div_depth_at_lang_menu.pop()
                self._in_lang_menu -= 1
            if self._div_depth > 0:
                self._div_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._in_ignored_text == 0:
            self.body_text_parts.append(data)
        if self._cur_lang_link is not None:
            self._cur_lang_link["text"] += data


def rel_html_to_canonical(rel_posix: str) -> str:
    p = rel_posix.replace("\\", "/").lstrip("./")
    if p == "index.html":
        return f"{SITE_ORIGIN}/"
    if p.endswith("/index.html"):
        return f"{SITE_ORIGIN}/{p[:-len('index.html')]}"
    return f"{SITE_ORIGIN}/{p}"


def url_to_rel_path(url: str) -> str | None:
    parsed = urlparse(url)
    if parsed.scheme and parsed.netloc:
        if f"{parsed.scheme}://{parsed.netloc}" != SITE_ORIGIN:
            return None
        path = unquote(parsed.path)
    else:
        path = unquote(parsed.path)
    if not path or path == "/":
        return "index.html"
    rel = path.lstrip("/")
    if rel.endswith("/"):
        return f"{rel}index.html"
    return rel


def is_noindex(robots_content: str) -> bool:
    tokens = [tok.strip().lower() for tok in robots_content.split(",")]
    return "noindex" in tokens


def resolve_local_target(root: Path, page_path: Path, ref: str) -> Path | None:
    if not ref or ref.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
        return None
    if ref.startswith(("http://", "https://", "//")):
        full = f"https:{ref}" if ref.startswith("//") else ref
        parsed = urlparse(full)
        if f"{parsed.scheme}://{parsed.netloc}" != SITE_ORIGIN:
            return None
        rel = unquote(parsed.path)
        if not rel or rel == "/":
            return root / "index.html"
        target = root / rel.lstrip("/")
        if rel.endswith("/") or target.is_dir():
            return target / "index.html"
        return target

    clean = ref.split("#", 1)[0].split("?", 1)[0]
    if not clean:
        return None
    clean = unquote(clean)
    if clean.startswith("/"):
        target = root / clean.lstrip("/")
    else:
        target = (page_path.parent / clean).resolve()

    if clean.endswith("/"):
        return target / "index.html"
    if target.is_dir():
        return target / "index.html"
    return target


def add_issue(
    bucket: list[dict[str, str]],
    code: str,
    message: str,
    file: str | None = None,
    url: str | None = None,
) -> None:
    item: dict[str, str] = {"code": code, "message": message}
    if file:
        item["file"] = file
    if url:
        item["url"] = url
    bucket.append(item)


def discover_html_files(root: Path) -> list[Path]:
    found: list[Path] = []
    for path in sorted(root.rglob("*.html")):
        rel_parts = path.relative_to(root).parts
        if any(part in EXCLUDED_DIRS for part in rel_parts):
            continue
        found.append(path)
    return found


def validate_sitemap(
    root: Path,
    public_pages: dict[str, dict[str, Any]],
    errors: list[dict[str, str]],
    warnings: list[dict[str, str]],
) -> tuple[int, set[str]]:
    sitemap_path = root / "sitemap.xml"
    if not sitemap_path.exists():
        add_issue(errors, "SITEMAP_MISSING", "sitemap.xml not found", file="sitemap.xml")
        return 0, set()

    try:
        tree = ET.parse(sitemap_path)
    except ET.ParseError as exc:
        add_issue(errors, "SITEMAP_INVALID_XML", f"Invalid XML in sitemap.xml: {exc}", file="sitemap.xml")
        return 0, set()

    xml_root = tree.getroot()
    url_nodes = xml_root.findall("sm:url", SITEMAP_NS)
    if not url_nodes:
        # Handle sitemap without namespace defensively.
        url_nodes = xml_root.findall("url")

    seen_locs: set[str] = set()
    sitemap_alternates: dict[str, dict[str, str]] = {}

    for node in url_nodes:
        loc_el = node.find("sm:loc", SITEMAP_NS)
        if loc_el is None:
            loc_el = node.find("loc")
        if loc_el is None or not (loc_el.text or "").strip():
            add_issue(errors, "SITEMAP_EMPTY_LOC", "Empty <loc> entry in sitemap.xml", file="sitemap.xml")
            continue

        loc = loc_el.text.strip()
        if loc in seen_locs:
            add_issue(errors, "SITEMAP_DUPLICATE", f"Duplicate sitemap URL: {loc}", file="sitemap.xml", url=loc)
        seen_locs.add(loc)

        if loc in DEFERRED_JA_URLS or loc in ISOLATED_ZH_HANT_LEGAL_URLS:
            add_issue(
                errors,
                "SITEMAP_DEFERRED_LEGAL",
                f"Deferred/isolated legal page must not appear in sitemap.xml: {loc}",
                file="sitemap.xml",
                url=loc,
            )

        if loc not in public_pages:
            add_issue(
                errors,
                "SITEMAP_MISSING_TARGET",
                f"Sitemap URL has no corresponding public indexable HTML page: {loc}",
                file="sitemap.xml",
                url=loc,
            )
            continue

        alt_map: dict[str, str] = {}
        for link_el in node.findall("xhtml:link", SITEMAP_NS):
            hl = (link_el.attrib.get("hreflang") or "").strip()
            href = (link_el.attrib.get("href") or "").strip()
            if hl and href:
                alt_map[hl] = href
                if href in DEFERRED_JA_URLS or href in ISOLATED_ZH_HANT_LEGAL_URLS:
                    add_issue(
                        errors,
                        "SITEMAP_HREFLANG_DEFERRED",
                        f"Sitemap hreflang targets deferred/isolated legal page: {href}",
                        file="sitemap.xml",
                        url=loc,
                    )
                elif href not in public_pages:
                    add_issue(
                        errors,
                        "SITEMAP_HREFLANG_MISSING",
                        f"Sitemap hreflang targets missing/non-indexable page: {href}",
                        file="sitemap.xml",
                        url=loc,
                    )
        if alt_map:
            sitemap_alternates[loc] = alt_map

    # Check every public indexable page is listed in sitemap.xml.
    for canon_url, info in sorted(public_pages.items()):
        if canon_url not in seen_locs:
            add_issue(
                errors,
                "PUBLIC_PAGE_NOT_IN_SITEMAP",
                f"Public indexable page missing from sitemap.xml: {canon_url}",
                file=info["rel_path"],
                url=canon_url,
            )

    # Compare sitemap xhtml:link alternates with HTML hreflang tags when alternates exist.
    for loc, sm_alts in sitemap_alternates.items():
        html_alts = public_pages.get(loc, {}).get("hreflang_map", {})
        if sm_alts != html_alts:
            add_issue(
                warnings,
                "SITEMAP_HREFLANG_MISMATCH",
                f"Sitemap alternates differ from HTML hreflang tags for {loc}",
                file="sitemap.xml",
                url=loc,
            )

    return len(url_nodes), seen_locs


def validate_search_index(
    root: Path,
    rel_index_path: str,
    lang_prefix: str,
    errors: list[dict[str, str]],
    warnings: list[dict[str, str]],
    required: bool,
) -> dict[str, Any]:
    index_path = root / rel_index_path
    summary = {"file": rel_index_path, "exists": index_path.exists(), "entries": 0}
    if not index_path.exists():
        if required:
            add_issue(errors, "SEARCH_INDEX_MISSING", f"Required search index missing: {rel_index_path}", file=rel_index_path)
        return summary

    try:
        raw = json.loads(index_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        add_issue(errors, "SEARCH_INDEX_INVALID_JSON", f"Failed to parse {rel_index_path}: {exc}", file=rel_index_path)
        return summary

    if not isinstance(raw, list):
        add_issue(errors, "SEARCH_INDEX_NOT_ARRAY", f"{rel_index_path} must be a JSON array", file=rel_index_path)
        return summary

    summary["entries"] = len(raw)
    seen_urls: set[str] = set()
    root_resolved = root.resolve()

    for idx, entry in enumerate(raw):
        if not isinstance(entry, dict):
            add_issue(errors, "SEARCH_ENTRY_INVALID", f"Entry #{idx} is not an object", file=rel_index_path)
            continue
        missing = sorted(REQUIRED_SEARCH_KEYS - set(entry.keys()))
        if missing:
            add_issue(
                errors,
                "SEARCH_ENTRY_MISSING_KEYS",
                f"Entry #{idx} missing keys: {', '.join(missing)}",
                file=rel_index_path,
            )
            continue

        if not isinstance(entry["keywords"], list):
            add_issue(errors, "SEARCH_ENTRY_KEYWORDS_TYPE", f"Entry #{idx} 'keywords' must be a list", file=rel_index_path)
        if not isinstance(entry["rank"], (int, float)):
            add_issue(errors, "SEARCH_ENTRY_RANK_TYPE", f"Entry #{idx} 'rank' must be numeric", file=rel_index_path)

        url = str(entry["url"]).strip()
        if not url:
            add_issue(errors, "SEARCH_ENTRY_EMPTY_URL", f"Entry #{idx} has empty URL", file=rel_index_path)
            continue
        if url.startswith("/"):
            add_issue(
                warnings,
                "SEARCH_ENTRY_ABSOLUTE_URL",
                f"Entry #{idx} URL starts with '/': {url} (expected relative to search base)",
                file=rel_index_path,
                url=url,
            )
        if url in seen_urls:
            add_issue(errors, "SEARCH_ENTRY_DUPLICATE_URL", f"Duplicate search-index URL: {url}", file=rel_index_path, url=url)
        seen_urls.add(url)

        base_url = url.split("#", 1)[0].split("?", 1)[0]
        if base_url.startswith(("http://", "https://")):
            continue
        if lang_prefix:
            target = (root / lang_prefix.strip("/") / base_url.lstrip("/")).resolve()
        else:
            target = (root / base_url.lstrip("/")).resolve()

        if base_url == "" or base_url.endswith("/"):
            target = target / "index.html"
        elif target.is_dir():
            target = target / "index.html"

        try:
            target.relative_to(root_resolved)
        except ValueError:
            add_issue(errors, "SEARCH_ENTRY_ESCAPES_ROOT", f"Entry #{idx} escapes repo root: {url}", file=rel_index_path, url=url)
            continue

        if not target.exists():
            add_issue(
                errors,
                "SEARCH_ENTRY_DEAD_PATH",
                f"Entry #{idx} target does not exist: {target.relative_to(root_resolved).as_posix()}",
                file=rel_index_path,
                url=url,
            )

    return summary


def validate_repo(root: Path) -> dict[str, Any]:
    errors: list[dict[str, str]] = []
    warnings: list[dict[str, str]] = []

    if not root.exists() or not root.is_dir():
        add_issue(errors, "ROOT_NOT_FOUND", f"Repository root not found: {root}")
        return {"root": str(root), "errors": errors, "warnings": warnings, "summary": {}}

    root = root.resolve()
    html_files = discover_html_files(root)

    public_pages: dict[str, dict[str, Any]] = {}
    excluded_404_count = 0
    en_pages: list[str] = []
    ja_pages: list[str] = []
    ko_pages: list[str] = []
    zh_hant_pages: list[str] = []
    isolated_zh_hant_count = 0

    for html_path in html_files:
        rel_posix = html_path.relative_to(root).as_posix()
        parser = PageParser()
        try:
            content = html_path.read_text(encoding="utf-8")
        except OSError as exc:
            add_issue(errors, "READ_ERROR", f"Cannot read HTML file: {exc}", file=rel_posix)
            continue
        parser.feed(content)

        if rel_posix in EXCLUDED_HTML_FILES:
            excluded_404_count += 1
            if not is_noindex(parser.robots_content):
                add_issue(warnings, "404_NOT_NOINDEX", "404.html should remain noindex", file=rel_posix)
            continue

        if rel_posix in DEFERRED_JA_PATHS:
            add_issue(
                errors,
                "DEFERRED_LEGAL_EXISTS",
                f"Deferred legal page exists before legal review clearance: {rel_posix}",
                file=rel_posix,
            )

        if rel_posix in ISOLATED_ZH_HANT_LEGAL_PATHS:
            isolated_zh_hant_count += 1
            if not is_noindex(parser.robots_content):
                add_issue(
                    errors,
                    "ISOLATED_LEGAL_NOT_NOINDEX",
                    f"Unapproved zh-Hant legal draft must carry noindex: {rel_posix}",
                    file=rel_posix,
                )
            if parser.hreflangs:
                add_issue(
                    errors,
                    "ISOLATED_LEGAL_HAS_HREFLANG",
                    f"Unapproved zh-Hant legal draft must not emit hreflang: {rel_posix}",
                    file=rel_posix,
                )
            continue

        expected_canon = rel_html_to_canonical(rel_posix)
        is_ja = rel_posix.startswith("ja/")
        is_ko = rel_posix.startswith("ko/")
        is_zh_hant = rel_posix.startswith("zh-hant/")
        expected_lang = "ja" if is_ja else ("ko" if is_ko else ("zh-hant" if is_zh_hant else "en"))

        if is_ja:
            ja_pages.append(expected_canon)
        elif is_ko:
            ko_pages.append(expected_canon)
        elif is_zh_hant:
            zh_hant_pages.append(expected_canon)
        else:
            en_pages.append(expected_canon)

        # <html lang> check
        actual_lang = (parser.html_lang or "").strip()
        actual_lang_l = actual_lang.lower()
        if not actual_lang:
            add_issue(errors, "MISSING_HTML_LANG", "Missing <html lang> attribute", file=rel_posix)
        elif expected_lang == "ja" and not actual_lang_l.startswith("ja"):
            add_issue(errors, "WRONG_HTML_LANG", f"Expected lang='ja', found lang='{actual_lang}'", file=rel_posix)
        elif expected_lang == "ko" and not actual_lang_l.startswith("ko"):
            add_issue(errors, "WRONG_HTML_LANG", f"Expected lang='ko', found lang='{actual_lang}'", file=rel_posix)
        elif expected_lang == "zh-hant" and actual_lang != "zh-Hant":
            add_issue(errors, "WRONG_HTML_LANG", f"Expected lang='zh-Hant', found lang='{actual_lang}'", file=rel_posix)
        elif expected_lang == "en" and not actual_lang_l.startswith("en"):
            add_issue(errors, "WRONG_HTML_LANG", f"Expected lang='en', found lang='{actual_lang}'", file=rel_posix)

        # Canonical checks
        if len(parser.canonicals) == 0:
            add_issue(errors, "MISSING_CANONICAL", f"Missing canonical tag (expected {expected_canon})", file=rel_posix)
        elif len(parser.canonicals) > 1:
            add_issue(errors, "MULTIPLE_CANONICALS", f"Multiple canonical tags found: {parser.canonicals}", file=rel_posix)
        else:
            canon = parser.canonicals[0]
            if canon != expected_canon:
                add_issue(
                    errors,
                    "CANONICAL_MISMATCH",
                    f"Canonical mismatch: found '{canon}', expected '{expected_canon}'",
                    file=rel_posix,
                    url=canon,
                )

        # robots noindex check for public pages
        if is_noindex(parser.robots_content):
            add_issue(warnings, "PUBLIC_PAGE_NOINDEX", f"Public page carries noindex: {rel_posix}", file=rel_posix)

        # og:locale advisory check
        if is_ja and parser.og_locale and parser.og_locale != "ja_JP":
            add_issue(warnings, "OG_LOCALE_MISMATCH", f"JP page og:locale is '{parser.og_locale}', expected 'ja_JP'", file=rel_posix)
        elif is_ko and parser.og_locale != "ko_KR":
            add_issue(warnings, "OG_LOCALE_MISMATCH", f"KO page og:locale is '{parser.og_locale}', expected 'ko_KR'", file=rel_posix)
        elif not is_ja and not is_ko and not is_zh_hant and parser.og_locale != "en_US":
            add_issue(warnings, "OG_LOCALE_MISMATCH", f"EN page og:locale is '{parser.og_locale}', expected 'en_US'", file=rel_posix)
        elif is_zh_hant and parser.og_locale:
            add_issue(errors, "OG_LOCALE_FORBIDDEN_ZH_HANT", f"zh-Hant page must omit og:locale (no valid region-neutral OG locale); found '{parser.og_locale}'", file=rel_posix)

        # Duplicate hreflang codes check
        hreflang_map: dict[str, str] = {}
        for hl in parser.hreflangs:
            code = hl["hreflang"]
            href = hl["href"]
            if code in hreflang_map:
                add_issue(errors, "HREFLANG_DUPLICATE", f"Duplicate hreflang='{code}' on page", file=rel_posix, url=href)
            hreflang_map[code] = href

            if href in DEFERRED_JA_URLS or href in ISOLATED_ZH_HANT_LEGAL_URLS:
                add_issue(
                    errors,
                    "HREFLANG_DEFERRED_LEGAL",
                    f"hreflang='{code}' targets deferred/isolated legal page: {href}",
                    file=rel_posix,
                    url=href,
                )

        # Validate language dropdown menu entries (if present).
        for item in parser.lang_menu_links:
            href = item["href"]
            txt = item["text"]
            is_disabled = item["aria_disabled"] == "true" or "is-disabled" in item["classes"]
            if item["tag"] == "a" and href:
                if any(slug in href for slug in UNRELEASED_LANG_SLUGS):
                    add_issue(
                        errors,
                        "DROPDOWN_UNRELEASED_LANG_LINK",
                        f"Language dropdown links to unreleased language: {href}",
                        file=rel_posix,
                        url=href,
                    )
                if href in DEFERRED_JA_URLS or href in ISOLATED_ZH_HANT_LEGAL_URLS or (is_disabled and href):
                    add_issue(
                        errors,
                        "DROPDOWN_INVALID_LINK",
                        f"Invalid or disabled dropdown anchor href: {href} ({txt})",
                        file=rel_posix,
                        url=href,
                    )
                resolved_menu = resolve_local_target(root, html_path, href)
                if resolved_menu is not None and not resolved_menu.exists():
                    add_issue(
                        errors,
                        "DROPDOWN_UNPUBLISHED_TARGET",
                        f"Language dropdown links to unpublished local target: {href}",
                        file=rel_posix,
                        url=href,
                    )
                if (
                    not is_ja
                    and not is_ko
                    and not is_zh_hant
                    and rel_posix != "index.html"
                    and href.rstrip("/") == f"{SITE_ORIGIN}/ja"
                    and "日本語トップ" not in txt
                ):
                    add_issue(
                        warnings,
                        "DROPDOWN_FALLBACK_LABEL",
                        f"EN fallback link to /ja/ should use label '日本語トップ', found '{txt}'",
                        file=rel_posix,
                        url=href,
                    )

        # Check local internal href/src paths on /ja/ and /ko/ pages (and flag broken site-local links on EN too as warnings).
        is_localized = is_ja or is_ko or is_zh_hant
        for ref in parser.local_refs:
            target = resolve_local_target(root, html_path, ref["value"])
            if target is None:
                continue
            try:
                target.relative_to(root)
            except ValueError:
                add_issue(
                    errors if is_localized else warnings,
                    "LOCAL_PATH_ESCAPES_ROOT",
                    f"{ref['tag']}[{ref['attr']}] escapes repo root: {ref['value']}",
                    file=rel_posix,
                )
                continue
            if not target.exists():
                add_issue(
                    errors if is_localized else warnings,
                    "BROKEN_LOCAL_PATH",
                    f"Broken {ref['tag']}[{ref['attr']}] target: {ref['value']}",
                    file=rel_posix,
                )

        # Hybrid JP / KO wording/terminology QA warnings.
        if is_ja:
            body_text = " ".join(parser.body_text_parts)
            for pattern, msg in JP_PLACEHOLDER_PATTERNS + JP_TERM_ERROR_PATTERNS:
                if pattern.search(body_text):
                    add_issue(warnings, "JP_TEXT_QA", msg, file=rel_posix)
        elif is_ko:
            body_text = " ".join(parser.body_text_parts)
            for pattern, msg in KO_PLACEHOLDER_PATTERNS + KO_TERM_ERROR_PATTERNS:
                if pattern.search(body_text):
                    add_issue(warnings, "KO_TEXT_QA", msg, file=rel_posix)
        elif is_zh_hant:
            body_text = " ".join(parser.body_text_parts)
            for pattern, msg in ZH_HANT_PLACEHOLDER_PATTERNS + ZH_HANT_TERM_ERROR_PATTERNS:
                if pattern.search(body_text):
                    add_issue(warnings, "ZH_HANT_TEXT_QA", msg, file=rel_posix)

        if expected_canon in public_pages:
            add_issue(
                errors,
                "DUPLICATE_CANONICAL_URL",
                f"Duplicate canonical destination: {expected_canon}",
                file=rel_posix,
                url=expected_canon,
            )
        else:
            public_pages[expected_canon] = {
                "rel_path": rel_posix,
                "is_ja": is_ja,
                "is_ko": is_ko,
                "is_zh_hant": is_zh_hant,
                "hreflang_map": hreflang_map,
                "noindex": is_noindex(parser.robots_content),
            }

    # Check bidirectional hreflang reciprocity and x-default rules.
    for url, info in sorted(public_pages.items()):
        hl_map: dict[str, str] = info["hreflang_map"]
        if not hl_map:
            continue

        # Must include self-reference when hreflang is present.
        self_lang = "ja-JP" if info["is_ja"] else ("ko-KR" if info["is_ko"] else ("zh-Hant" if info["is_zh_hant"] else "en"))
        if hl_map.get(self_lang) != url:
            add_issue(
                errors,
                "HREFLANG_MISSING_SELF",
                f"Page with hreflang must self-reference hreflang='{self_lang}' -> '{url}'",
                file=info["rel_path"],
                url=url,
            )

        # Validate targets & reciprocity.
        for code, target_url in sorted(hl_map.items()):
            if code == "x-default":
                if not info["is_ja"] and not info["is_ko"] and not info["is_zh_hant"] and target_url != url:
                    add_issue(
                        errors,
                        "X_DEFAULT_NOT_EN",
                        f"x-default on EN page should point to EN canonical '{url}', found '{target_url}'",
                        file=info["rel_path"],
                        url=target_url,
                    )
                elif info["is_ja"] or info["is_ko"] or info["is_zh_hant"]:
                    en_target = hl_map.get("en")
                    if not en_target or target_url != en_target:
                        add_issue(
                            errors,
                            "X_DEFAULT_NOT_EN",
                            f"x-default on localized page must match its EN counterpart '{en_target}', found '{target_url}'",
                            file=info["rel_path"],
                            url=target_url,
                        )
                continue

            if target_url not in public_pages:
                add_issue(
                    errors,
                    "HREFLANG_UNPUBLISHED_TARGET",
                    f"hreflang='{code}' targets missing/unpublished page: {target_url}",
                    file=info["rel_path"],
                    url=target_url,
                )
                continue

            target_info = public_pages[target_url]
            if target_info["noindex"]:
                add_issue(
                    errors,
                    "HREFLANG_TARGET_NOINDEX",
                    f"hreflang='{code}' targets noindex page: {target_url}",
                    file=info["rel_path"],
                    url=target_url,
                )
                continue

            expected_back_code = "ja-JP" if info["is_ja"] else ("ko-KR" if info["is_ko"] else ("zh-Hant" if info["is_zh_hant"] else "en"))
            back_href = target_info["hreflang_map"].get(expected_back_code)
            if back_href != url:
                add_issue(
                    errors,
                    "HREFLANG_NOT_RECIPROCAL",
                    f"Non-reciprocal hreflang: '{url}' -> '{target_url}' ({code}), but target lacks '{expected_back_code}' -> '{url}'",
                    file=info["rel_path"],
                    url=target_url,
                )

    sitemap_count, _ = validate_sitemap(root, public_pages, errors, warnings)
    en_idx = validate_search_index(root, "assets/search/search-index.json", "", errors, warnings, required=True)
    ja_idx = validate_search_index(
        root,
        "assets/search/search-index-ja.json",
        "ja/",
        errors,
        warnings,
        required=len(ja_pages) > 0,
    )
    ko_idx = validate_search_index(
        root,
        "assets/search/search-index-ko.json",
        "ko/",
        errors,
        warnings,
        required=len(ko_pages) > 0,
    )
    zh_hant_idx = validate_search_index(
        root,
        "assets/search/search-index-zh-hant.json",
        "zh-hant/",
        errors,
        warnings,
        required=len(zh_hant_pages) > 0,
    )

    paired_count = sum(1 for info in public_pages.values() if info["hreflang_map"])

    return {
        "root": str(root),
        "summary": {
            "total_html_files": len(html_files),
            "public_canonical_pages": len(public_pages),
            "en_pages": len(en_pages),
            "ja_pages": len(ja_pages),
            "ko_pages": len(ko_pages),
            "zh_hant_pages": len(zh_hant_pages),
            "isolated_zh_hant_legal": isolated_zh_hant_count,
            "excluded_404_files": excluded_404_count,
            "sitemap_urls": sitemap_count,
            "pages_with_hreflang": paired_count,
            "en_search_index_entries": en_idx["entries"],
            "ja_search_index_present": ja_idx["exists"],
            "ja_search_index_entries": ja_idx["entries"],
            "ko_search_index_present": ko_idx["exists"],
            "ko_search_index_entries": ko_idx["entries"],
            "zh_hant_search_index_present": zh_hant_idx["exists"],
            "zh_hant_search_index_entries": zh_hant_idx["entries"],
            "error_count": len(errors),
            "warning_count": len(warnings),
        },
        "errors": errors,
        "warnings": warnings,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate ANANTA Wiki i18n, canonical, hreflang, sitemap, and search-index integrity.")
    parser.add_argument("--root", default=".", help="Path to repository root (default: current directory)")
    parser.add_argument("--strict", action="store_true", help="Treat warnings as errors (non-zero exit code)")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args(argv)

    result = validate_repo(Path(args.root))
    has_errors = len(result["errors"]) > 0
    has_warnings = len(result["warnings"]) > 0

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        s = result["summary"]
        print("=== ANANTA Wiki i18n Validation Summary ===")
        print(f"Root:                   {result['root']}")
        print(f"Total HTML (excl docs): {s.get('total_html_files', 0)}")
        print(f"Public canonical pages: {s.get('public_canonical_pages', 0)} (EN: {s.get('en_pages', 0)}, JA: {s.get('ja_pages', 0)}, KO: {s.get('ko_pages', 0)}, zh-Hant: {s.get('zh_hant_pages', 0)})")
        print(f"Isolated legal drafts:  {s.get('isolated_zh_hant_legal', 0)}")
        print(f"Excluded 404.html:      {s.get('excluded_404_files', 0)}")
        print(f"Sitemap URLs:           {s.get('sitemap_urls', 0)}")
        print(f"Pages with hreflang:    {s.get('pages_with_hreflang', 0)}")
        print(f"EN search-index items:  {s.get('en_search_index_entries', 0)}")
        print(f"JA search-index:        {'present (' + str(s.get('ja_search_index_entries', 0)) + ' items)' if s.get('ja_search_index_present') else 'not present (optional until JA launch)'}")
        print(f"KO search-index:        {'present (' + str(s.get('ko_search_index_entries', 0)) + ' items)' if s.get('ko_search_index_present') else 'not present (optional until KO launch)'}")
        print(f"zh-Hant search-index:   {'present (' + str(s.get('zh_hant_search_index_entries', 0)) + ' items)' if s.get('zh_hant_search_index_present') else 'not present'}")
        print(f"Errors:                 {s.get('error_count', 0)}")
        print(f"Warnings:               {s.get('warning_count', 0)}")

        if result["errors"]:
            print("\n--- ERRORS ---")
            for err in result["errors"]:
                loc = f" [{err['file']}]" if err.get("file") else ""
                print(f"  [ERROR] {err['code']}{loc}: {err['message']}")

        if result["warnings"]:
            print("\n--- WARNINGS ---")
            for warn in result["warnings"]:
                loc = f" [{warn['file']}]" if warn.get("file") else ""
                print(f"  [WARN]  {warn['code']}{loc}: {warn['message']}")

        if not has_errors and not (args.strict and has_warnings):
            print("\nResult: PASS")
        else:
            print("\nResult: FAIL")

    if has_errors or (args.strict and has_warnings):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

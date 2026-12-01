#!/usr/bin/env python3
"""
Bundle one built page from dist/ into a single self-contained HTML file, for
publishing as a claude.ai artifact during design rounds.

    npm run build && python3 scripts/bundle-artifact.py rounds/r3 docs/studies/home.html

Inlines the page's stylesheets, its Latin font files and the logo as data
URIs, drops the other font subsets to keep the file small, points links to
other pages at "#" (they do not exist inside an artifact), and strips the
<html>/<head>/<body> wrapper, which the artifact host supplies.
"""
import base64
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"


def data_uri(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def inline_css(css: str) -> str:
    # Keep only the Latin subsets; each @font-face block names one file.
    def face(m: re.Match) -> str:
        block = m.group(0)
        url = re.search(r"url\((/_astro/[^)]+\.woff2)\)", block)
        if not url or "-latin-wght" not in url.group(1):
            return ""
        uri = data_uri(DIST / url.group(1).lstrip("/"), "font/woff2")
        return block.replace(url.group(1), uri)

    return re.sub(r"@font-face\s*{[^}]*}", face, css)


def main(page: str, out: str) -> None:
    html = (DIST / page / "index.html").read_text()

    def link(m: re.Match) -> str:
        css = (DIST / m.group(1).lstrip("/")).read_text()
        return f"<style>{inline_css(css)}</style>"

    html = re.sub(r'<link rel="stylesheet" href="(/_astro/[^"]+\.css)"\s*/?>', link, html)
    logo = data_uri(DIST / "logo.svg", "image/svg+xml")
    html = html.replace('src="/logo.svg"', f'src="{logo}"')
    html = re.sub(r'<link rel="(icon|canonical|alternate)"[^>]*>', "", html)
    html = re.sub(r'href="/[^"#]*(#[^"]*)?"', lambda m: f'href="{m.group(1) or "#"}"', html)

    head = re.search(r"<head>(.*?)</head>", html, re.S).group(1)
    body = re.search(r"<body[^>]*>(.*)</body>", html, re.S).group(1)
    keep = "".join(re.findall(r"<title>.*?</title>|<style[^>]*>.*?</style>|<script[^>]*>.*?</script>", head, re.S))
    page_out = keep + "<style>:root{color-scheme:dark}body{background:#0b0d10}</style>" + body
    Path(out).write_text(page_out)
    print(f"{out}: {len(page_out) // 1024} KB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

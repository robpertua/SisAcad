#!/usr/bin/env python3
"""Rebuild assets/guides.json for the guide search. Run after adding or renaming a guide."""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"about", "contact", "disclaimer", "privacy-policy", "guides"}
out = []
for page in sorted((ROOT / "pages").glob("*.html")):
    if page.stem in SKIP:
        continue
    s = page.read_text(encoding="utf-8")
    title = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)[1]
    desc = re.search(r'<meta name="description" content="([^"]*)"', s)[1]
    out.append({"url": f"/pages/{page.stem}", "title": html.unescape(re.sub("<[^>]+>", "", title)).strip(), "text": html.unescape(desc)})
(ROOT / "assets/guides.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(out), "guides")

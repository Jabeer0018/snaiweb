"""Run after npm run build:preview. Uses only Python's standard library."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter

missing = Counter()
targets = set()
pages = list(Path('out').rglob('*.html'))
assert pages, "Generate the preview first"

class Parser(HTMLParser):
    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href") or ""
        if tag == "a" and href.startswith("/") and not href.startswith("//"):
            path = urlparse(href).path.strip("/")
            targets.add(path)
            if path and not Path("out",path+".html").is_file() and not Path("out",path).is_file():
                missing[path] += 1

for page in pages:
    Parser().feed(page.read_text(encoding="utf-8"))
assert not missing, missing
print(len(pages), "HTML documents checked,", len(targets), "internal paths, zero missing targets.")

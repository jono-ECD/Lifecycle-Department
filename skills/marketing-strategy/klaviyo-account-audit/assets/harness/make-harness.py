"""Build harness.html from an audit page so run.js can execute its draws locally.

usage: python3 make-harness.py <workdir>
<workdir> holds index.html, app.js, base.js, style.css, the data files the page's
datasets point at (facts.json, monthly.csv, ...), the creative PNGs and
vendor/d3.min.js (from `npm pack d3@7`). /_blob/<id> urls in index.html and
creatives.json are mapped to local files through the blobs dict below: edit it
for the audit at hand. Nothing here is written to the artifact.
"""
import json, re, sys, os
w = sys.argv[1]; os.chdir(w)
html = open("index.html").read()
blobs = {}  # "/_blob/<id>": "local-file.png"
for c in json.load(open("creatives.json")):
    blobs.setdefault(c["url"], c["id"] + ".png")
for k, v in blobs.items(): html = html.replace(k, v)
html = re.sub(r'src="/_blob/[0-9a-f]+"', 'src="logo.png"', html)
cre = open("creatives.json").read()
for k, v in blobs.items(): cre = cre.replace(k, "/_blob/" + v)
open("creatives.json", "w").write(cre)
html = html.replace('<link rel="stylesheet" href="fonts.css">', '')
html = html.replace('<script src="base.js"></script>\n<script src="app.js"></script>', '')
page = ('<!DOCTYPE html><html><head><meta charset="utf-8"><script src="vendor/d3.min.js"></script><script src="stub.js"></script></head><body><div id="dash-root">' + html +
        '</div><script>dash._load().then(() => { const s1 = document.createElement("script"); s1.src = "base.js"; s1.onload = () => { const s2 = document.createElement("script"); s2.src = "app.js"; s2.onload = () => { dash._run(); window.__ready = true; }; document.body.append(s2); }; document.body.append(s1); });</script></body></html>')
open("harness.html", "w").write(page)
print("harness.html written; run: node run.js")

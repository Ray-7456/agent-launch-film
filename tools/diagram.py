"""Regenerate the bilingual GitHub preview from the editable Archify workflow."""
from pathlib import Path
import argparse
import json
import subprocess
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--archify", type=Path, default=Path.home()/".agents/skills/archify")
args = parser.parse_args()
base = root/"docs/av"
html = base.with_suffix(".html")
for op in ["validate","deliver"]:
    cmd = ["node",str(args.archify/"bin/archify.mjs"),op,"workflow",
           str(base.with_suffix(".workflow.json"))]
    if op == "deliver":
        cmd.append(str(html))
    data = json.loads(subprocess.check_output([*cmd,"--quality","showcase","--json"]))
    if not data["ok"]:
        raise ValueError(data)
    if op == "deliver":
        print(data["validation"])
with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width":2000,"height":1250},device_scale_factor=2)
    page.goto(html.as_uri())
    page.evaluate("document.fonts.ready")
    svg = page.locator("svg").first
    page.add_style_tag(content="svg{background:#f6faff!important}svg text.t-muted{fill:#21354c!important;font-size:10px!important}svg .t-dim{fill:#23395b!important}svg .t-primary{font-size:12px!important}svg path[data-edge-from]{stroke:#2e4b73!important;stroke-width:2!important}")
    svg.screenshot(path=str(base.with_suffix(".png")),animations="disabled")
    browser.close()

"""Read-only local tool inventory. Never installs dependencies or contacts a service."""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys


def inspect():
    tools = {name: bool(shutil.which(name)) for name in ("node", "npm", "ffmpeg", "ffprobe")}
    candidates = [os.getenv("CHROME_PATH"), "C:/Program Files/Google/Chrome/Application/chrome.exe",
                  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    chrome = any(p and Path(p).is_file() for p in candidates) or any(
        shutil.which(name) for name in ("google-chrome", "chromium", "chromium-browser"))
    python_ok = sys.version_info >= (3, 10)
    pillow = importlib.util.find_spec("PIL") is not None
    return {
        "tools": tools, "python_3_10_or_newer": python_ok, "pillow": pillow,
        "local_chrome_detected": chrome,
        "next_step": "try_starter" if python_ok and tools["node"] and tools["npm"] else "project_handoff",
        "review_tools_present": tools["ffmpeg"] and tools["ffprobe"] and pillow,
        "agent_checks": ["provided_assets", "screenshot", "image_generation", "speech_synthesis"],
        "visual_default": "code_only",
    }


if __name__ == "__main__":
    print(json.dumps(inspect(), indent=2))

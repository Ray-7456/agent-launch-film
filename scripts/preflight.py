"""Plan a local shoot using explicit host capabilities and user-selected files."""
import argparse
from collections import Counter
import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys

TOOLS = ("image_generation", "screenshot", "speech_synthesis", "video_generation", "render_3d", "music_generation", "sfx_generation", "render_service", "vision")
MEDIA = {
    "image": {".png", ".jpg", ".jpeg", ".webp", ".svg", ".avif"},
    "video": {".mp4", ".mov", ".webm", ".mkv"},
    "audio": {".mp3", ".flac", ".wav", ".m4a", ".aac", ".ogg"},
}


def inventory(paths):
    """Only inspect metadata of named files or the immediate children of a folder."""
    counts = Counter()
    seen = set()
    for root in paths:
        if not root.exists() or root.is_symlink():
            raise ValueError("Choose an existing local file or folder, not a symlink.")
        for path in root.iterdir() if root.is_dir() else [root]:
            if path.name.startswith(".") or path.is_symlink() or not path.is_file():
                continue
            kind = next((k for k, exts in MEDIA.items() if path.suffix.lower() in exts), None)
            if not kind:
                continue
            stat = path.stat()
            key = (stat.st_dev, stat.st_ino) if stat.st_ino else path.absolute()
            if stat.st_size and key not in seen:
                seen.add(key)
                counts[kind] += 1
    return dict(counts)


def plan(host, media, recording=False, voice=False, ui=False):
    if recording:
        # Screenshots and generated illustrations cannot prove a real interaction.
        visual = "verify_recording" if media.get("video") else "request_recording"
    elif media.get("image") or media.get("video"):
        visual = "review_local_assets"
    elif ui and host["screenshot"]:
        visual = "capture_authorized_ui"
    else:
        visual = "code_only"
    sound = "review_local_audio" if media.get("audio") else "bundled_score_and_fx"
    if voice:
        sound = "plan_narration" if host["speech_synthesis"] else "request_voice_or_caption_draft"
    return {
        "visual": visual,
        "picture_base": "local_media_or_svg",
        "sound_base": "bundled_score_and_fx",
        "available_extras": [name for name in ("video_generation","render_3d","music_generation",
                             "sfx_generation","speech_synthesis") if host.get(name)
                             and not (recording and name in ("video_generation","render_3d"))],
        "sound": sound,
        "optional_illustrations": host["image_generation"] and not recording,
    }


def has_kit():
    kit = Path(__file__).resolve().parents[1]/"assets/sound/kit"
    try:
        index = json.loads((kit/"instruments.json").read_text(encoding="utf8"))
        kit_ready = len(index)==26 and all(
            any(p.is_file() and p.stat().st_size>44 for p in (kit/(k+".wav"),kit/(k+".m4a")))
            for k in index)
    except (OSError, ValueError, TypeError):
        kit_ready = False
    return kit_ready


def inspect(available=(), assets=(), recording=False, voice=False, ui=False):
    tools = {name: bool(shutil.which(name)) for name in ("node", "npm", "ffmpeg", "ffprobe")}
    explicit = os.getenv("CHROME_PATH")
    candidates = ["C:/Program Files/Google/Chrome/Application/chrome.exe",
                  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    chrome = Path(explicit).is_file() if explicit else (
        any(Path(p).is_file() for p in candidates)
        or any(shutil.which(name) for name in ("google-chrome", "chromium", "chromium-browser"))
    )
    python_ok = sys.version_info >= (3, 10)
    pillow = importlib.util.find_spec("PIL") is not None
    media = inventory(assets)
    host = {name: name in available for name in TOOLS}
    if not python_ok or not tools["node"] or not tools["npm"]:
        step = "project_handoff"
    elif explicit and not chrome:
        step = "fix_chrome_path"
    else:
        step = "try_starter"
    if step == "project_handoff" and host.get("render_service"):
        step = "verify_authorized_render_service"
    kit_ready = has_kit()
    can_synthesize = Path(__file__).with_name("synthesize.js").is_file() and tools["node"]
    return {
        "composition_kit_present": kit_ready,
        "can_synthesize_bank": can_synthesize,
        "can_compose_locally": (kit_ready or can_synthesize) and Path(__file__).with_name("compose.cjs").is_file()
                               and tools["node"] and tools["ffmpeg"] and tools["ffprobe"] and python_ok,
        "can_mix_locally": tools["ffmpeg"] and tools["ffprobe"] and python_ok,
        "visual_review": "inspect_frames" if host["vision"] else "human_review_needed",
        "tools": tools, "python_3_10_or_newer": python_ok, "pillow": pillow,
        "local_chrome_detected": chrome, "next_step": step,
        "review_tools_present": tools["ffmpeg"] and tools["ffprobe"] and pillow,
        "agent_checks": ["provided_assets", *TOOLS],
        "visual_default": "code_only",
        "reported_by_agent": host,
        "media_candidates": media,
        "plan": plan(host, media, recording, voice, ui),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--has", choices=TOOLS, action="append", default=[],
                        help="Verified host capability. Repeat for each available tool.")
    parser.add_argument("--assets", type=Path, action="append", default=[],
                        help="Local media file or folder, non-recursive. Repeat as needed.")
    parser.add_argument("--recording", action="store_true", help="Real footage required")
    parser.add_argument("--ui", action="store_true", help="Interface footage fits this brief")
    parser.add_argument("--voice", action="store_true", help="Narration requested")
    args = parser.parse_args()
    try:
        report = inspect(args.has, args.assets, args.recording, args.voice, args.ui)
    except (ValueError, OSError):
        parser.error("Use existing, readable local media files or folders without symlinks.")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

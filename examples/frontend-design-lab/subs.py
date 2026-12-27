from pathlib import Path
import json


def format_srt(sec):
    ms = round(sec * 1000)
    hrs, ms = divmod(ms, 3600000)
    mins, ms = divmod(ms, 60000)
    secs, ms = divmod(ms, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


items = json.loads(Path("subtitles.json").read_text(encoding="utf8"))
cfg = json.loads(Path("src/events.json").read_text(encoding="utf8"))
Path("subtitles").mkdir(exist_ok=True)
for lang, idx in [("ZH", 2), ("EN", 3)]:
    blocks = []
    prev = 0
    for i, item in enumerate(items, 1):
        st, ed = item[:2]
        assert prev <= st < ed <= cfg["seconds"] and item[idx].strip()
        blocks.append(f"{i}\n{format_srt(st)} --> {format_srt(ed)}\n{item[idx]}\n")
        prev = ed
    Path(f"subtitles/Frontend-Design-Lab-{lang}.srt").write_text(
        "\n".join(blocks), encoding="utf8"
    )

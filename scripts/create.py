"""Create a neutral film project or explicitly request the dialogue example."""
import argparse
import hashlib
import io
import subprocess
import zipfile
import json
import shutil
from pathlib import Path

from check_story import check
from preflight import has_kit


MUSIC = {"city": 90, "pulse": 90, "score": 40}


def score_for(plan, choice="auto", exclude=()):
    """Use the brief only when the editor hasn't supplied any sound."""
    kind = plan["kind"]
    if choice != "auto":
        order = [choice]
    elif kind in {"pitch", "brand", "software", "abstract"}:
        order = ["city", "pulse", "score"]
    elif kind in {"event", "physical"}:
        order = ["pulse", "city", "score"]
    else:
        order = ["score", "city", "pulse"]
    order = [k for k in order if k not in exclude]
    if not order:
        raise ValueError("No eligible track. Choose a different --music or supply authorized cues.")
    duration = plan["scenes"][-1]["end"]
    # Prefer one continuous track to a cut or loop.
    ordered = [k for k in order if MUSIC[k] >= duration] or order
    cues, at = [], 0
    while at < duration:
        key = ordered[len(cues) % len(ordered)]
        seconds = min(MUSIC[key], duration-at)
        if len(cues) >= 80:
            raise ValueError("Long film: plan a dedicated mix with up to 80 cues.")
        cues.append(dict(role="music",file="@"+key,at=at,
                         fadeIn=min(.15,seconds/4),fadeOut=min(1.15,seconds/4)))
        at += seconds
    return cues


def read_audio_pack(path):
    """Only import audio from the unmodified public v2.0.0 GitHub release."""
    if path.stat().st_size > 10*1024*1024:
        raise ValueError("Expected the original Agent Launch Film v2.0.0 release ZIP")
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() not in {
        "8875dad4e1a2b22138f4415c42b7e1168ae91e6449f3b67fd817b9ccdab8fef0",
        "1f1e1ce32e9381635ebf86818c7912ecae245870504179d4da93e25642b89071",
    }:
        raise ValueError("Use the official standard or DSH v2.0.0 ZIP, without repacking.")
    with zipfile.ZipFile(io.BytesIO(data)) as source:
        return {name.split("/", 3)[3]: source.read(name) for name in source.namelist()
                if "/assets/sound/" in name and name.endswith((".wav", ".m4a"))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--plan", type=Path, help="Version 2 storyboard JSON")
    mode.add_argument("--dialogue", action="store_true", help="Legacy bilingual UI example")
    parser.add_argument("--silent", action="store_true", help="Make a silent picture project")
    parser.add_argument("--music", choices=["auto", "compose", "library", *MUSIC], default="auto")
    parser.add_argument("--exclude-music", choices=list(MUSIC), action="append", default=[])
    parser.add_argument("--style", choices=["pulse", "intimate", "drive"])
    parser.add_argument("--seed", type=int)
    parser.add_argument("--bpm", type=int)
    parser.add_argument("--sound-pack", type=Path, help="Optional local v2.0.0 release ZIP with recorded samples")
    args = parser.parse_args()
    if args.sound_pack and (args.dialogue or args.silent):
        parser.error("Only scored v2 projects can use --sound-pack")
    if any(x is not None for x in (args.style,args.seed,args.bpm)):
        if args.music not in ("auto","compose"):
            parser.error("Style, seed and tempo need composition")
        args.music = "compose"
    if args.music == "compose" and args.exclude_music:
        parser.error("--exclude-music applies to the library only")
    custom = args.music != "auto" or args.exclude_music
    if custom and (args.silent or args.dialogue):
        parser.error("Music selection applies to scored, non-dialogue projects only.")
    dest = args.destination.expanduser().resolve()
    root = Path(__file__).resolve().parents[1]
    if dest.exists() or dest.is_relative_to(root):
        parser.error("Choose a new directory outside the skill folder.")
    if args.plan:
        try:
            plan = json.loads(args.plan.read_text(encoding="utf-8-sig"))
            if not isinstance(plan, dict) or plan.get("version") != 2:
                parser.error("Use a version 2 plan or --dialogue for the old example.")
            for warning in check(plan)["review"]:
                print("Review:", warning)
        except (ValueError, OSError) as exc:
            parser.error(str(exc))
    if not args.dialogue:
        if not args.plan:
            plan = json.loads((root/"assets/starter/src/story.json").read_text(encoding="utf8"))
        try:
            audio_pack = read_audio_pack(args.sound_pack) if args.sound_pack else {}
        except (ValueError, OSError) as exc:
            parser.error(str(exc))
        synth = not (audio_pack or has_kit()) and (root/"scripts/synthesize.js").is_file()
        ready = (bool(audio_pack) or synth or has_kit()) and (root/"scripts/compose.cjs").is_file()
        if not ready and not args.silent:
            if args.music=="compose" or "soundtrack" in plan:
                parser.error("Incomplete sampler. Restore the kit or select --music library on an unscored plan.")
            if not custom and "audio" not in plan and "cues" not in plan:
                print("Incomplete sampler. Using the bundled music library.")
        if args.silent:
            for k in ("soundtrack","audio","cues"):
                plan.pop(k,None)
        elif args.music == "compose" or (ready and not custom and not any(k in plan for k in ("audio","cues","soundtrack"))
                                            and plan["scenes"][-1]["end"] <= 180):
            if "audio" in plan:
                parser.error("Premix protected. Supply a silent picture or separate stems.")
            cues = plan.get("cues",[])
            if any(c["role"]=="music" and c["file"] not in {"@"+k for k in MUSIC} for c in cues):
                parser.error("External music protected. Remove its cue explicitly before composing.")
            kept = [c for c in cues if c["role"]!="music"]
            if kept:
                plan["cues"] = kept
            else:
                plan.pop("cues",None)
            kind = plan["kind"]
            style = ("intimate" if kind in ("portrait","place","education") else
                     "drive" if kind in ("event","sport") else "pulse")
            cfg = plan.setdefault("soundtrack", {"style":style})
            for k in ("style","bpm","seed"):
                if getattr(args,k) is not None:
                    cfg[k]=getattr(args,k)
        elif not any(k in plan for k in ("audio","cues","soundtrack")):
            try:
                choice = "auto" if args.music=="library" else args.music
                plan["cues"] = score_for(plan, choice, args.exclude_music)
            except ValueError as exc:
                parser.error(str(exc))
            print("Temp music:", ", ".join(c["file"] for c in plan["cues"]))
        elif custom:
            parser.error("Plan already specifies sound. Edit the source plan to change it.")
        try:
            check(plan)
        except ValueError as exc:
            parser.error(str(exc))
        if synth and any(c["file"] in {"@"+k for k in MUSIC} for c in plan.get("cues",[])):
            parser.error("Library tracks need --sound-pack with the GitHub v2.0.0 ZIP. For cuts up to 180s use --music compose.")
        if synth and not args.silent and not shutil.which("node"):
            parser.error("Install Node 22 to synthesize sounds, or supply --sound-pack.")
    for folder in (["starter", "dialogue"] if args.dialogue else ["starter"]):
        shutil.copytree(root / "assets" / folder, dest, dirs_exist_ok=folder == "dialogue",
                        ignore=shutil.ignore_patterns("node_modules", "proof", "film", ".cache", ".check"))
    if not args.dialogue:
        for item in ["scripts/mix.py", "scripts/compose.cjs", "assets/sound"]:
            if item.endswith("compose.cjs") and not ready:
                continue
            source, target = root/item, dest/item
            target.parent.mkdir(exist_ok=True, parents=True)
            if source.is_dir():
                shutil.copytree(source, target)
            else:
                shutil.copy2(source, target)
        bank = dest/"assets/sound"
        if audio_pack:
            for filename, content in audio_pack.items():
                (bank/filename).write_bytes(content)
            print("Using verified GitHub release samples.")
        elif synth and not args.silent:
            subprocess.run(["node",root/"scripts/synthesize.js",bank],check=True)
            print("Using locally synthesized instruments and effects.")
        story = dest / "src/story.json"
        story.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    (dest / "public").mkdir(exist_ok=True)
    print(f"Created {dest}. Add approved media to public/, run npm ci and npm run check.")


if __name__ == "__main__":
    main()

"""Build an editable mix from local cues, then measure the encoded delivery."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile

BANK = Path(__file__).resolve().parents[1] / "assets/sound"
PRESETS = {"@score": "score.m4a", "@city": "city.m4a", "@pulse": "pulse.m4a", **{"@"+x: x+(".wav" if (BANK/(x+".wav")).exists() else ".m4a") for x in ("land","air","brush","turn")}}
ROLES = ("music", "ambience", "voice", "sfx")


def run(args):
    r = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode:
        raise ValueError(r.stderr[-1200:])
    return r.stdout, r.stderr


def probe(path):
    return json.loads(run(["ffprobe","-v","error","-show_streams","-show_format",
                           "-of","json", str(path)])[0])


def valid(n):
    return type(n) in (int,float) and math.isfinite(n)


def check_cues(cues, duration):
    if not isinstance(cues, list) or not 1 <= len(cues) <= 80:
        raise ValueError("Expected 1–80 audio cues")
    for c in cues:
        if not isinstance(c,dict) or set(c)-{"file","role","at","offset","length","db","fadeIn","fadeOut","source"}:
            raise ValueError("Invalid cue fields")
        file = c.get("file")
        if not isinstance(file,str) or not file.strip() or (file not in PRESETS and
                (file.startswith(("@","/")) or any(x in file for x in ("\\",":","..","?","#"))
                 or not isinstance(c.get("source"),str) or not c["source"].strip())):
            raise ValueError("Use a known @preset or a relative local file and source")
        if c.get("role") not in ROLES or not valid(c.get("at")) or not 0 <= c["at"] < duration:
            raise ValueError("Audio role or start outside timeline")
        for key in ("offset","length","fadeIn","fadeOut"):
            if key in c and (not valid(c[key]) or c[key]<0 or key=="length" and c[key]==0):
                raise ValueError("Invalid "+key)
        if not valid(c.get("db",0)) or not -90<=c.get("db",0)<=18:
            raise ValueError("Invalid cue gain")


def stats(path):
    log = run(["ffmpeg","-hide_banner","-nostats","-i",str(path),"-vn",
               "-af","loudnorm=I=-16:TP=-2:LRA=10:print_format=json","-f","null","-"])[1]
    d = json.loads(log[log.rindex("{"):log.rindex("}")+1])
    if not all(math.isfinite(float(d[k])) for k in ("input_i","input_tp","target_offset")):
        raise ValueError("No measurable programme audio")
    return d


def picture_features(picture, scenes):
    # Two small grayscale frames per second, no image models or source uploads.
    raw = subprocess.run(["ffmpeg","-v","error","-i",str(picture),"-an","-vf",
                          "fps=2,scale=32:18:flags=area,format=gray","-f","rawvideo","-"],
                         capture_output=True, check=True).stdout
    result = []
    start = 0
    for scene in scenes:
        last = round(scene["end"]*2)
        frames = [raw[k*576:(k+1)*576] for k in range(start,last) if k*576<len(raw)]
        light = sum(map(sum,frames))/max(1,len(frames)*576*255)
        change = sum(abs(a-b) for x,y in zip(frames,frames[1:]) for a,b in zip(x,y))
        result.append(dict(light=round(light,3),motion=round(min(1,change/max(1,len(frames)-1)/576/24),3)))
        start = last
    return result


def mix(plan, picture, media, out):
    if out.exists():
        raise FileExistsError(out)
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.resolve().parent) as tmp:
        return build(plan,picture,media,out,Path(tmp))


def build(plan, picture, media, out, tmp):
    fps = plan.get("fps",30)
    duration = math.floor(plan["scenes"][-1]["end"]*fps+.5)/fps
    cues = list(plan.get("cues",[]))
    if cues or "soundtrack" not in plan:
        check_cues(cues, duration)
    info = probe(picture)
    if not any(s["codec_type"]=="video" for s in info["streams"]):
        raise ValueError("Need a picture master")
    if any(s["codec_type"]=="audio" for s in info["streams"]) or plan.get("audio"):
        raise ValueError("Use a silent picture master. Extract and credit existing audio as a cue.")
    if abs(float(info["format"]["duration"])-duration)>1/fps+.001:
        raise ValueError("Storyboard and picture lengths differ")
    composition = None
    generated = {}
    if "soundtrack" in plan:
        if duration > 180 or any(c["role"]=="music" for c in cues):
            raise ValueError("Check score duration or conflicting music")
        if not isinstance(plan["soundtrack"],dict) or plan["soundtrack"].get("style") not in ("pulse","drive","intimate"):
            raise ValueError("Unknown soundtrack style")
        bpm = plan["soundtrack"].get("bpm",100)
        if type(bpm) is not int or not 60<=bpm<=160:
            raise ValueError("Invalid tempo")
        job = dict(plan=plan,duration=duration,frames=picture_features(picture,plan["scenes"]))
        proc = subprocess.run(["node",str(Path(__file__).resolve().with_name("compose.cjs"))],
                              cwd=tmp,input=json.dumps(job),capture_output=True,text=True,encoding="utf8")
        if proc.returncode:
            raise ValueError(proc.stderr[-900:])
        composition = json.loads(proc.stdout)
        generated["@composition"] = tmp/"composition.wav"
        cues.append(dict(file="@composition",role="music",at=0,db=-1))
        if (composition["gestures"] and plan["soundtrack"].get("foley",True)
                and not any(c["role"]=="sfx" for c in cues)):
            generated["@gestures"] = tmp/"gestures.wav"
            cues.append(dict(file="@gestures",role="sfx",at=0,db=-14))
        else:
            composition["gestures"] = []
    inputs, graph, roles, log = [], [], {}, []
    for i,c in enumerate(cues):
        name, at = c["file"], c["at"]
        file = generated.get(name) or (BANK/PRESETS[name] if name in PRESETS else (media/name).resolve())
        if name not in generated and name not in PRESETS and not file.is_relative_to(media.resolve()):
            raise ValueError("Asset outside media directory")
        data = probe(file)
        track = next((a for a in data["streams"] if a["codec_type"]=="audio"),None)
        if not track:
            raise ValueError("Missing audio in "+name)
        offset = c.get("offset",0)
        available = float(track.get("duration") or data["format"]["duration"])-offset
        requested = c.get("length",duration-at)
        span = min(requested,available,duration-at)
        if span <= 0 or ("length" in c and span+.05<requested):
            raise ValueError("Invalid trim or cue would be cut short: "+name)
        if c["role"]=="voice" and available>duration-at+.05 and "length" not in c:
            raise ValueError("Voice exceeds picture. Edit explicitly.")
        a = min(span*.45,c.get("fadeIn",.003))
        b = min(span*.45,c.get("fadeOut",.04))
        inputs += ["-i",str(file)]
        graph.append(f"[{i}:a:0]atrim=start={offset}:duration={span},asetpts=PTS-STARTPTS,"
                     f"aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
                     f"volume={c.get('db',0)}dB,afade=t=in:d={a},afade=t=out:st={span-b}:d={b},"
                     f"adelay={round(at*48000)}S:all=1[c{i}]")
        roles.setdefault(c["role"],[]).append(f"[c{i}]")
        log.append({**c,"secondsUsed":round(span,4)})
    out.mkdir(parents=True,exist_ok=False)
    for k,v in roles.items():
        graph.append(''.join(v)+f"amix=inputs={len(v)}:normalize=0,apad=whole_dur={duration},atrim=duration={duration},asplit=2[{k}][{k}_stem]")
    names=list(roles)
    if "voice" in roles and "music" in roles:
        graph.extend(["[voice]asplit=2[spoken][key]",
                      "[music][key]sidechaincompress=threshold=0.025:ratio=5:attack=15:release=320[bed]"])
        names=["spoken" if k=="voice" else "bed" if k=="music" else k for k in names]
    graph.append(''.join('['+k+']' for k in names)+f"amix=inputs={len(names)}:normalize=0[master]")
    cmd=["ffmpeg","-v","error","-n","-filter_complex_threads","1",*inputs,"-filter_complex",";".join(graph)]
    for k in [x+"_stem" for x in roles]+["master"]:
        cmd+=["-map","["+k+"]","-c:a","pcm_f32le",str(out/(k+".wav"))]
    run(cmd)
    pre=stats(out/"master.wav")
    mapping={"measured_I":"input_i","measured_TP":"input_tp","measured_LRA":"input_lra",
             "measured_thresh":"input_thresh","offset":"target_offset"}
    norm="loudnorm=I=-16:TP=-2:LRA=10:linear=true"+''.join(":"+k+"="+pre[v] for k,v in mapping.items())
    final=out/"final.mp4"
    run(["ffmpeg","-v","error","-n","-i",str(picture),"-i",str(out/"master.wav"),
         "-map","0:v:0","-map","1:a:0","-c:v","copy","-af",norm,"-ar","48000",
         "-c:a","aac","-b:a","256k","-movflags","+faststart",str(final)])
    after=stats(final)
    notes=[]
    if abs(float(after["input_i"])+16)>1 or float(after["input_tp"])>-1:
        notes.append("Check encoded loudness and peak")
    if max(c["at"]+c["secondsUsed"] for c in log)<duration-1:
        notes.append("Audio ends early. Check silence.")
    report={"cues":log,"integratedLUFS":after["input_i"],"truePeakDBTP":after["input_tp"],"review":notes}
    if composition:
        (out/"score.json").write_text(json.dumps(composition,indent=2),encoding="utf8")
    (out/"mix.json").write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding="utf8")
    print(final,report["integratedLUFS"],"LUFS",report["truePeakDBTP"],"dBTP",notes)


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    for key in ("plan","picture","media","out"):
        cli.add_argument(key,type=Path)
    args=cli.parse_args()
    try:
        mix(json.loads(args.plan.read_text(encoding="utf-8-sig")),args.picture.resolve(),
            args.media.resolve(),args.out)
    except (KeyError,ValueError,IndexError,OSError,TypeError,subprocess.CalledProcessError) as e:
        sys.exit(f"Check inputs: {e}")

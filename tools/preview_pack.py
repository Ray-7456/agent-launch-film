"""Build isolated local skill folders. Keep private film assets outside this tree."""
from pathlib import Path
import argparse
import zipfile
import re
import subprocess
import io
import tempfile
import wave


def alac(source, folder):
    """SkillHub accepts M4A. Verify exact PCM before shipping an ALAC sample."""
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        target = Path(tmp)/"sample.m4a"
        ffmpeg = ["ffmpeg", "-v", "error", "-nostdin"]
        subprocess.run([*ffmpeg, "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "alac", target],
                       input=source, check=True)
        raw = subprocess.check_output([*ffmpeg, "-i", target, "-f", "s16le", "-"])
        with wave.open(io.BytesIO(source), "rb") as w:
            if w.getsampwidth()!=2 or raw!=w.readframes(w.getnframes()):
                raise ValueError("Lossless audio verification failed")
        return target.read_bytes()

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("out",type=Path)
parser.add_argument("--release",action="store_true",help="Build both GitHub packages and the SkillHub edition")
args=parser.parse_args()
dst=args.out.resolve()
dst.mkdir(exist_ok=True,parents=True)
files=[Path(n) for n in ["LICENSE","NOTICE.md","SKILL.md","agents/openai.yaml"]]
for base in ["scripts","assets","references"]:
    for p in sorted((root/base).rglob("*")):
        if p.is_file() and not set(p.parts).intersection({"__pycache__","node_modules",".cache","proof","film"}) and p.suffix in {
            ".py",".md",".js",".cjs",".jsx",".json",".wav",".m4a"}:
            files.append(p.relative_to(root))
for key in ["agent-launch-film","agent-launch-film-dsh"]:
    output=dst/(key+(".zip" if args.release else "-av-preview.zip"))
    with zipfile.ZipFile(output,"x",zipfile.ZIP_DEFLATED) as z:
        for p in files:
            data=(root/p).read_bytes()
            if key.endswith("-dsh") and p.as_posix() in ("SKILL.md","agents/openai.yaml"):
                s=data.decode("utf8").replace("\r\n","\n").replace("name: agent-launch-film\n","name: agent-launch-film-dsh\n").replace("$agent-launch-film，","$agent-launch-film-dsh，")
                s=s.replace("# Agent Launch Film\n","# Agent Launch Film · DSH\n\n从当前 Skill 根目录定位脚本，工程使用独立的工作目录。先核对终端、读取和写入权限，按 [分步方法](references/workbuddy.md) 逐步保存计划、取样与混音进度。旧版交互示例用 --dialogue。\n")
                data=s.encode("utf8")
            z.writestr(key+"/"+p.as_posix(),data)
    with zipfile.ZipFile(output) as z:
        assert z.testzip() is None
        z.extractall(dst/"validate")
    project=dst/"validate"/key
    assert ("name: "+key+"\n") in (project/"SKILL.md").read_text(encoding="utf8")
    for p in [project/"SKILL.md",*(project/"references").glob("*.md")]:
        for link in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding="utf8")):
            if "://" not in link and not (p.parent/link).is_file():
                raise ValueError((p,link))
    print(output,output.stat().st_size)

if args.release:
    # Store-specific frontmatter belongs only in the upload archive.
    hub = dst/"agent-launch-film-skillhub.zip"
    summary = "把商业计划书、品牌照片或采访素材做成有画面、有配乐的宣传片。试试说「用这份计划书做一支 40 秒路演片，保留市场、团队和融资用途，先给我分镜」。支持本地编曲、转场音效和旁白混音，无需生图或音乐模型。渲染需 Python、Node、Chrome 和 FFmpeg。源码与示例 https://github.com/Ray-7456/agent-launch-film"
    with zipfile.ZipFile(dst/"agent-launch-film.zip") as src, zipfile.ZipFile(hub,"x",zipfile.ZIP_DEFLATED) as z:
        for name in src.namelist():
            data = src.read(name)
            if name == "agent-launch-film/SKILL.md":
                text = data.decode("utf8").replace("\r\n","\n")
                version = re.search(r'  version: "([^"]+)"',text).group(1)
                header = f"slug: agent-launch-film\nversion: {version}\ndisplayName: Agent Launch Film · 商业宣传片导演\nsummary: {summary}\n"
                data = text.replace("---\nname:", "---\n"+header+"name:",1).encode("utf8")
            if name.endswith(".wav"):
                name = name[:-4]+".m4a"
                data = alac(data,dst)
            z.writestr(name,data)
    with zipfile.ZipFile(hub) as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(files) and sum(v.file_size for v in z.infolist())<=10*1024*1024
        assert sum(n.endswith(".m4a") for n in z.namelist())==33
        z.extractall(dst/"hub")
    print(hub,hub.stat().st_size)

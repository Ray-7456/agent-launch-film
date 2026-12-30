"""Build isolated local skill folders. Keep private film assets outside this tree."""
from pathlib import Path
import argparse
import zipfile
import re
import json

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
    store_note = ("SkillHub 源码版默认在新建工程时用 Node.js 离线合成 26 个乐器音色与 4 个音效。"
                  "使用 create.py 创建工程后，从该工程目录运行混音脚本。不要在 Skill 目录直接混音。"
                  "本包不附带音频文件。如需原版录音采样或三首备用配乐，使用已下载的 "
                  "[GitHub v2.0.0](https://github.com/Ray-7456/agent-launch-film/releases/tag/v2.0.0) "
                  "通用版或 DSH 安装包，在 create.py 命令中添加 --sound-pack ../agent-launch-film.zip。"
                  "仅从校验通过的压缩包导入音频。无扩展包时，180 秒以内用 --music compose，超长片请提供授权音轨或分段制作。")
    # Store-specific frontmatter belongs only in the upload archive.
    hub = dst/"agent-launch-film-skillhub.zip"
    summary = "把商业计划书、品牌照片或采访素材做成有画面、有配乐的宣传片。试试说「用这份计划书做一支 40 秒路演片，保留市场、团队和融资用途，先给我分镜」。支持本地编曲、转场音效和旁白混音，无需生图或音乐模型。渲染需 Python、Node、Chrome 和 FFmpeg。源码与示例 https://github.com/Ray-7456/agent-launch-film"
    with zipfile.ZipFile(dst/"agent-launch-film.zip") as src, zipfile.ZipFile(hub,"x",zipfile.ZIP_DEFLATED) as z:
        for name in src.namelist():
            if name.endswith((".wav",".m4a")):
                continue
            data = src.read(name)
            if name == "agent-launch-film/SKILL.md":
                text = data.decode("utf8").replace("\r\n","\n")
                version = re.search(r'  version: "([^"]+)"',text).group(1)
                header = f"slug: agent-launch-film\nversion: {version}\ndisplayName: Agent Launch Film · 商业宣传片导演\nsummary: {summary}\n"
                data = text.replace("---\nname:", "---\n"+header+"name:",1).encode("utf8")
                data = data.replace(b"# Agent Launch Film\n", ("# Agent Launch Film\n\n"+store_note+"\n").encode())
            # SkillHub rejects files without extensions at submission time.
            if name == "agent-launch-film/LICENSE":
                name += ".md"
            elif name == "agent-launch-film/NOTICE.md":
                data = data.replace(b"](LICENSE)", b"](LICENSE.md)")
            elif name.endswith("/assets/plans/exhibit.json"):
                plan = json.loads(data)
                plan["cues"] = [c for c in plan["cues"] if c["role"]!="music"]
                plan["soundtrack"] = {"style":"drive"}
                data = json.dumps(plan,ensure_ascii=False,indent=2).encode()
            elif name.endswith("/references/av.md"):
                data = (store_note+"\n\n").encode()+data
            z.writestr(name,data)
    with zipfile.ZipFile(hub) as z:
        assert z.testzip() is None and len(z.namelist())<=200
        assert z.read("agent-launch-film/LICENSE.md") == (root/"LICENSE").read_bytes()
        assert b"](LICENSE)" not in z.read("agent-launch-film/NOTICE.md")
        assert all(Path(n).suffix and not n.endswith((".wav",".m4a")) for n in z.namelist())
        assert "agent-launch-film/scripts/synthesize.js" in z.namelist()
        z.extractall(dst/"hub")
    print(hub,hub.stat().st_size)

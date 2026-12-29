"""Review a timed storyboard before rendering. No network or external dependencies."""
import argparse
import json
import math
import re
from pathlib import Path

if __package__:
    from .mix import check_cues
else:
    from mix import check_cues


def check(plan):
    if isinstance(plan, dict) and "version" in plan:
        return check_v2(plan)
    return legacy(plan)


def legacy(plan):
    if not isinstance(plan, dict) or plan.get("audience") not in ("product", "pitch"):
        raise ValueError("audience 应为 product 或 pitch")
    scenes = plan.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        raise ValueError("需要 scenes 数组")
    issues, times = [], []
    start = demo = pitch = 0
    roles = []
    for i, scene in enumerate(scenes, 1):
        if not isinstance(scene, dict):
            raise ValueError(f"第 {i} 镜格式错误")
        end, role, visible = (scene.get(k) for k in ("end", "role", "visible"))
        if type(end) not in (int, float) or not math.isfinite(end) or end <= start:
            raise ValueError(f"第 {i} 镜结束秒数应递增")
        if role not in ("hook", "source", "action", "result", "pitch", "brand"):
            raise ValueError(f"第 {i} 镜 role 无效")
        if not isinstance(visible, str) or not visible.strip():
            raise ValueError(f"第 {i} 镜缺少画面内容")
        if role in ("source", "action", "result"):
            demo += end - start
        if role == "pitch":
            pitch += end - start
        if role == "result" and end - start < 2:
            issues.append(f"第 {i} 镜结果不足两秒，复核可读性")
        if any(token in visible for token in ("谁做什么", "讨论过程", "未决问题", "校对首页文案")):
            issues.append(f"第 {i} 镜与模板用语相同，核对素材来源")
        roles.append(role)
        times.extend([(start + end) / 2, max(start, end - .1)])
        if i > 1:
            times.append(min(start + .15, (start + end) / 2))
        start = end
    if plan["audience"] == "product":
        if pitch:
            issues.append("产品广告中有投融资镜头，考虑另剪路演版")
        anchors = plan.get("anchors")
        if not isinstance(anchors, list) or not anchors or not all(
                isinstance(a, str) and a.strip() for a in anchors):
            raise ValueError("产品演示需要 anchors 列出要核对的字段")
        last = -1
        for role in ("source", "action", "result"):
            if role not in roles[last+1:]:
                issues.append("检查来源、操作、结果顺序，缺少 " + role)
                break
            last = roles.index(role, last+1)
        for a in anchors:
            if not any(a in s["visible"] and s["role"] in ("source", "action")
                       and any(r["role"] == "result" and a in r["visible"]
                               for r in scenes[i+1:]) for i, s in enumerate(scenes)):
                issues.append(f"未能从输入追踪到后续结果的字段：{a}")
    return {"seconds": start, "demo_seconds": round(demo, 2),
            "pitch_seconds": round(pitch, 2), "review": issues,
            "samples": ",".join(f"{t:.3f}" for t in sorted(set(times)) if round(t,3)<start)}


def valid_text(s):
    return isinstance(s, str) and bool(s.strip())


def check_v2(plan):
    schema = json.loads((Path(__file__).resolve().parents[1] /
                         "assets/starter/film.schema.json").read_text(encoding="utf8"))
    props = schema["properties"]
    scene_props = props["scenes"]["items"]["properties"]
    if plan.get("version") != 2 or set(plan) - set(props):
        raise ValueError("Expected v2 and known top-level fields")
    for k in ("kind", "audience", "goal", "subject"):
        if not valid_text(plan.get(k)):
            raise ValueError("Missing brief field: " + k)
    for key, default in (("width", 1920), ("height", 1080), ("fps", 30)):
        value = plan.get(key, default)
        if type(value) is not int or value < 1 or (value > 120 if key == "fps" else value % 2):
            raise ValueError("Invalid " + key)
    def labels(value):
        if not isinstance(value, list) or not all(map(valid_text, value)) or len(set(value)) != len(value):
            raise ValueError("mustCover and covers must be arrays of unique names")
        return set(value)
    def media(name):
        if not valid_text(name) or not re.fullmatch(props["audio"]["pattern"], name):
            raise ValueError("Use a relative path under public/")
    if "audio" in plan:
        media(plan["audio"])
    required = labels(plan.get("mustCover"))
    scenes = plan.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        raise ValueError("Missing scenes")
    covered, samples, issues = set(), [], []
    start, fps, counts = 0, plan.get("fps", 30), {}
    for i, scene in enumerate(scenes, 1):
        if not isinstance(scene, dict) or set(scene) - set(scene_props):
            raise ValueError(f"Unknown scene fields at {i}")
        kind = scene.get("visual")
        end = scene.get("end")
        if (type(end) not in (int, float) or not math.isfinite(end)
                or math.floor(end * fps+.5) <= math.floor(start * fps+.5)):
            raise ValueError(f"Scene {i} needs at least one frame after rounding")
        if kind not in scene_props["visual"]["enum"]:
            raise ValueError(f"Unknown visual at {i}")
        for k in ("visible", "motion", "copy", "source", "sound", "uiReason"):
            if (k in scene or k in ("visible", "motion")) and not valid_text(scene.get(k)):
                raise ValueError(f"Invalid {k} at {i}")
        mode = scene.get("design")
        if "design" in scene:
            if mode not in scene_props["design"]["enum"] or not scene.get("copy"):
                raise ValueError(f"Need known design and copy at {i}")
            expected = "chart" if mode in ("line","ring") else "photo" if mode=="spotlight" else "type"
            if kind != expected:
                raise ValueError(f"{mode} needs visual {expected}")
            if mode == "roster":
                rows = scene.get("rows")
                if (not isinstance(rows, list) or not 1 <= len(rows) <= 4 or
                        any(not isinstance(r,list) or len(r)!=2 or not all(map(valid_text,r)) for r in rows)):
                    raise ValueError("Expected one to four name/role pairs")
        if "palette" in scene and (not isinstance(scene["palette"],list) or len(scene["palette"])!=3
                or any(not isinstance(c,str) or not re.fullmatch("#[a-fA-F0-9]{6}",c) for c in scene["palette"])):
            raise ValueError("Need three six-digit hex colors")
        if mode == "wordmark" and "media" in scene:
            if not scene.get("source"):
                raise ValueError("Wordmark needs source")
            media(scene["media"])
        if kind in ("photo", "footage", "ui", "chart") and not scene.get("source"):
            raise ValueError(f"Missing source at {i}")
        if kind in ("photo", "footage", "ui"):
            media(scene.get("media"))
        elif "media" in scene and mode!="wordmark":
            raise ValueError(f"Unexpected media at {i}")
        if kind == "graphic":
            if scene.get("motif") not in scene_props["motif"]["enum"]:
                raise ValueError(f"Missing or unknown motif at {i}")
        elif "motif" in scene:
            raise ValueError(f"Unexpected motif at {i}")
        if kind == "chart":
            bars = scene.get("chart")
            if not scene.get("unit") or not isinstance(bars, list) or not (2 if mode == "line" else 1) <= len(bars) <= (24 if mode=="line" else 3 if mode=="ring" else 6):
                raise ValueError(f"Invalid chart unit or length at {i}")
            for bar in bars:
                if (not isinstance(bar, dict) or set(bar) != {"label","value"}
                        or not valid_text(bar["label"]) or type(bar["value"]) not in (float, int)
                        or not math.isfinite(bar["value"]) or bar["value"] < 0):
                    raise ValueError(f"Invalid chart value at {i}")
            if mode=="ring" and not any(bar["value"] for bar in bars):
                raise ValueError("Empty distribution")
        elif "chart" in scene or "unit" in scene:
            raise ValueError(f"Unexpected chart data at {i}")
        text = scene["visible"] + " " + scene.get("copy", "")
        if (kind == "ui" or re.search(r"输入框|聊天窗口|键盘打字|chat box|typing prompt", text, re.I)) and not scene.get("uiReason"):
            issues.append(f"第 {i} 镜说明界面为何有助于本片，或换成主体画面")
        if kind == "type" and not scene.get("copy"):
            issues.append(f"第 {i} 镜文字画面缺少 copy")
        covered.update(labels(scene.get("covers", [])))
        counts[kind] = round(counts.get(kind, 0) + end - start, 4)
        samples.extend([start + min(.15, (end-start)/2), (start+end)/2, max(start, end-.1)])
        start = end
    if "soundtrack" in plan:
        cfg = plan["soundtrack"]
        if (not isinstance(cfg, dict) or set(cfg)-{"style","bpm","seed","foley"}
                or cfg.get("style") not in ("pulse","drive","intimate")
                or type(cfg.get("bpm",100)) is not int or not 60 <= cfg.get("bpm",100) <= 160
                or type(cfg.get("seed",0)) is not int or not 0 <= cfg.get("seed",0) <= 2147483647
                or type(cfg.get("foley",True)) is not bool):
            raise ValueError("Invalid soundtrack settings")
        if "audio" in plan or start>180:
            raise ValueError("Composition requires separate tracks and a cut up to 180 s")
    if "cues" in plan:
        if "audio" in plan:
            raise ValueError("Choose cues or premixed audio")
        check_cues(plan["cues"], math.floor(start*fps+.5)/fps)
        if "soundtrack" in plan and any(c["role"]=="music" for c in plan["cues"]):
            raise ValueError("Choose existing music or local composition")
    for label in sorted(required - covered):
        issues.append("缺少用户要求的内容：" + label)
    if plan["kind"] == "pitch" and not required:
        issues.append("对照商业计划书登记需要保留的章节")
    if plan["kind"] != "software" and set(counts) == {"ui"}:
        issues.append("全部为界面镜头，复核题材与原始要求")
    return {"seconds": start, "visual_seconds": counts, "review": issues,
            "samples": ",".join(f"{t:.4f}" for t in sorted(set(samples)) if round(t,4)<start)}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plan", type=Path)
    cli.add_argument("--strict", action="store_true")
    args = cli.parse_args()
    try:
        report = check(json.loads(args.plan.read_text(encoding="utf-8-sig")))
    except (OSError, ValueError) as exc:
        cli.error(str(exc))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.strict and report["review"]:
        raise SystemExit(1)

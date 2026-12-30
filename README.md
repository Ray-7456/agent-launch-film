# Agent Launch Film

**从题材出发，为每部宣传片选择拍法。** · **Direct a promotional film from its subject and audience.**

[中文](#中文) · [English](#english) · [分镜格式 / Schema](assets/starter/film.schema.json) · [参考项目 / Credits](NOTICE.md) · [旧版 v1.2.0 / Legacy release](https://github.com/Ray-7456/agent-launch-film/releases/tag/v1.2.0)

**v2.0.0** · [通用版 / Standard](https://github.com/Ray-7456/agent-launch-film/releases/download/v2.0.0/agent-launch-film.zip) · [DSH 版 / DSH edition](https://github.com/Ray-7456/agent-launch-film/releases/download/v2.0.0/agent-launch-film-dsh.zip)

下载并解压一个版本，将含 SKILL.md 的文件夹放入 Agent 的技能目录。两个版本共用同一套渲染与编曲脚本，DSH 版补充了分步执行提示。
Unzip one edition into your agent’s skills directory. Both use the same renderer and sampler. The DSH edition adds step-by-step instructions.

### [SkillHub](https://skillhub.cn/skills/user_b00e77cf/agent-launch-film) · 源码版 / Source edition

SkillHub 版在新建工程时用 Node.js 离线合成 26 个音色和 4 个音效，不附带录音文件。要使用原始乐器采样和 3 首备用配乐，请下载上方 v2.0.0 通用版 ZIP，保留压缩包原样，从 SkillHub 版根目录执行下方命令。若使用 DSH 版 ZIP，请替换文件名。

The SkillHub edition synthesizes 26 instrument sounds and four effects locally. For recorded samples and three library tracks, pass the original GitHub v2.0.0 standard or DSH ZIP to the SkillHub project creator. It verifies the archive and imports only audio files.

```sh
python scripts/create.py ../my-film --sound-pack ../agent-launch-film.zip
```

## 画面与声音 · Picture and sound

![宣传片导演、画面、声音与交付流程 / Direction, picture, sound and delivery](docs/av.png)

[交互图 HTML / Download interactive diagram](docs/av.html) · [图源 / Source](docs/av.workflow.json) · [镜头与混音 / Production guide](references/av.md)

更新图源后运行 `python tools/diagram.py` 重新生成 HTML 和 PNG。需要 Archify、Node、Python Playwright 与 Chrome。Run the same command after editing the workflow. The renderer checks the diagram before export.

## 中文

v2.0.0 支持从商业计划书、品牌资料、人物采访、产品照片和视频素材策划宣传片。可以只做分镜，也可以配合本地 Remotion 工程制作影片。没有图片模型也能从现有素材、动态排版、程序图形和数据做起。

| 交给它的材料 | 可以这样说 |
|---|---|
| 商业计划书 | 给投资人做 60 秒路演片。保留市场、经营、团队与资金用途，区分实际和预测。 |
| 陶器照片和拉坯视频 | 做一条 15 秒竖版短片，用手指和杯壁的弧线连接两个镜头。 |
| 人物采访 | 从一段原话切入，拍她第一次独立完成作品的过程。 |
| 软件操作记录 | 用一段可核对的界面变化证明功能，保留真实录屏。 |

**使用方式**　复制完整 Skill 目录到支持本地技能的客户端，或从源码根目录执行下方命令。新分镜先读 [格式与限制](references/story.md)。WorkBuddy 可参考 [分步方法](references/workbuddy.md)。[前端设计实验室](https://github.com/Ray-7456/frontend-design-lab) 为可选的界面设计工具。

**没有原生生成工具时**，用授权素材、矢量图形和数据画面。运行 `python scripts/motion_lab.py pitch --media series` 按题材选组件。**Sound Design Lab** 用 26 个乐器采样按分镜在本机编曲。新建未指定音频的 v2 工程在 180 秒内默认启用。镜头切点、亮度与运动量参与声音设计。保留三条备用配乐和四个声音提示，可换成本地音乐、环境声、旁白与音效。使用 FFmpeg 混音并在编码后测量。首次使用请试听，再决定是否适合投放。

## English

Version 2.0.0 starts with the audience, subject, purpose and required content. Use it for investor pitches, brands, physical products, portraits, places, events, explainers and software. Keep the business story in a pitch. Choose interface shots only when the subject calls for them.

The starter produces an editable rough cut with typography, procedural graphics, charts, photos, video or screenshots. Bring approved local media. Motion and sound notes guide the editor. Adapt the components, footage and mix before delivery. The optional dialogue example remains bilingual.

The core runs without generative media services. Select shots from the [motion catalog](assets/motion.json). For a scored example use [the exhibition plan](assets/plans/exhibit.json). **Sound Design Lab** scores new unscored v2 cuts up to 180 seconds locally using 26 instrument samples. It uses shot timing, brightness and motion. It cannot infer a specific real-world sound from an arbitrary description. FFmpeg mixes local music, ambience, voice and effects. Dialogue ducks music automatically. Inspect the stems and mix report before delivery.

## 本地运行 · Local setup

Python 3.10+, Node 22, npm, Chrome. FFmpeg and ffprobe for mixes, plus Pillow for review. Run from the skill root. [工程与能力检查 / Setup](references/starter.md)

```sh
python scripts/preflight.py
python -X utf8 scripts/check_story.py assets/starter/src/story.json --strict
python scripts/create.py ../my-film
cd ../my-film
npm ci
npm run check
npm run build
```

默认示例为 8 秒图形配乐试片。用自己的分镜时给 create.py 加 `--plan ../plan.json`，再将授权素材放入工程 public/。预览在 proof/，分轨混音成片在 film/master/final.mp4。默认工程无需截图或生图服务。

用 `--music compose --style drive --seed 17` 为已有分镜重新编曲。可选 pulse、drive、intimate。已有外部配乐和整轨预混受保护。详见 [声音设计与重混](references/av.md)。

Use `--music compose --style drive --seed 17` to rescore a plan with bundled music. Use pulse, drive or intimate for style. Existing external scores and premixes are protected. Check score.json and mix.json after rendering.

Choose a temporary score with --music city, pulse or score. Use --exclude-music to avoid a previous selection. Plans with explicit audio keep their own cues. With cues or soundtrack, deliver film/master/final.mp4. Pass --silent for film/film.mp4 without sound. Pass `--plan ../plan.json` to create.py for your own storyboard. Put approved files under public/. Use `npm start` to edit and preview. The [ceramics example](assets/plans/ceramics.json) needs your own clay.jpg and wheel.mp4.

## 可选的界面演示 · Optional dialogue films

`python scripts/create.py ../my-demo --dialogue` creates the previous 12-second bilingual UI starter. Only that example uses the three-option layout. [完整示例源码 / Full production](examples/frontend-design-lab/)

| 中文 ·《高级一点？》 | English · *Make it fancy?* |
| :---: | :---: |
| [![从风格选择到手机预订的中文动画预览](docs/demo-ZH.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) | [![English preview of the design conversation and mobile booking](docs/demo-EN.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) |
| [完整成片 · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) · [中文字幕](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-ZH.srt) | [Full film · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) · [English subtitles](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-EN.srt) |

预览为无声节选。点击图片下载有声完整版。<br>
Silent previews. Click either image for the full film with sound. **40 s · 1080p · 60 fps**

**12 秒纯代码模板 · 12-second code-only starter**  [中文 MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.2.0/demo-ZH.mp4) · [English MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.2.0/demo-EN.mp4)

[![会议助手从提问到行动清单 / Meeting notes to assigned tasks](docs/starter.gif)](https://github.com/Ray-7456/agent-launch-film/releases/tag/v1.2.0)

## License · 许可

[MIT](LICENSE) · [素材与依赖说明 / Credits and dependencies](NOTICE.md)

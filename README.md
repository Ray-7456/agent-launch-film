# Agent Launch Film

**把一段对话拍成产品发布片。** · **Turn a conversation into a product film.**

[中文](#中文) · [English](#english) · [下载 Skill / Download skill](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.2.0/agent-launch-film.zip) · [示例源码 / Film source](examples/frontend-design-lab/)

| 中文 ·《高级一点？》 | English · *Make it fancy?* |
| :---: | :---: |
| [![从风格选择到手机预订的中文动画预览](docs/demo-ZH.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) | [![English preview of the design conversation and mobile booking](docs/demo-EN.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) |
| [完整成片 · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) · [中文字幕](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-ZH.srt) | [Full film · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) · [English subtitles](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-EN.srt) |

预览为无声节选。点击图片下载有声完整版。<br>
Silent previews. Click either image for the full film with sound. **40 s · 1080p · 60 fps**

**12 秒纯代码模板 · 12-second code-only starter**  [中文 MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.2.0/demo-ZH.mp4) · [English MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.2.0/demo-EN.mp4)

[![会议助手从提问到行动清单 / Meeting notes to assigned tasks](docs/starter.gif)](https://github.com/Ray-7456/agent-launch-film/releases/tag/v1.2.0)

## 中文

「帮我做个蛋糕店网站，高级一点。」

同一句话，可以是温柔的奶白色、俏皮的粉红色，也可以是浓郁的酒红色。片里的店主选了第三种，又问了一句「手机上能直接预订吗？」最后，观众看见顾客用手机选了下午三点，取货回执上也写着 **15:00**。

**Agent Launch Film** 是给编程助手用的开源 Skill。它帮助你把用户的问题、关键选择和最终结果拍成一条连贯的产品演示。镜头、打字、点击、触屏反馈和音效都可以用代码调整。

### 没有生图模型，能做什么？

**v1.2.0** 的 12 秒模板用代码画出一次完整交互。用户输入会议记录，助手逐段提问，鼠标点选「谁做什么」，任务进度完成后，镜头推进到展开的行动清单。动效由时间轴驱动，示例不会调用真实模型。40 秒蛋糕店示例另外使用了生成图片和音乐。

| 手头有什么 | 如何制作 |
| --- | --- |
| 只有产品描述 | 用文字、SVG 和界面动效制作模拟演示，可无声观看 |
| 有截图、录屏或音轨 | 先检查用户指定的文件，再按授权范围编排。要求实录时必须有真实录屏 |
| 可以截图、生图或配音 | 由当前助手确认工具和授权，按需补充。Skill 不提供云端服务 |
| 本地无法渲染 | 保留可编辑工程和重建步骤。无法写文件时给出分镜与代码 |

**第一次用 WorkBuddy**，进入「专家·技能·连接器 → 技能 → SkillHub」，搜索 `agent-launch-film`。安装后点「去试试」，粘贴下面这句话。

> 用 Agent Launch Film 把我的会议助手做成 12 秒中文演示。先检查本机环境，给我输入、选择和结果三个关键帧。能渲染就输出 MP4，否则保留工程。

**开拍前注意**。在 Skill 目录运行 `python scripts/preflight.py`。脚本检查本机依赖，按助手报告的能力和你指定的素材推荐方案。它无法直接探测宿主模型权限。只有在新工程成功渲染静帧后，才能确认渲染链路可用。[命令、参数与限制](references/starter.md)

首次获取依赖或浏览器可能联网。请先脱敏截图、确认素材和依赖许可。模板默认静音，渲染会占用磁盘和算力。成片复核另需 FFmpeg、ffprobe 和 Pillow。不要把私钥、客户记录或未经许可的素材打进交付包。

### 选择一个起点

- **让助手帮你拍片。** 下载上方 Skill 压缩包，把解压得到的 `agent-launch-film` 文件夹放到助手的 Skills 目录。以 Codex 为例，入口为 `~/.codex/skills/agent-launch-film/SKILL.md`。已有同名版本时请先保留本地修改。
- **从零做自己的演示。** [12 秒模板](assets/starter/)用一次会议纪要整理演示输入、选择和结果。可以替换文案、品牌和动作时间。
- **研究完整成片。** [40 秒示例](examples/frontend-design-lab/)包含分镜、两套界面文案、摄影素材、配乐、音效合成脚本和字幕。查看 [镜头设计](references/direction.md) 和 [模板说明](references/starter.md)。

可以这样提需求

> 用 $agent-launch-film 为我的产品做一条 30 秒的双语发布片。先查清它能做什么，挑一个真实任务。让用户的一次选择改变最终结果，给我可播放的视频和可编辑工程。

### 本地运行

安装 Node.js 22、npm 和 Python 3.10+。渲染需要 Chrome，必要时用 `CHROME_PATH` 指向浏览器。准备好本机字体后运行下方命令。模板默认无配乐，输出到 `film/`。

```sh
git clone https://github.com/Ray-7456/agent-launch-film.git
cd agent-launch-film
python scripts/create.py ../my-film
cd ../my-film
npm ci
npm run check
npm run build -- ZH
```

修改 `src/story.json` 和 `src/index.jsx`，运行 `npm start` 预览。要重建蛋糕店成片，请按 [示例工程说明](examples/frontend-design-lab/#中文) 操作。

### 两个 Skill 如何配合

[Frontend Design Lab](https://github.com/Ray-7456/frontend-design-lab#中文) 提供 Build Me 访谈思路与资源清单。Agent Launch Film 负责把这段互动编排成视频。示例中实际使用了 Lucide 图标，Cuvii 与 Motion 用来演示资源选型。对话、风格稿和预订操作由 Remotion 编排，店铺和订单为虚构示例。

## English

“Build a cake shop site. Make it fancy.”

Three designs answer the same brief. The owner picks a deep red palette and asks whether customers can pre-order on their phones. Watch the time on the receipt. It matches the **3 PM** slot the customer tapped.

**Agent Launch Film** is an open-source skill for coding agents. It helps you tell a product story through a user request, a decision and a visible result. The camera, typing, clicks, touch feedback and audio cues are editable in code.

### What can I make without an image model?

The **v1.2.0** starter draws the full 12-second interaction in code. A question appears in chunks, the pointer selects “Who does what”, a progress ring completes and the camera moves in as the action list opens. The timeline simulates a task without calling a live agent. The separate 40-second cake shop production uses generated images and music.

| Available inputs | Approach |
| --- | --- |
| Product brief only | Build a clearly labeled simulation with text, SVG and UI motion |
| Screenshots, recordings or audio | Check the selected assets and usage rights. A real recording requires actual footage |
| Capture, illustration or speech tools | The host agent checks availability and consent. Cloud services are not included |
| Rendering unavailable | Deliver an editable project and rebuild steps, or a storyboard and code if files cannot be written |

**In WorkBuddy**, open Skills → SkillHub, search for `agent-launch-film`, install and try this prompt.

> Make a 12-second demo of my meeting assistant. Check my tools, then show three frames covering input, choice and result. Render an MP4 if possible, otherwise keep the editable project.

Run `python scripts/preflight.py` from the skill directory. It checks local tools and suggests a plan based on the files you specify and the capabilities the host reports. It cannot discover model permissions. Render a test frame to verify the setup.

```sh
python scripts/preflight.py --assets ../my-media --has screenshot --has speech_synthesis --voice
```

Use only flags for verified tools. Repeat `--assets` for selected files or folders. Folder checks cover the first level only. Add `--recording` for required live footage. Optional image generation uses `--has image_generation`. No flags defaults to code-only visuals and silent captions.

**Before sharing**, redact private data, verify media rights and check dependency licenses. The first install may need network access. Local rendering uses CPU and disk. Full review requires FFmpeg, ffprobe and Pillow.

### Pick a starting point

- **Use an agent.** Download the skill ZIP above and extract its `agent-launch-film` folder into your agent’s skills directory. For Codex, the entry point is `~/.codex/skills/agent-launch-film/SKILL.md`. Preserve any local changes before replacing an existing version.
- **Start small.** The [12-second starter](assets/starter/) turns meeting notes into an action list. Edit the copy, branding and timing, then replace the result scene with your product.
- **Study a finished film.** The [40-second production](examples/frontend-design-lab/#english) includes the storyboard, bilingual UI, photography, music, sound effects code and captions.

Try this prompt

> Use $agent-launch-film to make a 30-second product launch film in English and Chinese. Check the actual product first. Follow one task from the initial request to a result that reflects the user’s choice. Deliver the video and editable project.

### Run the starter

Use Node.js 22, npm, Python 3.10+ and Chrome. Set `CHROME_PATH` if needed. Run the following from the cloned repository. The starter is silent by default.

```sh
python scripts/create.py ../my-film
cd ../my-film
npm ci
npm run check
npm run build -- EN
```

Edit `src/story.json` and `src/index.jsx`. Use `npm start` for Remotion Studio. Rendered MP4s appear in `film/`. To reproduce the cake shop film, follow the [production guide](examples/frontend-design-lab/#english).

### How the two skills work together

[Frontend Design Lab](https://github.com/Ray-7456/frontend-design-lab) supplied the Build Me interview approach and resource catalog. Agent Launch Film turns that interaction into a scripted demonstration. The example uses Lucide icons and illustrates how a designer might choose Cuvii and Motion. Remotion animates the conversation, designs and fictional booking flow.

## License · 许可

[MIT](LICENSE) · [素材与依赖说明 / Credits and dependencies](NOTICE.md)

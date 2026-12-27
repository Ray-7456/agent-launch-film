# Agent Launch Film

**把一段对话拍成产品发布片。** · **Turn a conversation into a product film.**

[中文](#中文) · [English](#english) · [下载 Skill / Download skill](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.1.0/agent-launch-film.zip) · [示例源码 / Film source](examples/frontend-design-lab/)

| 中文 ·《高级一点？》 | English · *Make it fancy?* |
| :---: | :---: |
| [![从风格选择到手机预订的中文动画预览](docs/demo-ZH.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) | [![English preview of the design conversation and mobile booking](docs/demo-EN.gif)](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) |
| [完整成片 · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-ZH.mp4) · [中文字幕](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-ZH.srt) | [Full film · MP4](https://github.com/Ray-7456/agent-launch-film/releases/download/v1.0.0/Frontend-Design-Lab-EN.mp4) · [English subtitles](examples/frontend-design-lab/subtitles/Frontend-Design-Lab-EN.srt) |

预览为无声节选。点击图片下载有声完整版。<br>
Silent previews. Click either image for the full film with sound. **40 s · 1080p · 60 fps**

## 中文

「帮我做个蛋糕店网站，高级一点。」

同一句话，可以是温柔的奶白色、俏皮的粉红色，也可以是浓郁的酒红色。片里的店主选了第三种，又问了一句「手机上能直接预订吗？」最后，观众看见顾客用手机选了下午三点，取货回执上也写着 **15:00**。

**Agent Launch Film** 是给编程助手用的开源 Skill。它帮助你把用户的问题、关键选择和最终结果拍成一条连贯的产品演示。镜头、打字、点击、触屏反馈和音效都可以用代码调整。

**v1.1.0 · 无需生图模型。** 在 Skill 目录运行 `python scripts/preflight.py` 检查本地工具。没有图片或配音服务也可用代码、SVG 和字幕完成演示。渲染环境不完整时保留可编辑工程与重建步骤。首次安装 npm 依赖或浏览器可能需要联网。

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

**v1.1.0 · No image model required.** Run `python scripts/preflight.py` in the skill directory to check local tools. Code, inline SVG and captions work without image or speech APIs. If rendering is unavailable, keep the editable project and rebuild instructions. Initial dependency and browser downloads may need network access.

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

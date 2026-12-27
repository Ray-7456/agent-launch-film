# 《高级一点？》 · Make it fancy?

[中文](#中文) · [English](#english) · [MP4 & SRT](https://github.com/Ray-7456/agent-launch-film/releases/tag/v1.0.0) · [返回首页 / Home](../../)

| 秒 / Seconds | 分镜 | Storyboard |
|---|---|---|
| 00–03 | 一句「高级一点」，用三组字体和照片作答。 | Three visual interpretations of the same two words. |
| 03–12 | Agent 问店主喜欢哪一种，店主选中浓郁复古。 | The owner chooses a rich, vintage look. |
| 12–18 | 追问手机预订，把按钮放在拇指够得到的位置。 | A follow-up about mobile orders determines the button placement. |
| 18–24 | 让字体、图标和弹层各自对应一条资源。确认后音乐转场。 | Match a type treatment, icon and pop-up to design references. Pause for confirmation. |
| 24–36 | 黑森林蛋糕特写切到电脑和手机。选中 15:00，回执显示同一时间。 | Pull back from the cake to the storefront. A 3 PM pickup appears on the receipt. |
| 36–40 | 留出读完项目地址的时间。 | Hold on the project name and GitHub address. |

## 中文

在本目录运行下面的命令即可重建成片。使用 Node.js 22、npm 和 Chrome。可设置 `CHROME_PATH` 和 `WORKERS`。默认并发数为 8，内存紧张时可以调低。

```sh
npm ci
npm run check -- ZH,EN 11.58,23.44,26.81,32.5
npm run build -- ZH
npm run build -- EN
```

运行 `npm start` 可在 Remotion Studio 预览。静帧输出在 `.check/`，视频在 `film/`。同名成片存在时请先另存。Windows 原版使用 Noto Sans SC、Noto Serif SC、华文行楷、Baskerville Old Face、Edwardian Script ITC、Georgia 等系统字体，其他平台需检查替换后的排版。

- [镜头与台词](src/index.jsx) 依次使用 Hook、Chat、Route、Shop 和 End。修改 [事件表](src/events.json) 时注意同步移动鼠标和触屏坐标。
- [资源数据](src/resources.json) 保留了 [Frontend Design Lab](https://github.com/Ray-7456/frontend-design-lab) 408 条资源的名称和分类。背景文字只显示部分条目。脚本用 Lucide 的 CalendarCheck 图标，按钮与弹层动画由 Remotion 实现。
- [字幕文案](subtitles.json) 分别生成两份 SRT。主片没有旁白。演绎的访谈与虚构店铺用于讲解工作流，并非在真实客户端中自动下单。
- 预混音轨已在 `public/master.wav`。只在重混或更新字幕时运行下方 Python 命令。重混脚本使用 `sound/score.wav`，会写回混音文件。

## English

From this folder, use the four npm commands above to install dependencies, check bilingual stills and render both editions. Use Node.js 22, npm and Chrome. Set `CHROME_PATH` to point to a local browser and lower `WORKERS` from 8 if memory is limited. Use `npm start` to open Remotion Studio.

Stills go to `.check/` and videos to `film/`. Archive a previous render before rebuilding. The original Windows render used Noto Sans SC, Noto Serif SC, STXingkai, Baskerville Old Face, Edwardian Script ITC and Georgia. Check line breaks and spacing when substituting fonts.

- [Scenes and copy](src/index.jsx) are organized into Hook, Chat, Route, Shop and End. When editing [timings](src/events.json), adjust pointer and touch coordinates to match.
- The [catalog snapshot](src/resources.json) retains names and categories for 408 resources. A subset appears in the background. The calendar icon comes from Lucide. Remotion animates the interface, including the bottom sheet.
- [Caption copy](subtitles.json) generates two optional SRT files. The films have no voice-over. The shop and interactions are fictional demonstrations of the design workflow.
- The finished soundtrack is included in `public/master.wav`. Only run the following optional steps to rebuild the audio from `sound/score.wav` or update the SRTs. They replace the corresponding outputs.

### Rebuild audio and captions · 重混与字幕

```sh
python -m pip install -r requirements.txt
python mix.py
python subs.py
```

### Review · 验片

Python 3.10+, Pillow, FFmpeg, ffprobe

```sh
python -m pip install Pillow
python ../../scripts/review.py film/Frontend-Design-Lab-ZH.mp4 proof.jpg 5.8,11.7,24.5,32.7,35.1,39
```

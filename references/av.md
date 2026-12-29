# 画面与声音共用分镜时间轴

## 做出可执行的第一版

先选能支撑内容的镜头，再看能否用本轮工具增强。不要按 Agent 商标决定权限。检查脚本只探测当前机器的程序和指定文件；--has 表示本轮真的能调用的工具。主模型不会生成图片也可以使用已有摄影、文档、图表和字体。

```sh
python scripts/preflight.py --assets ../media
python -X utf8 scripts/motion_lab.py pitch --media series --media distribution --media names
python -X utf8 scripts/motion_lab.py physical --media image --has render_3d
```

- --media 表示已核实可用的素材。数字序列 series、占比 distribution、人物名单 names 需自行核对原件。image 与 video 只传实际持有的类型。候选结果中的 optional 是创作建议，不代表已生成素材。试一帧再决定是否启用增强。
- 只有终端和本地素材时优先选已有拍摄、SVG、文字和图表。缺照片也能用品牌字形、数据和抽象空间讲故事。没有 WebGL 可直接用下列 SVG 组件。已授权的生成工具可单独补充具体镜头、旁白或声音。先确认使用范围、费用和外传权限。无法获得素材时不得把示意画面说成产品实录。
- 无 Node、浏览器或安装权限时，先核对可用的授权渲染工具。若有 FFmpeg 与用户媒体，可用本地剪辑加下方混音工具。没有执行通道则交付计划、可重建工程或脚本、素材与声音清单。无法看图或听音频时分别标明未验收的环节。

## Motion Design Lab 镜头组件

默认按帧计算，用本地资源。visual 与 design 搭配使用。design 镜头要有 copy，建议 1–2 行。eyebrow 为短章名，caption 为补充信息。palette 依次是背景、文字、强调色的六位十六进制色值。wipe 可用下一镜背景色，最后约 13 帧斜切覆盖，别用于最后一镜。竖版、超长文字和极端画幅须调整并复核。

| visual | design | 内容与限制 |
|---|---|---|
| type | weave / sculpt | 关系流线或截面几何。按需选用，不能代替真实物体 |
| type | wordmark | 标语，可加透明标志 media 与 source |
| type | roster | rows 为一至四个 [姓名,职责]，避免长履历 |
| photo | spotlight | media、source，全图展示，可用于静物、文件、概念图 |
| chart | line | 2–24 个同口径非负值，点多时仅标首尾 |
| chart | ring | 1–3 组非负值，按合计换算份额。自查百分比之和，highlight 可改第三种色彩 |

其他镜头可沿用普通照片、视频、动态图形、图表或有理由的界面。完整示例见 [虚拟展览](../assets/plans/exhibit.json)。不要将不同作品都做成同一种左右排版。用场景和动作连接拍摄素材，重要信息用特写，交替使用静止和运动。

## Sound Design Lab 本机编曲

1. 运行 preflight.py 查看 can_compose_locally 与 composition_kit_present。这是程序与文件存在性检查，需实跑验证。使用 Node 22、Python 3.10+、FFmpeg 和 ffprobe，无需模型、网卡或独显。首次安装画面工程依赖可能需要网络。
2. 先选声音方向。pulse 的木琴、竖琴和低音适合分段推进。drive 用切分拨弦、低鼓和弦乐推向落点。intimate 留更多间隔，适合慢镜与人物。让内容决定选择，避免连续套用同一风格。
3. 从 Skill 根目录创建工程。新建 v2 分镜未指定音频且不超过 180 秒时自动编曲。更长或采样包缺失时自动模式选用曲库。显式 --music compose 要求完整采样和时长合规，只会替换内置音乐，不覆盖外部配乐或整条预混。已有非音乐轨时用该选项添加配乐。示例保留展览分镜的原音效。

```sh
python scripts/create.py ../show --plan assets/plans/exhibit.json --music compose --style drive --seed 17
```

4. 在工程 src/story.json 顶层调整配置，重混无需重渲画面。style 必填，seed 为 0 到 2147483647 之间的整数，bpm 可选 60–160 整数。省略 bpm 时按风格和切点估速。foley 默认为 true，有 sfx 轨时尊重原音效安排，设 false 可单独禁用自动音效。保留 voice 和 ambience。soundtrack 与 audio 或 role 为 music 的 cue 互斥。

```json
{"soundtrack":{"style":"pulse","seed":17,"bpm":120,"foley":true}}
```

5. 编曲器按题材选默认风格，主题文字参与可复现的种子计算。实际画面每秒取两张灰度缩略图，逐镜统计亮度与变化量。镜头类型、切点和画面特征影响力度、配器或音效。它不会识别具体物体、读懂自由文本或分离原声。动作细节和特定场景的拟音请用授权录音单独对齐。纯音乐可无音效轨。
6. 对照 score.json 中的 bpm、frames、cues 和 gestures 试听检查。报告中的 seed 是计算后的内部值，复现请保存原始计划、相同画面、采样和脚本。没有 Node 时可使用已有无声画面和 cues 配合 mix.py，移除 soundtrack 后指定曲库或本地音乐。未能混音要明确说明。

## 声音也写进计划

先听音乐起落、原声和必要对白。声音能比画面先进入，也能延续至下一镜。事件音以耳朵听到的瞬态对准动作，检查编码后的文件。给需要读数字的地方留空间。优先使用授权录音、适合节奏的音乐与现场声。没有原生音频生成能力时也可以剪辑并重混。缺旁白时用短字幕加音乐，不冒充真实人物说话。不要用 MIDI 旋律填满空白。

每镜 sound 为创作备注。可执行的声音放在计划顶层 cues 数组。已有完整预混可用顶层 audio，二者互斥。单次混音最多 80 条提示。

```json
[
  {"file":"@score","role":"music","at":0,"db":-4,"fadeIn":0.3,"fadeOut":0.7},
  {"file":"@turn","role":"sfx","at":2.78,"db":-15},
  {"file":"room.wav","role":"ambience","at":0,"db":-18,"source":"获准使用的现场录音"},
  {"file":"read.wav","role":"voice","at":1.3,"source":"已授权旁白"}
]
```

at 为距片头的秒数，offset 为源文件入点，length 为取用秒数，db 为调整分贝。fadeIn 和 fadeOut 单位为秒。原片音频不会自动混入，需提取成已授权的文件并单独编排。外部音轨相对 public/，须登记 source。@score 为本仓库已有的 40 秒器乐示例，@air、@turn、@brush、@land 是原创非旋律的气流、翻动、擦过和落点声。它们是备用素材。使用 --music library 时按题材和片长选临时配乐。@city 为 120 BPM 电子律动，@pulse 为合成器节奏，两者各 90 秒。已指定的 audio 或 cues 不会自动覆盖。静音需求使用 --silent。发布前核对音乐和素材权利。

## 混音、失败恢复及验收

新建通用工程的 npm run build 先渲染画面，存在 cues 或 soundtrack 时自动运行 Python 和 FFmpeg，交付 film/master/final.mp4。film/film.mp4 在分轨模式中只有画面。无 FFmpeg 时保留画面并明确混音未完成。需要重混时从工程目录执行，最后一个参数须为新目录。

```sh
python -X utf8 scripts/mix.py src/story.json film/film.mp4 public film/revision-2
```

各 *_stem.wav 是动态让位前的独立轨，master.wav 是响度处理前的浮点总线。有人声和音乐时使用人声驱动侧链压缩。双遍 loudnorm 的项目默认目标为 −16 LUFS、−2 dBTP，成片重新测量，结果写入 mix.json。投放平台另有要求时改目标后重新测量。留意混音报告的 review，检查音频截断、过长静音、削波、齿音、低频和旁白清晰度。数值达标不等于试听通过。


## 避免重复配乐

先听用户提供的音乐，核对授权。重剪同一广告时，先查旧计划中的 music 和成片实际声音。改配乐应换曲目，保留原音效及人声。已有 cues 时直接编辑 music 条目，换曲后核对 offset、length、转场和收尾，不能只改音量。

无预设音轨的新项目可以给 create.py 加 --music city、--music pulse 或 --music score。与上一条片区分时使用 --exclude-music score，可重复传参排除多首。曲库模式先按题材排序，优先整条覆盖片长的曲目。超过所有可用曲目长度的长片会轮用备选曲，须人工检查切点。选择只依据计划与显式排除项，不跨项目读历史，不保证风格自动匹配。

# 分镜计划 v2

[JSON Schema Draft 7](../assets/starter/film.schema.json) 与 [完整程序图形示例](../assets/starter/src/story.json)、[竖版陶器素材示例](../assets/plans/ceramics.json)。新增镜头 design 与顶层 cues 见 [画面和声音](av.md)。这是创作计划与可修改的粗剪输入。已有成熟剪辑工程只需采用相关字段，不必迁移时间轴。

```json
{
  "version": 2,
  "kind": "portrait",
  "subject": "修复师",
  "audience": "博物馆观众",
  "goal": "让人看清寻找断口的工序",
  "mustCover": ["对齐"],
  "scenes": [
    {"end": 4, "visual": "footage", "media": "repair.mp4",
     "source": "馆方提供的修复记录", "visible": "双手转动碎片直至断口吻合",
     "motion": "原片定机位，沿用手部动作", "sound": "保留接合轻响",
     "covers": ["对齐"]}
  ]
}
```

- kind 可用 pitch、brand、physical、portrait、place、event、education、software、abstract 或自定义名称。audience 写观众，goal 写目标。mustCover 只登记来自任务或素材的必要内容，用各镜 covers 对应。无明确清单可以用空数组。不要用一个笼统的标签覆盖整本资料。
- end 使用从片头起算的累计秒数。前一镜结束即本镜开始，最后一个 end 决定片长。可设 width、height（正偶数）和 fps（1–120 的整数），默认 1920×1080、30。先按画幅重新构图。
- visible、motion 和可选 sound 是导演给制作者的说明。copy 才是需要叠加的短文案，换行写 \n。source 记录文件、页码、授权与虚构/预测状态。检查原始数字，不能只靠脚本。素材放入工程 public/，media 和片级 audio 填其下相对路径，使用正斜杠。
- visual 选择本镜的画面载体。type 需 copy。graphic 需 motif，waves 和 orbit 是两个可替换的演示图形。photo、footage 和 ui 要提供 media、source，分别使用照片、视频、完整界面截图。使用界面时填写 uiReason，交代为何必须展示界面。chart 需 source、unit 和 chart，如 `[{"label":"首季","value":12}]`，内置比较条限 1–6 个非负值。负数、地图、专用三维或定制动效请单独实现组件并调整 schema 与检查器。
- 工程使用硬切、基础图形和默认配色。照片和视频默认铺满裁切，界面截图完整显示。视频从头播放并静音，需按镜头长度准备或另剪。片级 audio 可放预混音。文字说明不会生成实际摄影、混音或自动识别素材。逐镜落实 motion、sound 和风格，保留原声时修改 OffthreadVideo 的 muted 或另混音。
- `python -X utf8 scripts/check_story.py plan.json` 进行格式、时间、覆盖及界面偏向检查。--strict 将提示也转为非零退出码。samples 是 review.py 可选的秒数列表，超过 60 个需分批。npm run check 用 Ajv 核对正式 schema 并按帧抽样。检查不验证素材真实性、语义、审美或授权。
- 试用版旧计划（无 version，audience 是 product 或 pitch）仍可单独检查。新工程需按实际观众重新填写 v2，旧模板命令见工程说明。

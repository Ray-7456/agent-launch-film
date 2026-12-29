# 方案和工程

## 在 Skill 根目录盘点

```sh
python scripts/preflight.py
python scripts/preflight.py --assets ../media --has video_generation --has speech_synthesis --voice
python scripts/preflight.py --ui --has screenshot
python scripts/preflight.py --recording --assets ../media/demo.mp4
```

--has 可以重复，另支持 image_generation、render_3d。只报告宿主实际可用的能力，脚本无法探测模型或账号权限。--assets 只统计指定本地文件或一层目录。--ui 仅在拍界面时使用，--recording 要核验真实视频。--has 还支持 music_generation、sfx_generation、render_service 和 vision。无可用视觉素材时可选代码动画、文字排版、图表，缺少必要实拍时列出待补镜头。没有语音工具就用画面和短字幕承载信息。需要真实素材时不要擅自外传、购买或把模拟说成实录。

## 通用工程

Python 3.10+、Node 22、npm、Chrome。使用新目录。未指定音频的通用版短片默认本机编曲，混音需要 Python、FFmpeg 和 ffprobe。仅需静音时 create.py 加 --silent。详见 [声音制作](av.md)。必要时设 CHROME_PATH，WORKERS 调整并发。首次安装依赖或浏览器可能需要联网。

```sh
python -X utf8 scripts/check_story.py ../plan.json
python -X utf8 scripts/create.py ../my-film --plan ../plan.json
cd ../my-film
npm ci
npm run check
npm run build
```

省略 --plan 时只测试一段程序图形。工程创建时复制计划到 src/story.json，手动把授权素材放入 public/。先按主体改 src/index.jsx，再预览。npm start 可用 Studio。proof/ 存预览，有 cues 或 soundtrack 时 film/master/final.mp4 存混音成片，其他情况为 film/film.mp4，同名拒绝覆盖。使用 Skill 的 scripts/review.py 需 FFmpeg、ffprobe、Pillow。若构建工具不可用，交付可继续编辑的计划和工程并标注未渲染。

## 仅对话演示

```sh
python scripts/create.py ../dialogue-film --dialogue
cd ../dialogue-film
npm ci
node render.cjs check ZH,EN 2.7,6.3,8.7,11.4
npm run build -- ZH
```

这是单独的双语三选一示例，输出 film/demo-ZH.mp4。src/motion.jsx 提供 Typing、Pointer、Finger 等组件。图层坐标跟随镜头，点击与状态共用时间轴。改成其他操作时同时修改 src/story.json、src/index.jsx、render.cjs，调整选项数与点击坐标。要做多镜头混合影片时优先在通用工程中按需使用组件。

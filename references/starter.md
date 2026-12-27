# 从空目录到可编辑的短片

在 Skill 根目录运行以下命令。示例使用 Node 22、npm、Python 3.10+。路径换成目标工作区内一个新目录。

```sh
python scripts/create.py ../my-film
cd ../my-film
npm ci
npm run check
npm start
```

`npm start` 打开 Remotion Studio。只需自动渲染时跳过此命令。找不到浏览器时可将 CHROME_PATH 设为 Chrome 可执行文件的绝对路径。默认并发 4，可设置 WORKERS。全新设备首次安装依赖和获取浏览器可能需要联网。

## 修改范围

- `src/story.json` 定义品牌、语言、时长、帧率与事件。示例 12 秒、1920×1080、30fps，使用虚构的会议纪要工具。改文案后重新审查宽度。示例按中间选项编排，修改选择时也要改 `src/index.jsx` 的高亮、鼠标落点和结果。结果区示例包含三行，每行是人名、动作、时间。换产品时按新任务重做结果区。
- `src/index.jsx` 负责实际的镜头。默认宽高是横版设计坐标。竖屏要重新布局，单改分辨率会裁切。用 `public` 放本地素材。示例默认无声音轨。要加音轨，把混好的等长文件如 `master.wav` 放在 public，再将 story.json 的 audio 设置为文件名。
- `src/motion.jsx` 导出 Typing、Pointer、Finger、tap、trim、glide、settle 等。Typing 的 beats 是与键盘声对齐的一组非空秒数。Pointer 的 via 为若干 [秒, x, y, 可选弧高]，时间递增，clicks 为点击时刻。Finger 的 hits 为若干 [秒, x, y]，传六位十六进制颜色。tap(t,秒) 返回按下时的缩放系数，trim(t,起点,时长) 展开为 SVG 路径描边属性。
- 所有输入反馈在组件所在的本地坐标中实现。相机缩放时把 Pointer 放进同一层，避免重复乘缩放系数。用 Unicode 字素切分处理复杂的连字和组合图形，示例仅按码点打字。

## 预览与渲染

```sh
node render.cjs check ZH,EN 2.7,6.3,8.7,11.4
npm run build -- ZH
npm run build -- EN
```

静帧位于 proof，可重复生成。成片位于 film。已有同名成片会停止，想保留对比时改输出路径或在新工程迭代。默认 `npm run build` 渲染 story 中的所有语言。替换镜头后记得同步 render.cjs 的验证、选帧逻辑与新事件表。
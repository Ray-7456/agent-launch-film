# Credits · 署名

本仓库的原创代码、文档、示例图片、音乐和成片中，贡献者有权授权的部分采用 [MIT](LICENSE) 许可。第三方内容和依赖沿用各自许可。<br>
The [MIT license](LICENSE) covers original code, documentation and the contributors’ rights in the example images, music and films. Third-party material and dependencies retain their own terms.

- [Frontend Design Lab](https://github.com/Ray-7456/frontend-design-lab) · Build Me 访谈方式、四格标志和资源快照。Build Me interview design, four-square mark and resource snapshot. [Upstream MIT notice](examples/frontend-design-lab/src/resources-LICENSE.txt).
- [Remotion](https://www.remotion.dev/docs/license) · 时间轴与渲染引擎。Timeline and rendering engine. Review its license for your use case.
- [Lucide](https://lucide.dev/license) · 界面图标。Interface icons. [License text](examples/frontend-design-lab/LUCIDE-LICENSE.txt).
- [Cuvii](https://cuvii.dev/notes/zh/typography/) and [Motion](https://motion.dev/) · 片中作为选型示例提及。Shown as example design references.
- 蛋糕图片和器乐配乐由生成式工具为本片创作。操作音由 Python 脚本合成。画面中的品牌、标价和订单为演示设置。<br>
  The cake images and instrumental score were generated for this film. A Python script synthesizes interaction sounds. The shop, prices and booking are fictional.
- 系统字体没有随仓库分发。System fonts are not bundled. Product names and trademarks belong to their respective owners.

## 通用分镜设计参考 · Storyboard design references

以下项目提供工作流思路。此版没有复制这些项目的模板、脚本或素材，也不要求安装它们。

- [Remotion Video Director · Video Archetypes](https://github.com/BayramAnnakov/remotion-video-director/blob/main/references/video-archetypes.md) 启发按题材选择叙事。Film types guide different narrative decisions.
- [HyperFrames · Motion Graphics Director](https://github.com/heygen-com/hyperframes/blob/main/skills/motion-graphics/agents/director.md) 启发把分镜意图与素材实现分开。Separate shot planning from asset selection.
- [Scenario Video Ads](https://github.com/scenario-labs/skills/blob/main/skills/scenario-video-ads/SKILL.md) 启发逐镜处理品牌素材、运动及声音。Plan brand assets, motion and sound by shot.
- [SkillMedev · Video Storyboard](https://github.com/SkillMedev/skills/blob/main/skills/video-storyboard/SKILL.md) 启发将屏幕文案、可见画面与运动分字段记录。Keep on-screen copy distinct from visual and motion notes.

通用工程用 [Ajv](https://github.com/ajv-validator/ajv) 验证 JSON Schema。Ajv validates the storyboard during the local build.
## 音画制作参考 · Audio and motion

- [HyperFrames audio](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/voice-and-audio.mdx) 提供本地素材与可选工具并行的思路。[Clipwing Real SFX](https://github.com/Clipwing/skills/blob/main/skills/real-sfx/SKILL.md) 启发按声音事件记录位置与分轨。[Audio Mix Maker](https://github.com/Mikefluff/skills/blob/main/skills/audio-mix-maker/SKILL.md) 启发用已有素材完成混音与让位。仅参考公开工作流，没有复制其音频或代码。
- [FFmpeg Filters](https://ffmpeg.org/ffmpeg-filters.html) 为本地音轨裁切、侧链、混合及响度处理提供工具。FFmpeg 需用户自行安装。未内置 FFmpeg 可执行文件。
- [Remotion Bits](https://github.com/av/remotion-bits) 启发按需选择动效组件。轻量镜头采用自编 SVG。交互架构图由 [Archify](https://github.com/tt-a1i/archify) 生成。
- assets/sound/score.m4a 是本项目 examples/frontend-design-lab/sound/score.wav 的压缩副本，原器乐为生成式工具创作。另四条非旋律提示为 tools/sounds.py 本地合成。商用前请核对具体投放范围与音源权利，或替换为已获授权的原声。The included score is a compressed copy of the project's generated example music. Four additional sound cues were synthesized locally. Verify usage rights before publication.


## 备用音乐 · Alternative tracks

- @city · [Lost In The City — HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/lost/lost-in-the-city/)
- @pulse · [Track 1 — HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/war-game-commission/track-1/)

Free Music Archive lists both recordings under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Both are 90-second excerpts transcoded to AAC. 两首录音均截取前 90 秒并转码，保留原作者和出处。

## 本地乐器采样 · Local instruments

[Versilian Studios Chamber Orchestra 2 Community Edition](https://vis.versilstudios.com/vsco-community.html) by Sam Gossner, Versilian Studios and contributors, [source revision](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The 26 samples in assets/sound/kit were trimmed, downmixed, resampled to 32 kHz mono PCM16, normalized and faded. See instruments.json for original paths. 采样来源包括大提琴、竖琴、马林巴与打击乐，原始路径保存在采样索引中。

SkillHub 源码版不分发上述音频文件。默认在工程内用代码合成音色和音效，可从本地 GitHub v2.0.0 安装包导入上述音频。The SkillHub edition synthesizes its bank locally and optionally imports audio from a verified v2.0.0 release ZIP.

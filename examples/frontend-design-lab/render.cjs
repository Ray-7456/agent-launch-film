const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  selectComposition,
  renderStill,
  renderMedia,
} = require("@remotion/renderer");
const fs = require("fs");
const ev = require("./src/events.json");
(async () => {
  const browserExecutable =
    process.env.CHROME_PATH ||
    (fs.existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
      ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
      : undefined);
  const serveUrl = await bundle({
    entryPoint: require("path").resolve("src/index.jsx"),
  });
  const browser = await openBrowser("chrome", { browserExecutable });
  try {
    for (const lang of (process.argv[3] || "ZH,EN").split(",")) {
      if (!["ZH", "EN"].includes(lang)) throw new Error("Expected ZH or EN");
      const opts = { serveUrl, browserExecutable, puppeteerInstance: browser };
      const composition = await selectComposition({
        ...opts,
        id: "Lab-" + lang,
      });
      const config = { ...opts, composition };
      if (process.argv[2] === "check") {
        fs.mkdirSync(".check", { recursive: true });
        for (const s of (
          process.argv[4] ||
          "1.7,2.41,2.95,5.62,10.65,14.55,17.4,19.1,20.6,22,23.2,26.8,29.45,32.65,35.28,38.66"
        ).split(",")) {
          if (!Number.isFinite(+s) || +s < 0 || +s >= ev.seconds)
            throw new Error("Invalid sample time: " + s);
          await renderStill({
            ...config,
            frame: Math.min(
              composition.durationInFrames - 1,
              Math.round(+s * ev.fps),
            ),
            scale: 0.5,
            output: ".check/" + lang + s + ".png",
          });
        }
      } else {
        let last = -1;
        fs.mkdirSync("film", { recursive: true });
        const target = "film/Frontend-Design-Lab-" + lang + ".mp4";
        if (fs.existsSync(target))
          throw new Error("Archive the previous render first: " + target);
        await renderMedia({
          ...config,
          codec: "h264",
          pixelFormat: "yuv420p",
          crf: 15,
          x264Preset: "veryfast",
          audioBitrate: "256k",
          concurrency: Number(process.env.WORKERS) || 8,
          jpegQuality: 97,
          outputLocation: target,
          onProgress: ({ progress }) => {
            const mark = Math.floor(progress * 20);
            if (mark > last) {
              last = mark;
              console.log(lang, mark * 5 + "%", Date.now());
            }
          },
        });
      }
    }
  } finally {
    await browser.close({ silent: true });
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

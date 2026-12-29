const {bundle} = require("@remotion/bundler");
const {openBrowser, selectComposition, renderStill, renderMedia} = require("@remotion/renderer");
const fs = require("fs");
const path = require("path");
const story = require("./src/story.json");
const validate = new (require("ajv"))({strictRequired:false}).compile(require("./film.schema.json"));
if (!validate(story)) throw Error(JSON.stringify(validate.errors));
const fps = story.fps || 30;
const check = process.argv[2] === "check";
const frames = new Set();
let last = 0;
for (const s of story.scenes) {
  const end = Math.round(s.end * fps);
  if (end <= last) throw Error("Each scene needs at least one frame");
  if (s.chart && (s.design==="ring" ? s.chart.length>3||!s.chart.some(x=>x.value) :
    s.design==="line" ? s.chart.length<2 : s.chart.length>6)) throw Error("Invalid chart for design");
  if (s.visual === "type" && !s.copy) throw Error("A type shot needs copy");
  for (const frame of [Math.min(last+3,end-1), Math.floor((last+end-1)/2), end-1]) frames.add(frame);
  last = end;
}
for (const name of [story.audio,...story.scenes.map(s=>s.media)].filter(Boolean)) {
  const root = fs.realpathSync("public") + path.sep;
  const file = fs.realpathSync(path.join("public",name));
  if (!file.startsWith(root) || !fs.statSync(file).isFile()) throw Error("Invalid asset: " + name);
}
async function run() {
  const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const browserExecutable = process.env.CHROME_PATH || (fs.existsSync(chrome) ? chrome : undefined);
  const dir = check ? "proof" : "film";
  const outputLocation = path.join(dir,"film.mp4");
  if (!check && fs.existsSync(outputLocation)) throw Error("Archive previous film first");
  fs.mkdirSync(dir,{recursive:true});
  const serveUrl = await bundle({entryPoint:path.resolve("src/index.jsx")});
  const browser = await openBrowser("chrome",{browserExecutable});
  try {
    const opts = {serveUrl,browserExecutable,puppeteerInstance:browser};
    const composition = await selectComposition({...opts,id:"Film"});
    if (check) {
      for (const frame of frames) await renderStill({...opts,composition,frame,
        scale:.5,output:path.join(dir,frame+".png")});
    } else await renderMedia({...opts,composition,codec:"h264",pixelFormat:"yuv420p",
      crf:16,concurrency:Number(process.env.WORKERS)||4,outputLocation});
  } finally { await browser.close({silent:true}); }
  if (!check && (story.cues || story.soundtrack)) {
    const python=process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
    const result=require("node:child_process").spawnSync(python,
      ["-X","utf8","scripts/mix.py","src/story.json",outputLocation,"public","film/master"],
      {stdio:"inherit"});
    if (result.status!==0) throw Error("Picture only. Fix the audio inputs and rerun scripts/mix.py in a fresh output directory.");
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});

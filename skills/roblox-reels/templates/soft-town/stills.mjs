// one bundle, many stills (run from the project folder): node stills.mjs <outprefix> <f1,f2,...|all> [scale]   (COMP=YourComp to pick another composition)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [pre, list, scale = "0.5"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const seen = new Set();
const onBrowserLog = (l) => { if (!seen.has(l.text)) { seen.add(l.text); if (/^(PROPORTIONS|TURNAROUND|LINEUP)/.test(l.text)) console.log(l.text); } }; // the check reports
const opts = { serveUrl, id: process.env.COMP ?? "StyleLab", chromiumOptions: { gl: "swangle" }, onBrowserLog };
const composition = await selectComposition(opts);
const t0 = Date.now();
const frames = list === "all" ? [...Array(composition.durationInFrames).keys()] : list.split(",").map(Number);
for (const frame of frames) {
  await renderStill({ ...opts, composition, frame, output: `${pre}${String(frame).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 90, scale: Number(scale), chromiumOptions: { gl: "swangle" } });
  console.log("frame", frame, (Date.now() - t0) / 1000);
}

// Shot linter runner (run from the project folder): node lint.mjs [report.md]   (COMP=YourLint to pick the composition)
// Prints the per-shot report and writes it to the file; exits with code 1 if any line says FAIL.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const out = process.argv[2] ?? "out/lint.md";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const lines = [];
const onBrowserLog = (l) => { if (/^LINT/.test(l.text)) for (const s of l.text.split("\n")) if (s !== "LINT") lines.push(s); };
const opts = { serveUrl, id: process.env.COMP ?? "Lint", chromiumOptions: { gl: "swangle" }, onBrowserLog, timeoutInMilliseconds: 1_800_000 };
const composition = await selectComposition(opts);
const t0 = Date.now();
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
await renderStill({ ...opts, composition, frame: 0, output: path.resolve(path.dirname(out), "lint.jpg"), imageFormat: "jpeg", scale: 0.1 });
const report = lines.filter((l) => !l.startsWith("LINT DONE"));
const done = lines.find((l) => l.startsWith("LINT DONE")) ?? "LINT DONE (no summary: did the composition run?)";
const bad = report.filter((l) => !l.startsWith("OK"));
fs.writeFileSync(out, `# Shot lint (${opts.id})\n\n${done.replace("LINT DONE ", "")}\n\n\`\`\`\n${report.join("\n")}\n\`\`\`\n`);
console.log(bad.join("\n") || "every shot OK");
console.log(`${done.replace("LINT DONE ", "")} in ${((Date.now() - t0) / 1000).toFixed(0)} s; report: ${out}`);
process.exit(report.some((l) => l.startsWith("FAIL")) ? 1 : 0);

// Standalone 2026 → 2027 transition clip (personal, no branding). 12 s, the 7 lands on Iqro's drop (song 1:54.0).
// Silver numbers, renders locally with HyperFrames; the song is laid in locally with FFmpeg if SONG is set.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, log } from "../../lib/util.mjs";
import { transitionScene } from "./transition-scene.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, TOTAL = 12, DROP = 4.2;
const TX = transitionScene({ F0: 0, LIFT: DROP - 0.89, DROP, END: TOTAL, track: 1 });
const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>
@font-face{font-family:"Anton";src:url(assets/anton.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"SerifR";font-weight:500;src:url(assets/serif-500.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:#000}
.clip{position:absolute;inset:0}
${TX.css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${TX.html}</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${TX.js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;
const bd = path.join(here, "build-tx"), A = path.join(bd, "assets");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (f, to) => fs.copyFileSync(path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", "anton.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", "serif-500.woff2");
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "year-2027-tx", name: "2026 to 2027 transition" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const out = path.join(here, "out"), raw = path.join(here, "raw-tx.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
const song = process.env.SONG, mp4 = path.join(out, song ? "2026-to-2027-transition-iqro.mp4" : "2026-to-2027-transition.mp4");
const audio = song ? ["-ss", String(61 + 53.592 - DROP), "-t", String(TOTAL), "-i", song] : ["-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo"];
const af = song ? ["-af", `afade=t=in:d=0.4,afade=t=out:st=${TOTAL - 2}:d=2,loudnorm=I=-14:TP=-1.5:LRA=11`] : [];
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, ...audio, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", ...af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

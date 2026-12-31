// Standalone 50 s "epic" 2026 → 2027 transition (personal, no branding, silent).
// Dust open → silver 2026 rises → the year in gold words → 5-4-3-2-1 countdown with rising tension →
// 6 lifts, 7 slams in at 31 s (shared transition scene) → 2027 reveal and closing lines.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, log } from "../../lib/util.mjs";
import { transitionScene } from "./transition-scene.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, TOTAL = 50, F0 = 5, DROP = 31;
const f = (x) => (+x).toFixed(3);
const TX = transitionScene({ F0, LIFT: DROP - 0.89, DROP, END: TOTAL, track: 1 });
const js = [...TX.js]; const T = (x) => js.push(x);
let el = TX.html;
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ambient dust across the whole clip
el += `<div id="dust" class="clip" data-start="0" data-duration="${TOTAL}" data-track-index="2">${Array.from({ length: 46 }, (_, i) => {
  const x = rnd() * W, y = rnd() * H, s = 2 + rnd() * 5, o = 0.12 + rnd() * 0.4;
  T(`tl.fromTo("#du${i}", { x: 0, y: 0 }, { x: ${((rnd() - 0.5) * 160).toFixed(0)}, y: ${(-120 - rnd() * 320).toFixed(0)}, duration: ${TOTAL}, ease: "none" }, 0);`);
  return `<i id="du${i}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:${o.toFixed(2)}"></i>`;
}).join("")}</div>\n`;
T(`tl.fromTo("#dust", { opacity: 0 }, { opacity: 1, duration: 2 }, 0); tl.to("#dust", { opacity: 0, duration: 1 }, ${TOTAL - 1});`);

// opening line
el += `<div id="op" class="clip ser" data-start="0.4" data-duration="4.4" data-track-index="3"><p>Every year leaves a <em>mark.</em></p></div>\n`;
T(`tl.fromTo("#op p", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "power3.out" }, 0.6); tl.to("#op p", { opacity: 0, y: -16, duration: 0.8 }, 3.9);`);

// the year in words, above the numbers
const words = ["I fought.", "I conquered.", "I persevered.", "I let go.", "I learned <em>redha.</em>", "<em>Alhamdulillah.</em>"];
words.forEach((w, i) => {
  const s0 = 12.2 + i * 1.65, id = `kw${i}`;
  el += `<div id="${id}" class="clip kw" data-start="${f(s0)}" data-duration="1.65" data-track-index="${4 + (i % 2)}"><p>${w}</p></div>\n`;
  T(`tl.fromTo("#${id} p", { opacity: 0, scale: 1.35, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }, ${f(s0)}); tl.to("#${id} p", { opacity: 0, scale: 0.92, duration: 0.35 }, ${f(s0 + 1.25)});`);
  T(`tl.to("#txGlow", { opacity: 0.85, duration: 0.2 }, ${f(s0)}); tl.to("#txGlow", { opacity: 0.55, duration: 1.0 }, ${f(s0 + 0.2)});`);
});
T(`tl.to("#tx .tx-sil", { backgroundPosition: "100% 50%", duration: 2.2, ease: "power2.inOut" }, 13.5); tl.to("#tx .tx-sil", { backgroundPosition: "0% 50%", duration: 2.2, ease: "power2.inOut" }, 18.5);`);

// countdown with rising tension
[5, 4, 3, 2, 1].forEach((n, i) => {
  const s0 = 24 + i * 1.2, id = `cd${i}`;
  el += `<div id="${id}" class="clip cd" data-start="${f(s0)}" data-duration="1.2" data-track-index="${6 + (i % 2)}"><p>${n}</p></div>\n`;
  T(`tl.fromTo("#${id} p", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power4.out" }, ${f(s0)}); tl.to("#${id} p", { opacity: 0, duration: 0.4 }, ${f(s0 + 0.8)});`);
  const a = 2 + i * 2; // stronger shake each count
  T(`tl.to("#txd0, #txd1, #txd2", { keyframes: [{ x: -${a}, duration: 0.04 }, { x: ${a}, duration: 0.04 }, { x: -${a / 2}, duration: 0.04 }, { x: 0, duration: 0.05 }] }, ${f(s0)});`);
  T(`tl.to("#txGlow", { opacity: ${(0.6 + i * 0.08).toFixed(2)}, scale: ${(1 + i * 0.05).toFixed(2)}, duration: 0.25 }, ${f(s0)});`);
});

// after the drop: closing lines, one by one
const close = ["New chapter.", "New strength.", "Same trust in <em>Him.</em>"];
close.forEach((w, i) => {
  const s0 = 37.5 + i * 2.4, id = `cl${i}`;
  el += `<div id="${id}" class="clip cl" data-start="${f(s0)}" data-duration="${f(TOTAL - s0)}" data-track-index="${8 + i}"><p style="top:${1460 + i * 84}px">${w}</p></div>\n`;
  T(`tl.fromTo("#${id} p", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, ${f(s0)});`);
  T(`tl.to("#${id} p", { opacity: 0, duration: 0.8 }, ${f(TOTAL - 0.8)});`);
});
T(`tl.to("#tx .tx-sil", { backgroundPosition: "0% 50%", duration: 2.2, ease: "power2.inOut" }, 44);`);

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
#dust i{position:absolute;border-radius:50%;background:#e9e4da;box-shadow:0 0 8px rgba(255,255,255,.5)}
.ser p{position:absolute;left:0;right:0;top:900px;text-align:center;font-family:SerifR,serif;font-size:76px;color:#f6f1e8}
.ser em,.kw em,.cl em{font-family:Serif,serif;font-style:italic;font-weight:600;color:#e8c27a}
.kw p{position:absolute;left:0;right:0;top:470px;text-align:center;font-family:SerifR,serif;font-size:96px;color:#f6f1e8;text-shadow:0 0 40px rgba(232,194,122,.35)}
.cd p{position:absolute;left:0;right:0;top:1250px;text-align:center;font-family:Anton,sans-serif;font-size:170px;color:#9a9a9a;text-shadow:0 0 30px rgba(255,255,255,.25)}
.cl p{position:absolute;left:0;right:0;text-align:center;font-family:Inter,sans-serif;font-weight:500;font-size:44px;letter-spacing:.06em;color:#cfcac0}
${TX.css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${el}</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;
const bd = path.join(here, "build-epic"), A = path.join(bd, "assets");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (p, to) => fs.copyFileSync(path.join(ROOT, p), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", "anton.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", "serif-500.woff2");
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "year-2027-epic", name: "2026 to 2027 epic" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const out = path.join(here, "out"), raw = path.join(here, "raw-epic.mp4"), mp4 = path.join(out, "2026-to-2027-epic-50s.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

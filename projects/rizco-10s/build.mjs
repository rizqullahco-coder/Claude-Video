// Riz.co 10 s brand sting. Template combo: bold-slam + gold-pop (picked at random from lib/shorts.mjs).
// Uppercase 2-word slams on a 120 BPM grid, stripe transitions, logo on every scene, Riz.co end card
// (logo, RIZ.CO wordmark, tagline, CTA). Original beat + SFX from tools/beatgen.py. Renders locally.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";
import { brandKit, taglineHtml } from "../../lib/brands.mjs";
import { THEMES } from "../../lib/shorts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, TOTAL = 10, B = 0.5; // 120 BPM
const kit = brandKit({ brandKit: "rizco" });
const th = THEMES["gold-pop"];
const f = (x) => (+x).toFixed(3);
const js = []; const T = (x) => js.push(x);
let el = "";

// scenes: [start, end, theme key, logo file, lines: [[beat time, text, em?]]]
const scenes = [
  [0, 2, "a", "logo-dark.png", [[0.1, "RIZQ WON'T"], [1.0, "CHASE YOU.", true]], "RIZQ"],
  [2, 4, "b", "logo-mono.png", [[2.1, "YOU"], [2.6, "BUILD IT.", true]], "BUILD"],
  [4, 6.5, "a", "logo-dark.png", [[4.1, "SKILLS."], [4.7, "SYSTEMS."], [5.3, "SABAR.", true]], "DAILY"],
];
scenes.forEach(([s0, s1, k, logo, lines, giant], i) => {
  const c = th[k], id = `sc${i}`;
  el += `<div id="${id}" class="clip sc" data-start="${s0}" data-duration="${f(s1 - s0)}" data-track-index="${i % 2}" style="background:${c.bg};color:${c.ink}">
  <div class="giant" style="color:${c.ink}">${giant}</div>
  <img class="corner" src="assets/${logo}" alt=""/>
  <div class="stack">${lines.map(([, txt, em], j) => `<div class="ln"><span id="${id}l${j}" style="${em ? `color:${c.em};${k === "a" ? `background:${c.marker};color:${c.ink};padding:0 .12em` : ""}` : ""}">${h(txt)}</span></div>`).join("")}</div>
</div>\n`;
  T(`tl.fromTo("#${id} .giant", { xPercent: -8 }, { xPercent: 8, duration: ${f(s1 - s0)}, ease: "none" }, ${s0});`);
  T(`tl.fromTo("#${id} .corner", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${f(s0 + 0.05)});`);
  lines.forEach(([bt], j) => {
    T(`tl.fromTo("#${id}l${j}", { scale: 2.4, opacity: 0, rotation: ${j % 2 ? 4 : -4} }, { scale: 1, opacity: 1, rotation: 0, duration: 0.28, ease: "power4.in" }, ${f(bt - 0.18)});`);
    T(`tl.to("#${id} .stack", { keyframes: [{ x: -8, y: 5, duration: 0.04 }, { x: 6, y: -3, duration: 0.04 }, { x: 0, y: 0, duration: 0.06 }] }, ${f(bt + 0.1)});`);
  });
});
// stripe transitions into scene 2 and into the outro
[2, 6.5].forEach((t0, i) => {
  el += `<div id="st${i}" class="clip stripes" data-start="${f(t0 - 0.3)}" data-duration="0.65" data-track-index="${6 + i}">${Array.from({ length: 6 }, (_, j) => `<i style="top:${j * 320}px;background:${j % 2 ? th.outro.accent : "#121212"}"></i>`).join("")}</div>\n`;
  T(`tl.fromTo("#st${i} i", { xPercent: -101 }, { xPercent: 0, duration: 0.28, stagger: 0.025, ease: "power3.in" }, ${f(t0 - 0.3)}); tl.to("#st${i} i", { xPercent: 101, duration: 0.28, stagger: 0.025, ease: "power3.out" }, ${f(t0 + 0.02)});`);
});
// outro: Riz.co end card
const o = th.outro, O0 = 6.5;
el += `<div id="out" class="clip" data-start="${O0}" data-duration="${f(TOTAL - O0)}" data-track-index="2" style="background:${o.bg};color:${o.ink}">
  <img id="oLogo" class="ologo" src="assets/logo-light.png" alt=""/>
  <div id="oWord" class="oword">${h(kit.wordmark)}</div>
  <div id="oRule" class="orule" style="background:${o.accent}"></div>
  <div id="oTag" class="otag">${taglineHtml(kit.tagline, h)}</div>
  <div id="oCta" class="octa" style="background:${o.accent};color:${o.ctaInk}">Follow for more</div>
</div>\n`;
T(`tl.fromTo("#oLogo", { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: "power4.in" }, ${f(O0 + 0.1)});`);
T(`tl.fromTo("#oWord", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, ${f(O0 + 0.55)});`);
T(`tl.fromTo("#oRule", { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power3.out" }, ${f(O0 + 0.8)});`);
T(`tl.fromTo("#oTag", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, ${f(O0 + 1.0)});`);
T(`tl.fromTo("#oCta", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, ${f(O0 + 1.6)}); tl.to("#oCta", { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, ${f(O0 + 2.1)});`);

const css = `
@font-face{font-family:"Anton";src:url(assets/anton.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#121212}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0;overflow:hidden}
.giant{position:absolute;left:-10%;right:-10%;top:700px;text-align:center;font-family:Anton,sans-serif;font-size:620px;line-height:1;opacity:.06;white-space:nowrap}
.corner{position:absolute;left:50%;top:120px;width:170px;margin-left:-85px}
.stack{position:absolute;left:60px;right:60px;top:0;bottom:0;margin:auto;height:fit-content;text-align:center}
.ln{font-family:Anton,sans-serif;font-size:170px;line-height:1.06;letter-spacing:.01em}
.ln span{display:inline-block}
.stripes i{position:absolute;left:0;width:100%;height:322px}
.ologo{position:absolute;left:50%;top:560px;width:460px;margin-left:-230px}
.oword{position:absolute;left:0;right:0;top:920px;text-align:center;font-family:Inter,sans-serif;font-weight:800;font-size:64px;letter-spacing:.42em;padding-left:.42em}
.orule{position:absolute;left:50%;top:1030px;width:160px;height:4px;margin-left:-80px}
.otag{position:absolute;left:60px;right:60px;top:1080px;text-align:center;font-family:Inter,sans-serif;font-weight:500;font-size:58px;line-height:1.3}
.octa{position:absolute;left:50%;top:1320px;width:520px;margin-left:-260px;padding:26px 0;border-radius:60px;text-align:center;font-family:Inter,sans-serif;font-weight:800;font-size:44px}`;

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${el}</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

const bd = path.join(here, "build"), A = path.join(bd, "assets");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (p, to) => fs.copyFileSync(path.join(ROOT, p), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", "anton.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp(kit.logo.darkInk, "logo-dark.png"); cp(kit.logo.lightInk, "logo-light.png"); cp(kit.logo.mono, "logo-mono.png");
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "rizco-10s", name: "Riz.co 10s" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);

// audio: beat + a pop on every slam + whoosh into each transition, mixed locally
const M = path.join(here, "music"), out = path.join(here, "out"), raw = path.join(here, "raw.mp4"), mp4 = path.join(out, "rizco-10s.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
const pops = [0.1, 1.0, 2.1, 2.6, 4.1, 4.7, 5.3, 6.6], whooshes = [1.7, 6.2];
const inputs = ["-i", raw, "-i", path.join(M, "beat.wav"), ...pops.flatMap(() => ["-i", path.join(M, "pop.wav")]), ...whooshes.flatMap(() => ["-i", path.join(M, "whoosh.wav")])];
const fx = [...pops, ...whooshes].map((t, i) => `[${i + 2}:a]adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)},volume=${i < pops.length ? 0.55 : 0.7}[f${i}]`);
const n = pops.length + whooshes.length;
const filter = `[1:a]atrim=0:${TOTAL},afade=t=out:st=${TOTAL - 1.2}:d=1.2,volume=0.8[bed];${fx.join(";")};[bed]${Array.from({ length: n }, (_, i) => `[f${i}]`).join("")}amix=inputs=${n + 1}:normalize=0,atrim=0:${TOTAL},loudnorm=I=-14:TP=-1.5[a]`;
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...inputs, "-filter_complex", filter, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(TOTAL), "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

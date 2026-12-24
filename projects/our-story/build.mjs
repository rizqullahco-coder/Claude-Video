// Personal video (no branding): "Us, in frames", a romantic memories reel with a farewell letter at the end.
// Silent master on a beat grid (BPM env, default 76) so "Semua Tentang Kita" (NOAH) can be added in the app.
// Media in src/ (git-ignored, personal). Renders locally with HyperFrames.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BPM = +(process.env.BPM || 76), W = 1080, H = 1920, B = 60 / BPM, X = 0.9;
const t = (b) => +(b * B).toFixed(3);
const C = { bg: "#0d0a0b", ink: "#fbf1ea", rose: "#f2b8b5", gold: "#e9c48f", mut: "#cdbfb8" };
const js = []; const T = (x) => js.push(x);
let el = "";

// ---------- shots: [beat, beats, src]  src: pXX photo or clip name
const shots = [
  [6, 3, "p01"], [9, 3, "laptop"], [12, 3, "p02"], [15, 3, "p07"],
  [18, 3, "selfie1"], [21, 3, "p09"], [24, 3, "p11"],
  [27, 3, "hands"], [30, 3, "p17"], [33, 3, "p15"], [36, 3, "wave"],
  // letter (dim backgrounds)
  [39, 8, "p07"], [47, 8, "p17"], [55, 8, "p16"], [63, 8, "p11"],
];
const END = 71, TOTAL = t(END);
const size = (f) => execFileSync("python3", ["-c", `from PIL import Image;im=Image.open('${f}');print(im.size[0],im.size[1])`]).toString().trim().split(" ").map(Number);
shots.forEach(([b, len, src], i) => {
  const id = `s${i}`, clip = !src.startsWith("p"), track = i % 2, dim = b >= 39 ? " dim" : "";
  const start = Math.max(0, t(b) - X / 2), dur = len * B + X;
  let inner;
  if (clip) inner = `<video class="cov" src="assets/${src}.mp4" muted playsinline data-start="${start.toFixed(3)}" data-duration="${Math.min(dur, 5).toFixed(3)}" data-media-start="0" data-track-index="${10 + i}"></video>`;
  else { const [w, hh] = size(path.join(here, "src/photos", `${src}.jpg`)); inner = w / hh < 0.9 ? `<img class="cov" src="assets/${src}.jpg" alt=""/>` : `<img class="bg" src="assets/${src}.jpg" alt=""/><img class="fg" src="assets/${src}.jpg" alt=""/>`; }
  if (clip) { el += `<div id="${id}" class="clip shot${dim}" data-start="${start.toFixed(3)}" data-duration="${dur.toFixed(3)}" data-track-index="${track}"><div class="hold"></div><div class="vig"></div></div>\n${inner.replace('class="cov"', `id="${id}v" class="cov vidc${dim}"`)}\n`; }
  else el += `<div id="${id}" class="clip shot${dim}" data-start="${start.toFixed(3)}" data-duration="${dur.toFixed(3)}" data-track-index="${track}">${inner}<div class="vig"></div></div>\n`;
  const sel = clip ? `#${id}v` : `#${id} img:last-of-type`, dir = i % 2 ? 1 : -1;
  T(`tl.fromTo("${sel}", { scale: 1.1, x: ${dir * 18} }, { scale: 1.02, x: ${-dir * 18}, duration: ${Math.min(dur, clip ? 5 : 99).toFixed(3)}, ease: "sine.inOut" }, ${start.toFixed(3)});`);
  T(`tl.fromTo("#${id}${clip ? ", #" + id + "v" : ""}", { opacity: 0 }, { opacity: 1, duration: ${X}, ease: "sine.inOut" }, ${start.toFixed(3)});`);
});

// ---------- lines over the memories (track 2)
const rich = (s) => { let on = false; return s.split(" ").map((w) => { let x = w; if (x.startsWith("*")) { on = true; x = x.slice(1); } let close = false; if (x.includes("*")) { close = true; x = x.replace("*", ""); } const out = `<span class="m"><span class="wi${on ? " e" : ""}">${h(x)}</span></span>`; if (close) on = false; return out; }).join(" "); };
const lines = [
  [6, 6, "The quiet days, the ones I didn't know I'd *miss.*"],
  [12, 6, "Watching you chase your *dreams.*"],
  [18, 6, "Every journey, I wanted it *with you.*"],
  [24, 3, "Your *smile.*"],
  [27, 6, "The long drives. Your hand in *mine.*"],
  [33, 6, "Thank you for every *memory.*"],
];
const addLine = (b, len, html, cls = "line") => {
  const id = `l${js.length}`;
  el += `<div id="${id}" class="clip ${cls}" data-start="${t(b)}" data-duration="${+(len * B).toFixed(3)}" data-track-index="3"><p>${html}</p></div>\n`;
  T(`tl.fromTo("#${id} .wi", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.09, ease: "power2.out" }, ${+(t(b) + 0.25).toFixed(3)});`);
  T(`tl.to("#${id} p", { opacity: 0, y: -12, duration: 0.7, ease: "sine.in" }, ${+(t(b + len) - 0.75).toFixed(3)});`);
};
lines.forEach(([b, len, s]) => addLine(b, len, rich(s)));

// ---------- the letter (centered, slow), 114–172
const letter = [
  [39, 4, "Our journey, our story… it ends *here.*"],
  [43, 4, "Go and live your *life.*"],
  [47, 4, "I may not be by your side, but I will always *love you,*"],
  [51, 4, "even though it hurts that the one beside you *won't be me.*"],
  [55, 4, "Sometimes, loving someone deeply means *letting them go.*"],
  [59, 4, "Don't worry about me. A part of me will always stay in *our story.*"],
  [63, 8, "So live your life. 🤲🏻"],
];
letter.forEach(([b, len, s]) => addLine(b, len, rich(s), "letter"));

// title 0–12
el += `<div id="title" class="clip titlec" data-start="0" data-duration="${t(6)}" data-track-index="3"><div class="t1">Some moments</div><div class="t2"><em>stay forever.</em></div><svg class="hrt" viewBox="0 0 32 29"><path d="M16 28 C 6 20, 0 14, 0 8 A 8 8 0 0 1 16 4 A 8 8 0 0 1 32 8 C 32 14, 26 20, 16 28 Z" fill="${C.rose}"/></svg></div>\n`;
T(`tl.fromTo("#title .t1", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, 0.6); tl.fromTo("#title .t2", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, ${t(1.5)});`);
T(`tl.fromTo("#title .hrt", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 1.0, ease: "back.out(2)" }, ${t(3)}); tl.to("#title .hrt", { scale: 1.12, duration: 0.4, yoyo: true, repeat: 1, ease: "sine.inOut" }, ${t(4)}); tl.to("#title", { opacity: 0, duration: 0.8 }, ${(t(6) - 0.8).toFixed(3)});`);

// final card 172–184: "Thank you, my princess & my love 🤍"
const FIN = 6, FT = t(END + FIN);
el += `<div id="fin" class="clip titlec" data-start="${TOTAL}" data-duration="${(FT - TOTAL).toFixed(3)}" data-track-index="3"><div class="f1">Thank you,</div><div class="f2"><em>my princess</em></div><div class="f3">&amp; my love 🤍</div></div>\n`;
T(`tl.fromTo("#fin .f1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.4 }, ${(TOTAL + 0.6).toFixed(3)}); tl.fromTo("#fin .f2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.4 }, ${t(END + 1.5)}); tl.fromTo("#fin .f3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, ${t(END + 3)});`);
el += `<div id="fade" class="clip" data-start="${(FT - 1.4).toFixed(3)}" data-duration="1.4" data-track-index="6" style="background:#000"></div>\n`;
T(`tl.fromTo("#fade", { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "none" }, ${(FT - 1.4).toFixed(3)});`);
// soft light leaks at each chapter
[6, 18, 27, 39].forEach((b, i) => { el += `<div id="lk${i}" class="clip leak" data-start="${(t(b) - 0.6).toFixed(3)}" data-duration="2.4" data-track-index="5"></div>\n`; T(`tl.fromTo("#lk${i}", { opacity: 0, x: -180 }, { opacity: 0.5, x: 0, duration: 0.9, ease: "sine.out" }, ${(t(b) - 0.6).toFixed(3)}); tl.to("#lk${i}", { opacity: 0, x: 180, duration: 1.3, ease: "sine.in" }, ${(t(b) + 0.3).toFixed(3)});`); });

const css = `
@font-face{font-family:"Emoji";src:url(assets/emoji.ttf)}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:700;src:url(assets/inter-700.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"SerifR";font-weight:500;src:url(assets/serif-500.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.bg};font-family:Inter,Emoji,sans-serif;color:${C.ink}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.shot{overflow:hidden;background:#000}
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:sepia(.18) saturate(.9) contrast(1.03) brightness(1.02)}
video.cov{width:1080px;height:1920px}
.vidc.dim,.shot.dim img{filter:sepia(.2) saturate(.75) brightness(.5)}
.bg{position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(40px) brightness(.45)}
.fg{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;width:100%;height:auto;filter:sepia(.18) saturate(.9) contrast(1.03)}
.vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.1) 0%,rgba(0,0,0,0) 35%,rgba(0,0,0,0) 50%,rgba(0,0,0,.8) 100%),radial-gradient(120% 80% at 50% 45%,transparent 55%,rgba(40,10,20,.45) 100%)}
.shot.dim .vig{background:rgba(10,4,6,.55)}
.leak{pointer-events:none;background:radial-gradient(60% 40% at 15% 30%,rgba(255,160,150,.85),rgba(255,120,120,0) 70%),radial-gradient(50% 35% at 90% 70%,rgba(255,210,170,.6),rgba(255,210,170,0) 70%);mix-blend-mode:screen;opacity:0}
.line p{position:absolute;left:80px;right:80px;bottom:300px;font-weight:700;font-size:74px;line-height:1.14;letter-spacing:-0.03em;text-shadow:0 4px 30px rgba(0,0,0,.6)}
.letter p{position:absolute;left:90px;right:90px;top:0;bottom:0;margin:auto;height:fit-content;text-align:center;font-family:SerifR,Emoji,serif;font-weight:500;font-size:76px;line-height:1.22;text-shadow:0 4px 30px rgba(0,0,0,.7)}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.16em;margin-bottom:-.16em}
.wi{display:inline-block} .wi.e{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.rose};font-size:1.1em}
.titlec{background:${C.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px}
.t1,.f1,.f3{font-family:SerifR,Emoji,serif;font-weight:500;font-size:92px;color:${C.ink};opacity:0}
.t2,.f2{font-size:120px;opacity:0} .t2 em,.f2 em{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.rose}}
.f3{font-size:76px}
.hrt{width:70px;height:64px;margin-top:40px;opacity:0}
#root::after{content:"";position:absolute;inset:0;z-index:50;pointer-events:none;opacity:.12;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}`;

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${FT}" data-width="${W}" data-height="${H}">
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
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js"); cp(path.join(here, "src/emoji.ttf"), "emoji.ttf");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", "serif-500.woff2");
for (const f of fs.readdirSync(path.join(here, "src/photos"))) cp(path.join(here, "src/photos", f), f);
for (const f of fs.readdirSync(path.join(here, "src/clips"))) cp(path.join(here, "src/clips", f), f);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "our-story", name: "Us, in frames" }, null, 2));
log(`total ${FT}s @ ${BPM} BPM, ${shots.length} shots`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, "us-in-frames-1min.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-f", "lavfi", "-t", String(FT), "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

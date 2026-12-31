// Personal video (no branding): "2026 → 2027". Opens on a black screen letter, then an epic, beat-cut 2026 montage
// with the reflection as lines, a thank-you on black, and a finale where the photo-filled "2026" rolls its 6 away and a 7 lands.
// Silent master, timed to Iqro (Raim Laode) from 1:01: cuts land on measured beats (BT, seconds into the 1:01 section),
// the thank-you sits in the song's breakdown and the 7 slams in on the drop at 53.59 s. Add the song in the app from 1:01.
// Media in src/ (git-ignored, personal). Renders locally with HyperFrames.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BPM = +(process.env.BPM || 84), OFF = +(process.env.OFFSET || 0), W = 1080, H = 1920, B = 60 / BPM;
const BT = [0.07,0.534,0.975,1.416,1.881,2.368,2.833,3.274,3.692,4.203,4.667,5.132,5.596,6.06,6.525,6.989,7.43,7.918,8.359,8.847,9.311,9.799,10.217,10.704,11.146,11.61,12.051,12.516,12.98,13.444,13.909,14.35,14.814,15.302,15.766,16.231,16.672,17.136,17.601,18.042,18.53,18.994,19.435,19.9,20.364,20.828,21.293,21.757,22.221,22.663,23.127,23.591,24.056,24.52,24.985,25.449,25.913,26.378,26.819,27.283,27.748,28.212,28.677,29.118,29.605,30.07,30.511,30.999,31.44,31.904,32.369,32.81,33.274,33.739,34.203,34.667,35.132,35.596,36.061,36.548,36.989,37.431,37.895,38.383,38.847,39.311,39.776,40.24,40.705,41.169,41.61,42.075,42.539,42.98,43.445,43.909,44.397,44.861,45.302,45.767,46.208,46.695,47.16,47.624,48.065,48.53,48.971,49.459,49.923,50.387,50.828,51.293,51.757,52.222,52.663,53.127,53.592,54.079,54.52,54.985,55.449,55.89,56.355,56.842,57.284,57.748,58.212,58.7,59.141];
const t = (i) => i === 0 ? 0 : i < BT.length ? BT[i] : +(BT[BT.length - 1] + (i - BT.length + 1) * 0.4644).toFixed(3);
const DROP = 53.592;
const C = { ink: "#f6f1e8", gold: "#e8c27a", mut: "#b9b2a6" };
const js = []; const T = (x) => js.push(x);
let el = "";
const TOTAL = 60;

// ---------- montage: [beat, beats, src]
const shots = [ // [beat index, beats, photo]; every cut on a bar line
  [29, 8, "climb"],
  [37, 4, "i12"], [41, 4, "i25"],
  [45, 8, "i15"],
  [53, 4, "i32"], [57, 4, "i49"],
  [61, 4, "i18"], [65, 4, "i28"], [69, 4, "i30"],
  [73, 4, "i47"], [77, 8, "i46"],
];
const size = (f) => execFileSync("python3", ["-c", `from PIL import Image;im=Image.open('${f}');print(im.size[0],im.size[1])`]).toString().trim().split(" ").map(Number);
shots.forEach(([b, len, src], i) => {
  const id = `s${i}`, start = t(b), dur = +(t(b + len) - t(b)).toFixed(3), clip = !src.startsWith("i");
  if (clip) {
    el += `<div id="${id}" class="clip shot" data-start="${start}" data-duration="${dur}" data-track-index="${i % 2}"><div class="vig"></div></div>\n<video id="${id}v" class="cov vid" src="assets/${src}.mp4" muted playsinline data-start="${start}" data-duration="${dur}" data-media-start="0" data-track-index="${10 + i}"></video>\n`;
    T(`tl.fromTo("#${id}v", { scale: 1.14 }, { scale: 1.02, duration: ${dur}, ease: "power2.out" }, ${start});`);
  } else {
    const [w, hh] = size(path.join(here, "src/photos", `${src}.jpg`));
    const inner = w / hh < 0.9 ? `<img class="cov" src="assets/${src}.jpg" alt=""/>` : `<img class="bg" src="assets/${src}.jpg" alt=""/><img class="fg" src="assets/${src}.jpg" alt=""/>`;
    el += `<div id="${id}" class="clip shot" data-start="${start}" data-duration="${dur}" data-track-index="${i % 2}">${inner}<div class="vig"></div></div>\n`;
    T(`tl.fromTo("#${id} img:last-of-type", { scale: 1.12, rotation: ${i % 2 ? 0.6 : -0.6} }, { scale: 1.02, rotation: 0, duration: ${Math.max(dur, 0.9)}, ease: "power3.out" }, ${start});`);
  }
});
// white flash hits at the big beats
[29, 53, 61].forEach((b, i) => { el += `<div id="fl${i}" class="clip flash" data-start="${t(b)}" data-duration="0.5" data-track-index="6"></div>\n`; T(`tl.fromTo("#fl${i}", { opacity: ${b === 29 ? 0.7 : 0.4} }, { opacity: 0, duration: 0.45, ease: "power2.out" }, ${t(b)});`); });

// ---------- words
const rich = (s) => { let on = false; return s.split(" ").map((w) => { let x = w; if (x.startsWith("*")) { on = true; x = x.slice(1); } let close = false; if (x.includes("*")) { close = true; x = x.replace("*", ""); } const o = `<span class="m"><span class="wi${on ? " e" : ""}">${h(x)}</span></span>`; if (close) on = false; return o; }).join(" "); };
const addText = (b, len, s, cls, stagger = 0.06) => {
  const id = `w${js.length}`;
  el += `<div id="${id}" class="clip ${cls}" data-start="${t(b)}" data-duration="${+(t(b + len) - t(b)).toFixed(3)}" data-track-index="3"><p>${rich(s)}</p></div>\n`;
  T(`tl.fromTo("#${id} .wi", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: ${stagger}, ease: "power3.out" }, ${+(t(b) + 0.2).toFixed(3)});`);
  T(`tl.to("#${id} p", { opacity: 0, y: -10, duration: 0.4 }, ${+(t(b + len) - 0.45).toFixed(3)});`);
};
// black screen letter
addText(0, 12, "*2026* taught me that success and ambition come with their own *sacrifices.*", "card", 0.07);
addText(12, 17, "Some things require us to let go, accept, and have *redha,* trusting that His plans are always better than mine, and that He knows what is *best* for me.", "card", 0.05);
// over the montage
addText(29, 8, "I *fought,* I *conquered,* and I *persevered.*", "line");
addText(37, 8, "I gave my all, faced challenges, and learned lessons I never *expected.*", "line");
addText(45, 8, "Not everything went according to *my* plans,", "line");
addText(53, 8, "but perhaps everything happened according to *His.*", "line");
addText(61, 12, "As this year comes to an end, I choose to embrace every *victory,* every *setback,* and every *unanswered* *prayer* with gratitude.", "line", 0.045);
addText(73, 12, "Because sometimes, what we lose is simply making room for what is *meant* *for* *us.*", "line", 0.05);
// thank you on black
el += `<div id="blk" class="clip" data-start="${t(85)}" data-duration="${(TOTAL - t(85)).toFixed(3)}" data-track-index="2" style="background:#000"></div>\n`;
addText(85, 16, "Thank You, Allah, for every blessing, every test, every strength You gave me, and every plan that was *different* *from* *mine.*", "card", 0.05);
addText(101, 8, "*Alhamdulillah* for everything.", "card big", 0.12);

// ---------- finale 2026 → 2027 (beats 69–84)
const F0 = t(109), ROLL = 52.7;
const fill = (k) => `background-image:url(assets/collage${k}.jpg)`;
el += `<div id="fin" class="clip" data-start="${F0}" data-duration="${(TOTAL - F0).toFixed(3)}" data-track-index="4">
  <div class="yr" id="yr">
    ${["2", "0", "2"].map((d, i) => `<span class="dg d${i}"><span class="f f0" style="${fill(0)}">${d}</span><span class="f f1" style="${fill(1)}">${d}</span><span class="f f2" style="${fill(2)}">${d}</span></span>`).join("")}
    <span class="slot"><span class="six" id="six6"><span class="f f0" style="${fill(0)}">6</span><span class="grey">6</span></span><span class="sev" id="sev7">7<span class="vt">BISMILLAH</span></span></span>
  </div>
  <div class="cap" id="cap">To a better <em>2027.</em></div>
</div>\n`;
T(`tl.fromTo("#yr .dg, #six6", { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power4.out" }, ${(F0 + 0.2).toFixed(3)});`);
T(`tl.fromTo("#yr .f1", { opacity: 0 }, { opacity: 1, duration: 0.5 }, ${t(112)}); tl.fromTo("#yr .f2", { opacity: 0 }, { opacity: 1, duration: 0.5 }, ${t(114)});`);
T(`tl.fromTo("#yr", { scale: 1.06 }, { scale: 1, duration: ${(ROLL - F0).toFixed(2)}, ease: "sine.out" }, ${F0});`);
// the roll: 6 lifts away and greys, 7 slams up into place
T(`tl.to("#six6", { y: -300, x: 20, duration: 0.85, ease: "power3.inOut" }, ${ROLL}); tl.to("#six6 .f", { opacity: 0, duration: 0.6 }, ${(ROLL + 0.2).toFixed(3)}); tl.fromTo("#six6 .grey", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${(ROLL + 0.2).toFixed(3)});`);
T(`tl.fromTo("#sev7", { y: 520, opacity: 0 }, { y: 70, opacity: 1, duration: 0.55, ease: "power3.in" }, ${(DROP - 0.55).toFixed(3)});`);
T(`tl.fromTo("#fflash", { opacity: 0.8 }, { opacity: 0, duration: 0.6 }, ${DROP});`);
T(`tl.fromTo("#sev7 .vt", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9 }, ${t(119)}); tl.fromTo("#cap", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" }, ${t(121)});`);
T(`tl.to("#fin", { opacity: 0, duration: 0.8 }, ${(TOTAL - 0.8).toFixed(3)});`);
el += `<div id="fflash" class="clip flash" data-start="${(DROP - 0.05).toFixed(3)}" data-duration="0.8" data-track-index="7"></div>\n`;

const css = `
@font-face{font-family:"Anton";src:url(assets/anton.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:700;src:url(assets/inter-700.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"SerifR";font-weight:500;src:url(assets/serif-500.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;font-family:Inter,sans-serif;color:${C.ink}}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:#000}
.clip{position:absolute;inset:0}
.shot{overflow:hidden;background:#000}
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.08) saturate(.92) brightness(.96)}
video.cov{width:1080px;height:1920px}
.bg{position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(40px) brightness(.4)}
.fg{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;width:100%;height:auto;filter:contrast(1.08) saturate(.92)}
.vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 48%,rgba(0,0,0,.88) 100%)}
.flash{background:#fff;opacity:0;pointer-events:none}
.card p{position:absolute;left:90px;right:90px;top:0;bottom:0;margin:auto;height:fit-content;text-align:center;font-family:SerifR,serif;font-weight:500;font-size:68px;line-height:1.24}
.card.big p{font-size:96px}
.line p{position:absolute;left:76px;right:76px;bottom:270px;font-weight:700;font-size:62px;line-height:1.14;letter-spacing:-0.025em;text-shadow:0 4px 28px rgba(0,0,0,.7)}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.16em;margin-bottom:-.16em}
.wi{display:inline-block} .wi.e{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.gold};font-size:1.08em}
.yr{position:absolute;left:0;right:0;top:760px;display:flex;justify-content:center;font-family:Anton,sans-serif;font-size:330px;line-height:1;transform-origin:50% 50%}
.dg,.six{position:relative;display:inline-block}
.f{display:block;color:transparent;background-size:400% 100%;-webkit-background-clip:text;background-clip:text}
.f1,.f2{position:absolute;left:0;top:0;opacity:0}
.d0 .f{background-position:0% 50%} .d1 .f{background-position:33.3% 50%} .d2 .f{background-position:66.6% 50%} .six .f{background-position:100% 50%}
.slot{position:relative;display:inline-block;width:.5em;margin-left:.04em}
.six{position:absolute;left:0;top:0}
.six .grey{position:absolute;left:0;top:0;color:#7d7d7d;text-shadow:-14px 12px 0 #3e3e3e;opacity:0}
.sev{position:absolute;left:-.02em;top:0;color:#fff;text-shadow:16px -12px 0 #d8d8d8,32px -24px 0 #8f8f8f;opacity:0}
.vt{position:absolute;left:.56em;top:.3em;font-family:Inter,sans-serif;font-weight:500;font-size:26px;letter-spacing:.32em;color:${C.gold};writing-mode:vertical-rl;transform:rotate(180deg);text-shadow:none;opacity:0}
.cap{position:absolute;left:0;right:0;top:1310px;text-align:center;font-family:SerifR,serif;font-size:64px;color:${C.ink};opacity:0}
.cap em{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.gold}}
#root::after{content:"";position:absolute;inset:0;z-index:50;pointer-events:none;opacity:.1;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}`;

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
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", "anton.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", "serif-500.woff2");
for (const f of fs.readdirSync(path.join(here, "src/photos"))) cp(path.join(here, "src/photos", f), f);
for (const f of fs.readdirSync(path.join(here, "src/clips"))) cp(path.join(here, "src/clips", f), f);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "year-2027", name: "2026 to 2027" }, null, 2));
log(`total ${TOTAL}s synced to Iqro 1:01, ${shots.length} shots`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, `2026-to-2027-iqro.mp4`);
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

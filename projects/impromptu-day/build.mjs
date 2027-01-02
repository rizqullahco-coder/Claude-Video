// Personal video (no branding): "impromptu." An unplanned day out: hotpot, toys, dessert, the DQ upside-down test, a sleepy cat.
// Calm Ken Burns photo montage with soft crossfades and short lowercase captions, paced for a slow sholawat.
// Media in src/ (git-ignored, personal). Renders locally with HyperFrames; the song (if present in music/song.mp3)
// and the clip's own laughter are mixed in locally with FFmpeg.
// Env: SONG_START=<sec into the song> (default 0).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, X = 0.6; // crossfade
const f = (x) => (+x).toFixed(3);
const js = []; const T = (x) => js.push(x);
let el = "";

// [start, duration, src, caption, small line]
const shots = [
  [0, 3.8, "look2", "impromptu.", "no plans. just us."],
  [3.8, 3.2, "eat", "lunch turned into a feast", ""],
  [7.0, 2.8, "look1", "", ""],
  [9.8, 3.0, "table", "the aftermath.", ""],
  [12.8, 3.0, "lego", "then, just browsing", ""],
  [15.8, 2.8, "plush", "", ""],
  [18.6, 2.8, "cakes", "dessert, round one", ""],
  [21.4, 2.8, "dq", "round two", ""],
  [24.2, 6.4, "trick", "the upside-down test.", "passed."],
  [29.6, 3.2, "girls", "good company", ""],
  [33.8, 4.2, "cat", "and someone got sleepy", ""],
];
// Snap every cut onto the song's beats (Rindu Muhammadku from 0:14, ~104 BPM; beat times measured with librosa).
const BT = [0.604,1.161,1.741,2.299,2.879,3.460,4.017,4.598,5.155,5.735,6.316,6.873,7.454,8.011,8.591,9.172,9.729,10.310,10.890,11.447,12.005,12.585,13.166,13.723,14.303,14.884,15.441,16.022,16.602,17.160,17.740,18.297,18.878,19.435,20.016,20.596,21.153,21.734,22.314,22.872,23.452,24.033,24.590,25.170,25.728,26.308,26.889,27.446,28.026,28.584,29.164,29.745,30.302,30.883,31.440,32.020,32.601,33.158,33.739,34.296,34.876,35.434,36.014,36.595,37.152,37.732,38.313,38.870,39.451,40.031,40.588,41.169,41.726,42.307,42.887,43.445,44.002,44.582,45.163,45.743,46.301,46.881,47.438,48.019,48.599];
const snap = (x) => x === 0 ? 0 : BT.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
const starts = [...shots.map((r) => snap(r[0])), snap(38.0)];
shots.forEach((r, i) => { r[0] = starts[i]; r[1] = +(starts[i + 1] - starts[i]).toFixed(3); });
const END0 = starts[starts.length - 1], TOTAL = +(END0 + 4.5).toFixed(3), TRICK = shots.find((r) => r[2] === "trick")[0];

shots.forEach(([s, d, src, cap, sub], i) => {
  const id = `s${i}`, a = i ? s - X : 0, dur = d + (i ? X : 0) + (i < shots.length - 1 ? 0 : 0.6);
  if (src === "trick") { // video must be a direct, timed child of the stage; caption lives in its own timed layer
    el += `<video id="trickv" class="clip ph" src="assets/trick.mp4" muted playsinline data-start="${f(a)}" data-duration="${f(dur)}" data-media-start="0" data-track-index="${i % 2}"></video>
<div id="${id}" class="clip" data-start="${f(a)}" data-duration="${f(dur)}" data-track-index="30"><div class="shade"></div><div class="cap"><div class="c1">${h(cap)}</div><div class="c2">${h(sub)}</div></div></div>\n`;
    T(`tl.fromTo("#trickv", { opacity: 0 }, { opacity: 1, duration: ${X}, ease: "sine.inOut", immediateRender: false }, ${f(a)});`);
  } else
  el += `<div id="${id}" class="clip shot" data-start="${f(a)}" data-duration="${f(dur)}" data-track-index="${i % 2}"><img class="ph" src="assets/${src}.jpg" alt=""/><div class="shade"></div>
  ${cap ? `<div class="cap${i === 0 ? " title" : ""}"><div class="c1">${h(cap)}</div>${sub ? `<div class="c2">${h(sub)}</div>` : ""}</div>` : ""}</div>\n`;
  if (i && src !== "trick") T(`tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${X}, ease: "sine.inOut", immediateRender: false }, ${f(a)});`);
  if (src !== "trick") {
    const zIn = i % 2 === 0, dx = (i % 3 - 1) * 24;
    T(`tl.fromTo("#${id} .ph", { scale: ${zIn ? 1.02 : 1.1}, x: ${-dx} }, { scale: ${zIn ? 1.1 : 1.02}, x: ${dx}, duration: ${f(dur)}, ease: "none" }, ${f(a)});`);
  }
  if (cap) {
    const c0 = s + (i ? 0.25 : 0.5);
    T(`tl.fromTo("#${id} .c1", { y: 26, opacity: 0, filter: "blur(8px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, ease: "power2.out", immediateRender: false }, ${f(c0)});`);
    if (sub) T(`tl.fromTo("#${id} .c2", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.out", immediateRender: false }, ${f(src === "trick" ? s + 4.6 : c0 + 0.7)});`);
    T(`tl.to("#${id} .cap", { opacity: 0, duration: 0.45, ease: "sine.in" }, ${f(s + d - 0.5)});`);
  }
});
// ending on black
el += `<div id="end" class="clip" data-start="${f(END0)}" data-duration="${f(TOTAL - END0)}" data-track-index="5">
  <div class="e1">the best days<br>are never <em>planned.</em></div><div class="e2">alhamdulillah</div></div>\n`;
T(`tl.fromTo("#end", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "sine.inOut", immediateRender: false }, ${END0});`);
T(`tl.fromTo("#end .e1", { y: 30, opacity: 0, filter: "blur(10px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.4, ease: "power2.out", immediateRender: false }, ${END0 + 0.6});`);
T(`tl.fromTo("#end .e2", { opacity: 0 }, { opacity: 0.8, duration: 1.2, ease: "sine.out", immediateRender: false }, ${END0 + 2.0});`);
T(`tl.to("#end", { opacity: 0, duration: 1.0, ease: "sine.in" }, ${TOTAL - 1.0});`);

const css = `
@font-face{font-family:"Corm";font-style:italic;font-weight:600;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"CormR";font-weight:500;src:url(assets/serif-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0b0b0b}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:#0b0b0b}
.clip{position:absolute;inset:0;overflow:hidden}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(0deg,rgba(0,0,0,.62),rgba(0,0,0,0))}
.cap{position:absolute;left:80px;right:80px;bottom:230px;color:#fbf7ef;text-shadow:0 3px 18px rgba(0,0,0,.45)}
.c1,.c2{opacity:0}
.c1{font-family:Corm,serif;font-style:italic;font-weight:600;font-size:76px;line-height:1.05}
.c2{margin-top:14px;font-family:Inter,sans-serif;font-weight:500;font-size:32px;letter-spacing:.06em}
.title .c1{font-size:150px;letter-spacing:-.01em}
#end{opacity:0;background:#0b0b0b;color:#f6f1e8;text-align:center}
.e1{position:absolute;left:60px;right:60px;top:780px;font-family:CormR,serif;font-weight:500;font-size:96px;line-height:1.08}
.e1 em{font-family:Corm,serif;font-style:italic;font-weight:600;color:#e8c9a0}
.e2{position:absolute;left:0;right:0;top:1090px;font-family:Inter,sans-serif;font-weight:500;font-size:30px;letter-spacing:.4em;padding-left:.4em;text-transform:uppercase}`;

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

const bd = path.join(here, "build"), A = path.join(bd, "assets"), S = path.join(here, "src");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (p, to) => fs.copyFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", "serif-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
for (const [, , src] of shots) cp(path.join(S, src === "trick" ? "trick.mp4" : `${src}.jpg`), src === "trick" ? "trick.mp4" : `${src}.jpg`);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "impromptu-day", name: "impromptu" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);

const out = path.join(here, "out"), raw = path.join(here, "raw.mp4"); fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
const song = path.join(here, "music", "song.mp3"), hasSong = fs.existsSync(song), SS = +(process.env.SONG_START || 14);
const mp4 = path.join(out, hasSong ? "impromptu-with-song.mp4" : "impromptu-silent.mp4");
const ms = Math.round(TRICK * 1000);
const inputs = ["-i", raw, "-i", path.join(S, "trick.mp4"), ...(hasSong ? ["-ss", String(SS), "-t", String(TOTAL), "-i", song] : ["-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo"])];
const bed = hasSong ? `[2:a]afade=t=in:d=1.5,afade=t=out:st=${TOTAL - 3}:d=3,loudnorm=I=-15:TP=-1.5,volume=1[bed]` : `[2:a]anull[bed]`;
const filter = `${bed};[1:a]adelay=${ms}|${ms},volume=${hasSong ? 0.35 : 0.8}[fx];[bed][fx]amix=inputs=2:normalize=0:duration=first,atrim=0:${TOTAL}[a]`;
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...inputs, "-filter_complex", filter, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(TOTAL), "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

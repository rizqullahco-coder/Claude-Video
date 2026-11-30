// Riz.co reminder reel: "Untie the Knot" (47 s, 9:16, soft-rise · sage-luxe). Video of the carousel
// projects/posters/rizco-untie-the-knot. A knotted thread loosens on the voice's cue words until it is
// untied and grows a leaf. Sources: Quran 24:22 (Sahih International), Sahih Muslim 2588.
// Voice: local Kokoro (af_heart, 0.97x). Word timings: Scriptivox. Music (soft piano) + SFX: generated locally.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { prepMusic } from "../../lib/ffmpeg.mjs";
import { brandKit } from "../../lib/brands.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = brandKit({ brandKit: "rizco" });
const W = 1080, H = 1920;
const n3 = (x) => (+x).toFixed(3);
const C = { a: "#f2efe6", b: "#c9d1bd", ink: "#1d231d", em: "#4b531e", gold: "#b9a46f", obg: "#2c352b", acc: "#c9b27a", mut: "#5d6150", olive: "#4b531e" };
const TOTAL = 47.0, END = 42.3;
const cuts = [0, 3.9, 7.2, 11.5, 16.2, 21.2, 27.0, 34.0, 39.0, END];
const kicks = ["For the one who was wronged", "The replay", "First, the truth", "What forgiving is", "What forgiving isn't",
  "Allah says · An-Nur 24:22", "The Prophet ﷺ said · Sahih Muslim 2588", "Start small", ""];
const emFrom = [7, 16, 30, 37, 54, 71, 89, 98, 106]; // word index (1-based, global) where the olive italic emphasis starts
const quoteFrom = { 5: 59, 6: 80 }; // skip the spoken intro ("Allah says:") on quote scenes: it is in the label
const words = fs.readFileSync(path.join(here, "vo/words.tsv"), "utf8").trim().split("\n").map((l, i) => { const [ln, a, z, w] = l.split("\t"); return { i: i + 1, ln: +ln, a: +a, z: +z, w }; });
const js = []; const T = (x) => js.push(x);
const fx = []; const sfx = (t, s, v = 0.3, d = 0.6) => fx.push([t, s, v, d]);

// ---------- scenes: one per spoken line, words rise in as they are spoken
const scenes = kicks.map((k, n) => {
  const ws = words.filter((w) => w.ln === n && w.i >= (quoteFrom[n] || 0));
  const size = ws.length > 13 ? 70 : ws.length > 9 ? 80 : 92;
  const body = ws.map((w) => `<span class="m"><span class="wi${w.i >= emFrom[n] ? " e" : ""}">${h(w.w)}</span></span>`).join(" ");
  ws.forEach((w) => T(`tl.fromTo("#w${w.i}", { yPercent: 110 }, { yPercent: 0, duration: 0.42, ease: "power3.out" }, ${n3(w.a - 0.06)});`));
  const bg = n % 2 ? C.b : C.a;
  const last = n === 8;
  const html = `<section id="sc${n}" class="clip scene${last ? " last" : ""}" style="background:${bg}" data-start="${n3(cuts[n])}" data-duration="${n3(cuts[n + 1] - cuts[n])}" data-track-index="0">
  <img class="logo" src="assets/logo-dark.png" alt=""/><div class="frame"></div>
  ${k ? `<div class="kick" id="k${n}">${h(k).replace("ﷺ", '<span class="saw">ﷺ</span>')}</div>` : ""}<div class="txt" style="font-size:${size}px">${body}</div></section>`;
  if (k) T(`tl.fromTo("#k${n}", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, ${n3(cuts[n] + 0.15)});`);
  return html.replace(/<span class="wi( e)?">/g, () => "§");
});
// give every word span its id (done after the map so the ids follow word order)
let html = scenes.join("\n");
let wi = 0; const shown = words.filter((w) => w.i >= (quoteFrom[w.ln] || 0));
html = html.replace(/§/g, () => { const w = shown[wi++]; return `<span id="w${w.i}" class="wi${w.i >= emFrom[w.ln] ? " e" : ""}">`; });

// ---------- the thread: knotted (tight>1) -> calm line (0); drawn in the page from a tweened state
const plan = [[0.2, 0.7, 1.0, 3.0], [4.4, 1.0, 1.15, 2.4], [14.3, 1.15, 0.72, 1.6], [17.2, 0.72, 0.56, 1.2], [22.9, 0.56, 0.38, 1.4],
  [25.8, 0.38, 0.28, 1.0], [30.3, 0.28, 0.18, 1.2], [32.3, 0.18, 0.1, 1.2], [36.9, 0.1, 0, 1.5]];
plan.forEach(([t, , to, d], i) => { T(`tl.to(S, { t: ${to}, duration: ${d}, ease: "sine.inOut", onUpdate: draw }, ${n3(t)});`); if (i >= 2) sfx(t, "pluck", 0.22, 1.0); });
T(`tl.to(S, { ph: 40, duration: ${END}, ease: "none", onUpdate: draw }, 0);`);
T(`tl.fromTo("#leaf", { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.9, ease: "back.out(2)" }, 38.6);`); sfx(38.4, "chime", 0.35, 1.4);
T(`tl.fromTo("#thread", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.05);`);
// end card
T(`tl.fromTo("#end .elogo", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, ${n3(END + 0.25)});`);
["wm2", "tg", "cta"].forEach((c, i) => T(`tl.fromTo("#end .${c}", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, ${n3(END + 0.7 + i * 0.5 + (i === 2 ? 0.8 : 0))});`));
// soft iris at the big turns (before the verse, after the hadith, end card); gentle fades elsewhere
const iris = [cuts[5], cuts[7], END];
iris.forEach((t, i) => { T(`tl.fromTo("#ir${i} i", { scale: 0 }, { scale: 1, duration: 0.32, ease: "power3.in" }, ${n3(t - 0.3)}); tl.to("#ir${i} i", { scale: 0, duration: 0.34, ease: "power3.out" }, ${n3(t + 0.02)});`); sfx(t - 0.3, "whoosh", 0.18, 0.5); });
cuts.slice(1, -1).forEach((t, n) => { if (!iris.includes(t)) T(`tl.fromTo("#sc${n + 1}", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.out" }, ${n3(t)});`); });
T(`tl.fromTo("#progress", { scaleX: 0 }, { scaleX: 1, duration: ${n3(END)}, ease: "none" }, 0);`);

const css = `
@font-face{font-family:"Amiri";font-weight:400;src:url(assets/amiri-400.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:700;src:url(assets/inter-700.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.a};font-family:Inter,sans-serif;color:${C.ink}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.scene{overflow:hidden}
.frame{position:absolute;inset:34px;border:2px solid rgba(29,35,29,.2);border-radius:28px;pointer-events:none}
.logo{position:absolute;top:82px;left:50%;height:60px;transform:translateX(-50%);z-index:5}
.kick{position:absolute;left:84px;right:84px;top:920px;font-weight:800;font-size:24px;letter-spacing:.26em;text-transform:uppercase;color:${C.em};opacity:0;line-height:1.5}
.saw{font-family:Amiri,serif;font-size:1.6em;letter-spacing:0;vertical-align:-0.15em}
.txt{position:absolute;left:84px;right:84px;top:990px;font-weight:800;line-height:1.1;letter-spacing:-0.04em}
.last .txt{top:960px;text-align:center}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em}
.wi{display:inline-block}
.wi.e{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.em};letter-spacing:-0.01em;font-size:1.1em}
#threadTrack{z-index:3}
#thread{position:absolute;left:0;top:420px;width:1080px;height:460px;opacity:0}
#leaf{position:absolute;left:944px;top:600px;width:110px;height:80px;transform-origin:16px 50px;transform:scale(0)}
#end{background:${C.obg};color:${C.a};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:30px;padding:0 80px}
.elogo{height:180px;opacity:0}
#end .wm2{font-weight:800;font-size:34px;letter-spacing:.5em;margin-right:-.5em;color:${C.acc};opacity:0}
#end .tg{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:88px;line-height:1.08;opacity:0}
#end .cta{margin-top:24px;font-weight:800;font-size:36px;color:${C.ink};background:${C.acc};padding:24px 44px;border-radius:99px;opacity:0}
.iris{display:flex;align-items:center;justify-content:center;z-index:30;pointer-events:none}
.iris i{width:2500px;height:2500px;border-radius:50%;background:${C.acc};flex:none;transform:scale(0)}
#progress-track{position:absolute;inset:auto 0 0 0;height:12px;background:rgba(29,35,29,.1);z-index:25}
#progress{position:absolute;inset:0;background:${C.olive};transform-origin:left center;transform:scaleX(0)}`;

const page = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${n3(TOTAL)}" data-width="${W}" data-height="${H}">
  ${html}
  <section id="end" class="clip" data-start="${n3(END)}" data-duration="${n3(TOTAL - END)}" data-track-index="0"><img class="elogo" src="assets/logo-light.png" alt="Riz.co"/><div class="wm2">${h(kit.wordmark)}</div><div class="tg">${h(kit.tagline).replace(". ", ".<br>")}</div><div class="cta">Send this to someone still carrying it</div></section>
  <div id="threadTrack" class="clip" data-start="0" data-duration="${n3(END)}" data-track-index="1">
    <svg id="thread" viewBox="0 0 1080 460" width="1080" height="460"><path id="tp" d="" fill="none" stroke="${C.olive}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="90" cy="230" r="10" fill="${C.olive}"/><circle cx="960" cy="230" r="10" fill="${C.olive}"/></svg>
    <svg id="leaf" viewBox="0 0 110 80" width="110" height="80"><path d="M16,50 C 34,10 82,0 104,14 C 88,48 46,64 16,50 Z" fill="${C.olive}"/><path d="M16,50 C 46,36 72,24 96,16" stroke="${C.a}" stroke-width="3" fill="none"/></svg>
  </div>
  ${iris.map((t, i) => `<div id="ir${i}" class="clip iris" data-start="${n3(t - 0.32)}" data-duration="0.72" data-track-index="3"><i></i></div>`).join("\n  ")}
  <div id="progress-track" class="clip" data-start="0" data-duration="${n3(END)}" data-track-index="4"><div id="progress"></div></div>
  <audio id="vox" src="assets/voice.wav" data-start="0" data-duration="${n3(TOTAL)}" data-volume="1"></audio>
  <audio id="music" src="assets/music.mp3" data-start="0" data-duration="${n3(TOTAL)}" data-media-start="0" data-volume="0.3" data-fade-in="1.2" data-fade-out="3"></audio>
  ${fx.map(([t, s, v, d], i) => `<audio id="fx${i}" src="assets/${s}.wav" data-start="${n3(t)}" data-duration="${n3(d)}" data-volume="${v}"></audio>`).join("\n  ")}
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  const S = { t: 0.7, ph: 0 };
  const tp = document.getElementById("tp");
  function draw() {
    const L = 870, x0 = 90, turns = 11, a = L / (turns * 2 * Math.PI), cy = 230; let d = "";
    for (let i = 0; i <= 700; i++) {
      const t = (i / 700) * turns * 2 * Math.PI, u = t / (turns * 2 * Math.PI);
      const w = Math.exp(-Math.pow((u - 0.5) / 0.24, 2));
      const b = a * (0.12 + 5.4 * S.t) * w;
      const wob = (1 - Math.min(S.t, 1)) * 7 * Math.sin(u * Math.PI * 2 + S.ph * 0.3) + 3 * Math.sin(u * 9 + S.ph);
      const x = x0 + a * t - b * Math.sin(t), y = cy - b * Math.cos(t) + wob * Math.sin(u * Math.PI);
      d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
    }
    tp.setAttribute("d", d);
  }
  draw();
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

// soft SFX (numpy)
const sfxDir = path.join(here, "sfx");
if (!fs.existsSync(path.join(sfxDir, "pluck.wav"))) {
  fs.mkdirSync(sfxDir, { recursive: true });
  await run("python3", ["-I", "-c", `
import sys, wave, numpy as np
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(5)
t_of=lambda d: np.arange(int(d*SR))/SR
def write(n,x):
    x=np.clip(x/(np.max(np.abs(x))+1e-9)*0.9,-1,1); x=np.stack([x,x],1)
    w=wave.open(f"{out}/{n}.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()
def ks(f, d):
    N=int(SR/f); buf=rng.uniform(-1,1,N); y=np.zeros(int(d*SR))
    for i in range(len(y)): y[i]=buf[i%N]; buf[i%N]=0.497*(buf[i%N]+buf[(i+1)%N])
    return y
write("pluck", ks(392,1.0)*0.8+ks(587.3,1.0)*0.4)
t=t_of(1.4); write("chime", sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*a for f,d,a in ((1046.5,2.6,1),(1568,3.6,.5),(2093,5,.25))))
t=t_of(0.5); n=np.convolve(rng.standard_normal(len(t)),np.ones(16)/16,"same"); write("whoosh", n*np.sin(np.pi*t/0.5)**2)
`, sfxDir]);
}
if (!fs.existsSync(path.join(here, "music/soft.wav"))) { fs.mkdirSync(path.join(here, "music"), { recursive: true }); await run("python3", [path.join(ROOT, "tools/lovesong.py"), "--soft", "--bpm", "76", "--bars", "16", "--seed", "12", path.join(here, "music/soft.wav")]); }

const bd = path.join(here, "build"), A = path.join(bd, "assets");
fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), page);
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2", "amiri-400.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp(kit.logo.darkInk, "logo-dark.png"); cp(kit.logo.lightInk, "logo-light.png");
for (const s of ["pluck", "chime", "whoosh"]) cp(path.join(sfxDir, `${s}.wav`), `${s}.wav`);
cp(path.join(here, "vo/voice.wav"), "voice.wav");
await prepMusic(path.join(here, "music/soft.wav"), path.join(A, "music.mp3"));
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "rizco-untie-the-knot", name: "Untie the Knot" }, null, 2));
log(`total ${TOTAL}s, ${words.length} words, ${fx.length} sfx`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, "rizco-untie-the-knot.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

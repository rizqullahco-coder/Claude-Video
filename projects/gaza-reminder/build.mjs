// Riz.co reminder (46 s, 9:16): an original hand-drawn Dome of the Rock that rises from night into dawn and is
// covered in blooming roses, with an original reminder about Gaza and Ibrahim 14:42. Local HyperFrames render.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { prepMusic } from "../../lib/ffmpeg.mjs";
import { brandKit } from "../../lib/brands.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = brandKit({ brandKit: "rizco" });
const W = 1080, H = 1920, TOTAL = 46, END = 40;
const C = { night: "#0b1020", dawn: "#fbeee6", ink: "#1a2238", navy: "#1f3a66", navy2: "#2c4f86", gold: "#d9a53a", gold2: "#f0c766", cream: "#efe4cf", rose: "#f1a7b4", rose2: "#f8d3d9", leaf: "#8fbf85" };
const js = []; const T = (x) => js.push(x);
const rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();

// ---------- the drawing (viewBox 1000 x 720)
const arches = (x0, x1, y, hgt, n, fill) => { const w = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => { const x = x0 + i * w + w * 0.2, ww = w * 0.6; return `<path d="M${x} ${y + hgt} L${x} ${y + ww / 2} A${ww / 2} ${ww / 2} 0 0 1 ${x + ww} ${y + ww / 2} L${x + ww} ${y + hgt} Z" fill="${fill}"/>`; }).join(""); };
const panels = Array.from({ length: 16 }, (_, i) => { const x = 80 + i * 53; return i === 7 || i === 8 ? "" : `<rect x="${x}" y="545" width="34" height="58" rx="4" fill="#cdb48a" stroke="${C.ink}" stroke-width="2"/>`; }).join("");
const ribs = Array.from({ length: 9 }, (_, i) => { const x = 360 + i * 35; return `<path d="M${x} 205 C ${x + (x - 500) * 0.05} 130, ${500 + (x - 500) * 0.4} 82, 500 78" fill="none" stroke="#b8862a" stroke-width="3"/>`; }).join("");
const outline = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"`;
const dome = `<svg id="dome" viewBox="0 0 1000 720" width="1000" height="720">
  <g id="rays" opacity="0">${Array.from({ length: 18 }, (_, i) => `<path d="M500 160 L${500 + 900 * Math.cos((i / 18) * 2 * Math.PI)} ${160 + 900 * Math.sin((i / 18) * 2 * Math.PI)} L${500 + 900 * Math.cos(((i + 0.45) / 18) * 2 * Math.PI)} ${160 + 900 * Math.sin(((i + 0.45) / 18) * 2 * Math.PI)} Z" fill="${C.gold2}" opacity=".18"/>`).join("")}</g>
  <g id="body">
    <rect x="60" y="530" width="880" height="90" fill="${C.cream}" ${outline}/>${panels}
    <rect x="455" y="525" width="90" height="95" fill="#7a5a2e" ${outline}/><path d="M455 525 L455 480 A45 45 0 0 1 545 480 L545 525Z" fill="${C.navy2}" ${outline}/>
    <rect x="60" y="360" width="880" height="170" fill="${C.navy}" ${outline}/>${arches(70, 930, 395, 120, 16, "#13284a")}
    <path d="M40 362 L300 318 L700 318 L960 362 Z" fill="${C.navy2}" ${outline}/>
    <rect x="330" y="205" width="340" height="115" fill="${C.navy}" ${outline}/>${arches(340, 660, 230, 80, 7, "#13284a")}
    <rect x="315" y="198" width="370" height="14" fill="${C.gold}" ${outline}/>
  </g>
  <g id="gold"><path d="M325 200 C 318 40, 682 40, 675 200 Z" fill="${C.gold}" ${outline}/>${ribs}<path d="M340 190 C 345 90, 420 60, 470 58" fill="none" stroke="${C.gold2}" stroke-width="10" stroke-linecap="round" opacity=".7"/></g>
  <g id="fin"><line x1="500" y1="62" x2="500" y2="14" stroke="${C.gold}" stroke-width="6"/><circle cx="500" cy="40" r="7" fill="${C.gold}"/><path d="M486 4 A16 16 0 1 0 514 4 A12 12 0 1 1 486 4Z" fill="${C.gold}"/></g>
  <path id="draw" d="M60 620 L60 360 L40 362 L300 318 L330 318 L330 205 L325 200 C 318 40, 682 40, 675 200 L670 205 L670 318 L700 318 L960 362 L940 362 L940 620 Z" fill="none" stroke="${C.gold2}" stroke-width="4" stroke-dasharray="4200" stroke-dashoffset="4200"/>
  <g id="roses">${(() => {
    const spots = [];
    const add = (x, y, n, sx, sy) => { for (let i = 0; i < n; i++) spots.push([x + (rnd() - 0.5) * sx, y + (rnd() - 0.5) * sy]); };
    add(140, 360, 9, 160, 60); add(860, 360, 9, 160, 60); add(500, 330, 7, 260, 30); add(355, 240, 6, 60, 90); add(645, 240, 6, 60, 90);
    add(90, 470, 7, 60, 160); add(910, 470, 7, 60, 160); add(260, 420, 5, 120, 80); add(740, 420, 5, 120, 80); add(500, 470, 6, 140, 60);
    return spots.map(([x, y], i) => { const r = 9 + rnd() * 9, c = i % 3 ? C.rose : C.rose2; return `<g class="ro" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><ellipse cx="${-r}" cy="${r * 0.4}" rx="${r * 0.9}" ry="${r * 0.45}" fill="${C.leaf}" transform="rotate(-25)"/><ellipse cx="${r}" cy="${r * 0.5}" rx="${r * 0.9}" ry="${r * 0.45}" fill="${C.leaf}" transform="rotate(25)"/><circle r="${r}" fill="${c}"/><circle r="${r * 0.55}" fill="#e98a9a" opacity=".6"/><circle r="${r * 0.22}" fill="#fff" opacity=".5"/></g>`; }).join("");
  })()}</g>
</svg>`;
const stars = Array.from({ length: 70 }, () => `<i class="st" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 55).toFixed(1)}%;width:${(2 + rnd() * 4).toFixed(1)}px;height:${(2 + rnd() * 4).toFixed(1)}px;opacity:${(0.3 + rnd() * 0.7).toFixed(2)}"></i>`).join("");
const petals = Array.from({ length: 26 }, (_, i) => `<i class="pt" style="left:${(rnd() * 100).toFixed(1)}%;background:${i % 2 ? C.rose : C.rose2}"></i>`).join("");

// ---------- lines
const ws = (s) => s.split(" ").map((w) => { const m = w.match(/^\*(.+)\*([.,!?:]*)$/); return `<span class="m"><span class="wi${m ? " e" : ""}">${h(m ? m[1] + m[2] : w)}</span></span>`; }).join(" ");
const lines = [
  [4.6, 5.4, "Whenever you feel tired of watching what is happening in *Gaza,*", "dk"],
  [10.4, 5.4, "remember, they are tired of *surviving* it.", "lt"],
  [16.2, 4.6, "We can close the screen and walk away.", "lt"],
  [21.0, 3.6, "They *can't.*", "lt big"],
  [25.0, 5.6, "So don't look away. *Make* *du'a.* *Speak* *up.* *Give.*", "lt"],
];
let el = "";
lines.forEach(([a, d, s, cls], i) => {
  el += `<div id="ln${i}" class="clip ln ${cls}" data-start="${a}" data-duration="${d}" data-track-index="3"><p>${ws(s)}</p></div>\n`;
  T(`tl.fromTo("#ln${i} .wi", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: "power3.out" }, ${(a + 0.15).toFixed(2)});`);
  T(`tl.to("#ln${i} p", { opacity: 0, y: -14, duration: 0.45 }, ${(a + d - 0.5).toFixed(2)});`);
});
el += `<div id="verse" class="clip" data-start="30.8" data-duration="9.4" data-track-index="3"><div class="va">وَلَا تَحْسَبَنَّ ٱللَّهَ غَٰفِلًا عَمَّا يَعْمَلُ ٱلظَّٰلِمُونَ</div><div class="vt">“And never think that Allah is unaware of what the wrongdoers do.”</div><div class="vr">IBRAHIM 14:42</div></div>\n`;
T(`tl.fromTo("#verse .va", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" }, 31.0); tl.fromTo("#verse .vt", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0 }, 32.4); tl.fromTo("#verse .vr", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 33.6); tl.to("#verse", { opacity: 0, duration: 0.6 }, 39.4);`);

// ---------- master animation of the scene
T(`tl.fromTo("#day", { opacity: 0 }, { opacity: 1, duration: 2.2, ease: "sine.inOut" }, 8.4);`);
T(`tl.fromTo(".st", { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.02 }, 0.2); tl.to(".st", { opacity: 0, duration: 2 }, 8.4);`);
T(`tl.fromTo("#scene", { scale: 1.18, y: 120 }, { scale: 1, y: 0, duration: 16, ease: "sine.inOut" }, 0);`);
T(`tl.to("#draw", { strokeDashoffset: 0, duration: 3.4, ease: "power2.inOut" }, 1.0); tl.to("#draw", { opacity: 0, duration: 1.2 }, 5.8);`);
T(`tl.fromTo("#body", { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "sine.inOut" }, 3.6);`);
T(`tl.fromTo("#gold", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.6, ease: "power3.out" }, 5.0); tl.fromTo("#fin", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 1.0, ease: "back.out(2)" }, 6.2);`);
T(`tl.fromTo("#rays", { opacity: 0, rotation: 0 }, { opacity: 1, rotation: 25, duration: 30, ease: "none", svgOrigin: "500 160" }, 6.8);`);
T(`tl.fromTo("#roses .ro", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, stagger: { each: 0.08, from: "random" }, ease: "back.out(2.5)" }, 11.0);`);
T(`tl.fromTo("#glow", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 4, ease: "sine.out" }, 7.0);`);
T(`gsap.utils.toArray(".pt").forEach((p, i) => { tl.fromTo(p, { y: -120, x: 0, rotation: 0, opacity: 0 }, { y: 2050, x: (i % 2 ? 1 : -1) * (80 + (i * 37) % 160), rotation: 540, opacity: 0.9, duration: 9 + (i % 5), ease: "none" }, 13 + (i * 0.9) % 20); });`);
T(`tl.to("#scene", { y: -260, scale: 0.9, duration: 1.6, ease: "power2.inOut" }, 29.6);`);
// end
T(`tl.fromTo("#endc", { opacity: 0 }, { opacity: 1, duration: 0.8 }, ${END}); tl.fromTo("#endc img", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, ${END + 0.4}); tl.fromTo("#endc .wm", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${END + 1.0}); tl.fromTo("#endc .tg", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, ${END + 1.4}); tl.fromTo("#endc .cta", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${END + 2.6});`);

const sfx = [[1.0, "swoosh", 0.3], [5.0, "boom", 0.45], [6.2, "chime", 0.35], [11.0, "chime", 0.3], [21.0, "boom", 0.4], [31.0, "chime", 0.35], [END + 0.4, "chime", 0.3]];
const css = `
@font-face{font-family:"Inter";font-weight:700;src:url(assets/inter-700.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"SerifR";font-weight:600;src:url(assets/serif-600.woff2) format("woff2")}
@font-face{font-family:"Amiri";font-weight:700;src:url(assets/amiri-700.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.night};font-family:Inter,sans-serif}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
#night{background:radial-gradient(90% 60% at 50% 45%,#1c2747 0%,${C.night} 70%)}
#day{background:radial-gradient(90% 60% at 50% 40%,#fff6ef 0%,${C.dawn} 55%,#f3dcd3 100%);opacity:0}
.st{position:absolute;border-radius:50%;background:#fff;opacity:0}
#glow{position:absolute;left:140px;top:420px;width:800px;height:800px;border-radius:50%;background:radial-gradient(circle,rgba(240,199,102,.55),rgba(240,199,102,0) 65%);opacity:0}
#scene{position:absolute;left:40px;top:560px;width:1000px;height:720px;transform-origin:50% 60%}
.pt{position:absolute;top:0;width:18px;height:12px;border-radius:60% 0 60% 0;opacity:0;z-index:4}
.logo{position:absolute;top:84px;left:50%;height:58px;transform:translateX(-50%);z-index:20}
.ln p{position:absolute;left:80px;right:80px;top:1380px;text-align:center;font-family:SerifR,serif;font-weight:600;font-size:70px;line-height:1.15}
.ln.dk p{color:#f6efe4} .ln.lt p{color:${C.ink}}
.ln.big p{font-size:140px}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.14em;margin-bottom:-.14em}
.wi{display:inline-block} .wi.e{font-family:Serif,serif;font-style:italic;color:#c0485e;font-size:1.06em}
.ln.dk .wi.e{color:${C.gold2}}
#verse{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:1220px 80px 0;text-align:center;color:${C.ink}}
#verse .va{font-family:Amiri,serif;font-weight:700;font-size:70px;direction:rtl;line-height:1.6;opacity:0}
#verse .vt{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:54px;line-height:1.2;margin-top:10px;opacity:0}
#verse .vr{margin-top:20px;font-weight:700;font-size:24px;letter-spacing:.3em;color:#8a6a2a;opacity:0}
#endc{background:${C.ink};color:${C.dawn};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:28px;padding:0 80px;z-index:30}
#endc img{height:170px} #endc .wm{font-weight:700;font-size:32px;letter-spacing:.5em;margin-right:-.5em;color:${C.gold2}} #endc .tg{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:84px;line-height:1.08}
#endc .cta{margin-top:20px;font-weight:700;font-size:34px;color:${C.ink};background:${C.gold2};padding:22px 40px;border-radius:99px}`;

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
<div id="bg" class="clip" data-start="0" data-duration="${END + 1}" data-track-index="0"><div id="night" class="clip"></div><div id="day" class="clip"></div>${stars}<div id="glow"></div><div id="scene">${dome}</div>${petals}<img class="logo" src="assets/logo-light.png" alt="" id="lgl"/><img class="logo" src="assets/logo-dark.png" alt="" id="lgd" style="opacity:0"/></div>
${el}
<div id="endc" class="clip" data-start="${END}" data-duration="${TOTAL - END}" data-track-index="5"><img src="assets/logo-light.png" alt="Riz.co"/><div class="wm">${h(kit.wordmark)}</div><div class="tg">${h(kit.tagline).replace(". ", ".<br>")}</div><div class="cta">Keep them in your du'a 🤍</div></div>
<audio id="music" src="assets/music.mp3" data-start="0" data-duration="${TOTAL}" data-media-start="0" data-volume="0.5" data-fade-in="1.5" data-fade-out="3"></audio>
${sfx.map(([t, s, v], i) => `<audio id="fx${i}" src="assets/${s}.wav" data-start="${t}" data-duration="2" data-volume="${v}"></audio>`).join("\n")}
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  tl.to("#lgl", { opacity: 0, duration: 1.6 }, 8.6); tl.to("#lgd", { opacity: 1, duration: 1.6 }, 8.6);
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

if (!fs.existsSync(path.join(here, "music/luxe.wav"))) { fs.mkdirSync(path.join(here, "music"), { recursive: true }); await run("python3", [path.join(ROOT, "tools/lovesong.py"), "--luxe", "--bpm", "66", "--bars", "13", "--seed", "40", path.join(here, "music/luxe.wav")]); }
if (!fs.existsSync(path.join(here, "sfx/boom.wav"))) { fs.mkdirSync(path.join(here, "sfx"), { recursive: true }); await run("python3", ["-I", "-c", `
import sys, wave, numpy as np
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(3)
t_of=lambda d: np.arange(int(d*SR))/SR
def write(n,x):
    x=np.clip(x/(np.max(np.abs(x))+1e-9)*0.85,-1,1); x=np.stack([x,x],1)
    w=wave.open(f"{out}/{n}.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()
t=t_of(2.0); f=42+30*np.exp(-t*6); write("boom", np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.6)+np.convolve(rng.standard_normal(len(t)),np.ones(200)/200,"same")*np.exp(-t*2)*3)
t=t_of(1.6); write("chime", sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*a for f,d,a in ((987.8,2.2,1),(1480,3.2,.45),(1975.5,4.5,.2))))
t=t_of(1.4); n=np.convolve(rng.standard_normal(len(t)),np.ones(40)/40,"same"); write("swoosh", n*np.sin(np.pi*t/1.4)**2)
`, path.join(here, "sfx")]); }
const bd = path.join(here, "build"), A = path.join(bd, "assets");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", "serif-600.woff2");
cp("node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2", "amiri-700.woff2");
cp(kit.logo.darkInk, "logo-dark.png"); cp(kit.logo.lightInk, "logo-light.png");
for (const s of ["boom", "chime", "swoosh"]) cp(path.join(here, `sfx/${s}.wav`), `${s}.wav`);
await prepMusic(path.join(here, "music/luxe.wav"), path.join(A, "music.mp3"));
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "rizco-gaza-reminder", name: "Gaza reminder" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, "rizco-gaza-reminder.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

// Two original animated posters (Riz.co): A) "Trust His Plan" (tawakkul typography), B) "Your Rizq Will Find You"
// (road-at-sunrise illustration). Quran 65:3. 9:16, 15 s each, local HyperFrames render.
// Usage: node build.mjs [a|b|both] [--skip-render]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { prepMusic } from "../../lib/ffmpeg.mjs";
import { brandKit } from "../../lib/brands.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = brandKit({ brandKit: "rizco" });
const W = 1080, H = 1920, TOTAL = 15, END = 11.6;
const which = (process.argv[2] || "both").toLowerCase();
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
const fontCss = `
@font-face{font-family:"Display";font-weight:900;src:url(assets/pf-900.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:700;src:url(assets/inter-700.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"Amiri";font-weight:700;src:url(assets/amiri-700.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.grain{position:absolute;inset:0;background-image:${grain};mix-blend-mode:multiply;pointer-events:none;z-index:40}
.logo{position:absolute;top:84px;left:50%;height:58px;transform:translateX(-50%);z-index:30}
.endc{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:28px;padding:0 80px;z-index:35}
.endc img{height:170px;opacity:0} .endc .wm{font-weight:700;font-size:32px;letter-spacing:.5em;margin-right:-.5em;opacity:0} .endc .tg{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:84px;line-height:1.08;opacity:0}`;
const endCard = (bg, ink, acc) => `<div id="endc" class="clip endc" data-start="${END}" data-duration="${(TOTAL - END).toFixed(2)}" data-track-index="5" style="background:${bg};color:${ink}"><img src="assets/logo-light.png" alt="Riz.co"/><div class="wm" style="color:${acc}">${h(kit.wordmark)}</div><div class="tg">${h(kit.tagline).replace(". ", ".<br>")}</div></div>`;
const endJs = `tl.fromTo("#endc", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${END}); tl.fromTo("#endc img", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, ${END + 0.3}); tl.fromTo("#endc .wm", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, ${END + 0.9}); tl.fromTo("#endc .tg", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, ${END + 1.3});`;

// ======================= A: Trust His Plan =======================
function posterA() {
  const C = { bg: "#a9c2db", ink: "#1b3557", cream: "#f2ece0", soft: "#2e4b70" };
  const letters = (w, cls) => [...w].map((ch) => `<span class="${cls}">${ch === " " ? "&nbsp;" : h(ch)}</span>`).join("");
  const orn = (id) => `<div class="orn" id="${id}"><i class="ln l"></i><svg class="star" viewBox="0 0 40 40"><path d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0Z" fill="${C.ink}"/></svg><i class="ln r"></i></div>`;
  const css = `${fontCss}
body{background:${C.bg}}
.paper{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 40%,#b6cde3 0%,${C.bg} 60%,#97b1cc 100%)}
.stage{position:absolute;left:0;right:0;top:420px;height:900px}
.orn{position:absolute;left:110px;right:110px;height:40px;display:flex;align-items:center;gap:18px}
#o1{top:0} #o2{top:860px}
.ln{flex:1;height:5px;background:${C.ink};display:block} .ln.l{transform-origin:100% 50%} .ln.r{transform-origin:0 50%}
.star{width:44px;height:44px}
.word{position:absolute;left:-600px;width:2280px;display:flex;justify-content:center;font-family:Display,serif;font-weight:900;color:${C.ink};line-height:.86;white-space:nowrap}
.word .sc{display:inline-block;transform:scaleX(.62);transform-origin:50% 50%}
#w1{top:90px;font-size:440px} #w2{top:480px;font-size:400px} #w2 .sc{transform:scaleX(.5)}
.lt{display:inline-block;opacity:0}
.arwrap{position:absolute;left:0;right:0;top:180px;height:620px;overflow:hidden}
.arin{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.ar{font-family:Amiri,serif;font-weight:700;font-size:470px;line-height:1;color:${C.cream};text-shadow:6px 10px 0 rgba(27,53,87,.25);transform:rotate(-6deg)}
.sub{position:absolute;left:80px;right:80px;top:1390px;text-align:center;opacity:0}
.sub b{display:block;font-weight:700;font-size:30px;letter-spacing:.42em;margin-right:-.42em;color:${C.ink}}
.sub p{margin-top:16px;font-family:Serif,serif;font-style:italic;font-weight:600;font-size:56px;color:${C.soft};line-height:1.15}
.verse{position:absolute;left:80px;right:80px;top:1380px;text-align:center;opacity:0;color:${C.ink}}
.verse .va{font-family:Amiri,serif;font-weight:700;font-size:72px;direction:rtl;line-height:1.5}
.verse .vt{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:44px;line-height:1.2;margin-top:8px}
.verse .vr{margin-top:16px;font-weight:700;font-size:24px;letter-spacing:.3em;color:${C.soft}}`;
  const body = `<div id="scene" class="clip" data-start="0" data-duration="${END + 0.6}" data-track-index="0"><div class="paper"></div><img class="logo" src="assets/logo-dark.png" alt=""/>
  <div class="stage" id="stage">${orn("o1")}
    <div class="word" id="w1"><span class="sc">${letters("TRUST", "lt")}</span></div>
    <div class="word" id="w2"><span class="sc">${letters("HIS PLAN", "lt")}</span></div>
    <div class="arwrap" id="arw"><div class="arin" id="ari"><span class="ar">تَوَكَّل</span></div></div>
    ${orn("o2")}</div>
  <div class="sub" id="sub"><b>TAWAKKUL</b><p>Plan it. Strive for it.<br>Then leave the rest to Allah.</p></div>
  <div class="verse" id="verse"><div class="va">وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥ</div><div class="vt">“And whoever relies upon Allah, He is sufficient for him.”</div><div class="vr">AT-TALAQ 65:3</div></div>
  </div>${endCard(C.ink, C.cream, "#a9c2db")}<div class="grain"></div>`;
  const js = `
  tl.fromTo("#scene", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0);
  tl.fromTo("#o1 .ln", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out" }, 0.5); tl.fromTo("#o1 .star", { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2.5)" }, 0.4);
  tl.fromTo("#w1 .lt", { y: -120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.09, ease: "power3.out" }, 1.0);
  tl.fromTo("#w2 .lt", { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, ease: "power3.out" }, 1.6);
  tl.fromTo("#o2 .ln", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out" }, 2.3); tl.fromTo("#o2 .star", { scale: 0, rotation: 90 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2.5)" }, 2.2);
  tl.fromTo("#arw", { x: 1080 }, { x: 0, duration: 1.6, ease: "power2.inOut" }, 3.0); tl.fromTo("#ari", { x: -1080 }, { x: 0, duration: 1.6, ease: "power2.inOut" }, 3.0);
  tl.fromTo("#ari .ar", { scale: 1.08 }, { scale: 1, duration: 2.2, ease: "power2.out" }, 3.0);
  tl.to("#stage", { scale: 0.96, y: -40, duration: 6, ease: "sine.inOut" }, 4.6);
  tl.fromTo("#sub", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 5.2); tl.to("#sub", { opacity: 0, y: -20, duration: 0.5 }, 8.0);
  tl.fromTo("#verse", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" }, 8.4);
  ${endJs}`;
  return { css, body, js, sfx: [[0.4, "chime", 0.3], [1.0, "thud", 0.35], [1.6, "thud", 0.35], [3.0, "swoosh", 0.4], [8.4, "chime", 0.35], [END + 0.3, "chime", 0.3]] };
}

// ======================= B: Your Rizq Will Find You =======================
function posterB() {
  const C = { sky: "#f6ecd6", sand: "#e3cfa5", dune: "#d4b98a", road: "#8a7a63", ink: "#2b2418", soft: "#6b5a40", sun: "#f2c46b" };
  const palm = (x, s, flip) => `<g transform="translate(${x} 1280) scale(${flip ? -s : s} ${s})"><path d="M0 0 C 6 -120 10 -220 4 -320" stroke="${C.ink}" stroke-width="14" fill="none" stroke-linecap="round"/>${[-200, -150, -95, -40, 30, 85, 140, 195].map((a) => `<path d="M4 -320 q ${a * 0.45} ${-70} ${a} ${50 + Math.abs(a) * 0.55}" stroke="${C.ink}" stroke-width="${Math.abs(a) > 150 ? 7 : 10}" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  const dashes = Array.from({ length: 10 }, (_, i) => { const y = 1340 + i * 70, w = 4 + i * 2.2, hgt = 18 + i * 7; return `<rect x="${540 - w / 2}" y="${y}" width="${w}" height="${hgt}" fill="${C.sky}" opacity=".9"/>`; }).join("");
  const css = `${fontCss}
body{background:${C.sky}}
.scape{position:absolute;inset:0}
.q{position:absolute;left:60px;right:60px;top:250px;text-align:center;color:${C.ink}}
.q p{font-weight:700;font-size:60px;line-height:1.12;letter-spacing:-0.025em}
.q .w{display:inline-block;opacity:0}
.v{position:absolute;left:80px;right:80px;top:520px;text-align:center;color:${C.ink};opacity:0}
.v .va{font-family:Amiri,serif;font-weight:700;font-size:84px;direction:rtl;line-height:1.5}
.v .vt{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:48px;line-height:1.18;margin-top:6px;color:${C.soft}}
.v .vr{margin-top:14px;font-weight:700;font-size:24px;letter-spacing:.3em;color:${C.soft}}
.closing{position:absolute;left:80px;right:80px;top:850px;text-align:center;font-family:Serif,serif;font-style:italic;font-weight:600;font-size:56px;color:${C.ink};opacity:0}`;
  const svg = `<svg class="scape" viewBox="0 0 1080 1920" width="1080" height="1920" preserveAspectRatio="none">
  <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky}"/><stop offset=".7" stop-color="#f3e2bd"/><stop offset="1" stop-color="#ecd3a0"/></linearGradient></defs>
  <rect width="1080" height="1300" fill="url(#sk)"/>
  <g id="sun"><circle cx="540" cy="1250" r="120" fill="${C.sun}" opacity=".85"/></g>
  <path d="M0 1230 C 200 1180, 360 1210, 540 1225 S 880 1170, 1080 1215 L1080 1920 L0 1920Z" fill="${C.dune}"/>
  <g id="town" opacity=".55"><rect x="120" y="1150" width="70" height="80" fill="${C.soft}"/><rect x="200" y="1170" width="90" height="60" fill="${C.soft}"/><rect x="152" y="1060" width="16" height="100" fill="${C.soft}"/><circle cx="160" cy="1056" r="12" fill="${C.soft}"/><rect x="820" y="1165" width="110" height="65" fill="${C.soft}"/></g>
  <path d="M0 1290 C 300 1260, 780 1260, 1080 1290 L1080 1920 L0 1920Z" fill="${C.sand}"/>
  <path d="M520 1290 L560 1290 L900 1920 L180 1920Z" fill="${C.road}"/>
  <g id="dash">${dashes}</g>
  ${palm(120, 1.05, false)}${palm(970, 0.95, true)}${palm(250, 0.6, false)}
  </svg>`;
  const qw = (s) => s.split(" ").map((w) => `<span class="w">${h(w)}</span>`).join(" ");
  const body = `<div id="scene" class="clip" data-start="0" data-duration="${END + 0.6}" data-track-index="0">${svg}<img class="logo" src="assets/logo-dark.png" alt=""/>
  <div class="q"><p id="q1">${qw("Your rizq is on its way to you,")}</p><p id="q2">${qw("even when your hands feel tied.")}</p></div>
  <div class="v" id="v"><div class="va">وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ</div><div class="vt">“And He will provide for him from where he does not expect.”</div><div class="vr">QUR’AN 65:3</div></div>
  <div class="closing" id="cl">What is written for you will find you.</div>
  </div>${endCard("#2b2418", "#f6ecd6", "#f2c46b")}<div class="grain"></div>`;
  const js = `
  tl.fromTo("#scene", { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0);
  tl.fromTo("#sun", { y: 140 }, { y: -60, duration: ${END}, ease: "sine.out" }, 0);
  tl.fromTo("#dash", { y: 0 }, { y: 70, duration: 0.9, repeat: ${Math.floor(END / 0.9)}, ease: "none" }, 0);
  tl.fromTo("#town", { y: 30, opacity: 0 }, { y: 0, opacity: 0.55, duration: 1.4, ease: "power2.out" }, 0.4);
  tl.fromTo("#q1 .w", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: "power3.out" }, 0.8);
  tl.fromTo("#q2 .w", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: "power3.out" }, 2.2);
  tl.fromTo("#v", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 4.4);
  tl.fromTo("#cl", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" }, 7.8);
  ${endJs}`;
  return { css, body, js, sfx: [[0.8, "chime", 0.25], [4.4, "chime", 0.35], [7.8, "swoosh", 0.3], [END + 0.3, "chime", 0.3]] };
}

async function build(id, P) {
  const bd = path.join(here, `build-${id}`), A = path.join(bd, "assets");
  fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
  const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${P.css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${P.body}
<audio id="music" src="assets/music.mp3" data-start="0" data-duration="${TOTAL}" data-media-start="0" data-volume="0.45" data-fade-in="0.8" data-fade-out="2"></audio>
${P.sfx.map(([t, s, v], i) => `<audio id="fx${i}" src="assets/${s}.wav" data-start="${t}" data-duration="1.2" data-volume="${v}"></audio>`).join("\n")}
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${P.js}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;
  fs.writeFileSync(path.join(bd, "index.html"), html);
  const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
  cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
  cp("node_modules/@fontsource/playfair-display/files/playfair-display-latin-900-normal.woff2", "pf-900.woff2");
  cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
  cp("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2");
  cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
  cp("node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2", "amiri-700.woff2");
  cp(kit.logo.darkInk, "logo-dark.png"); cp(kit.logo.lightInk, "logo-light.png");
  for (const s of ["chime", "thud", "swoosh"]) cp(path.join(here, `sfx/${s}.wav`), `${s}.wav`);
  await prepMusic(path.join(here, "music/soft.wav"), path.join(A, "music.mp3"));
  fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
  fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: `rizco-${id}`, name: id }, null, 2));
  await hyperframes(["lint"], { cwd: bd });
  if (process.argv.includes("--skip-render")) return;
  const raw = path.join(here, `raw-${id}.mp4`), out = path.join(here, "out"), mp4 = path.join(out, `rizco-${id}.mp4`);
  fs.mkdirSync(out, { recursive: true });
  await render(bd, raw, { quality: "looks", fps: 30 });
  await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", mp4]);
  log("RENDER COMPLETE " + path.relative(ROOT, mp4));
}

// assets: soft music + SFX generated locally
if (!fs.existsSync(path.join(here, "music/soft.wav"))) { fs.mkdirSync(path.join(here, "music"), { recursive: true }); await run("python3", [path.join(ROOT, "tools/lovesong.py"), "--soft", "--bpm", "80", "--bars", "6", "--seed", "31", path.join(here, "music/soft.wav")]); }
if (!fs.existsSync(path.join(here, "sfx/chime.wav"))) { fs.mkdirSync(path.join(here, "sfx"), { recursive: true }); await run("python3", ["-I", "-c", `
import sys, wave, numpy as np
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(2)
t_of=lambda d: np.arange(int(d*SR))/SR
def write(n,x):
    x=np.clip(x/(np.max(np.abs(x))+1e-9)*0.85,-1,1); x=np.stack([x,x],1)
    w=wave.open(f"{out}/{n}.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()
t=t_of(1.4); write("chime", sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*a for f,d,a in ((1174.7,2.8,1),(1760,4,.45),(2349,5.5,.2))))
t=t_of(0.4); f=60+50*np.exp(-t*25); write("thud", np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*10))
t=t_of(1.2); n=np.convolve(rng.standard_normal(len(t)),np.ones(30)/30,"same"); write("swoosh", n*np.sin(np.pi*t/1.2)**2)
`, path.join(here, "sfx")]); }
if (which === "a" || which === "both") await build("trust-his-plan", posterA());
if (which === "b" || which === "both") await build("rizq-will-find-you", posterB());

// Personal video (no Riz.co branding): "Jollibee Main Office Team Building", game-level edit.
// Every cut sits on a 128 BPM beat grid (the tempo of "Beauty and a Beat") so the song can be added
// in Instagram/TikTok. Media in src/ (git-ignored, personal). Renders locally with HyperFrames.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, BPM = 128, B = 60 / BPM, BEATS = 96, TOTAL = BEATS * B; // 45.0 s
const t = (b) => +(b * B).toFixed(3);
const C = { red: "#e31837", deep: "#9e0b22", yel: "#ffc72c", ink: "#14060a", cyan: "#3ef0ff", pur: "#7b3cff", white: "#fff8ee" };
const js = []; const T = (x) => js.push(x);
const fx = []; const sfx = (b, s, v = 0.5, d = 0.6) => fx.push([t(b), s, v, d]);
let el = ""; let n = 0;
const clip = (b0, beats, inner, cls = "", track = 0, id = `e${n++}`) => { el += `<div id="${id}" class="clip ${cls}" data-start="${t(b0)}" data-duration="${t(beats)}" data-track-index="${track}">${inner}</div>\n`; return id; };

// ---------- shots (track 0): [beat, beats, kind, src]
const shots = [
  [8, 2, "fit", "p26"], [10, 2, "fit", "p28"], [12, 2, "fit", "p17"], [14, 2, "fit", "p09"],
  [16, 4, "fit", "p06"], [20, 4, "fit", "p23"],
  [24, 4, "cover", "p16"],
  [28, 4, "vid", "walkin"], [32, 2, "cover", "p00"], [34, 2, "fit", "p15"],
  [36, 4, "vid", "ledfloor"], [40, 2, "cover", "p24"], [42, 2, "cover", "p11"],
  [44, 2, "cover", "p21"], [46, 4, "vid", "ropeswide"], [50, 1, "cover", "p03"], [51, 1, "cover", "p02"], [52, 1, "cover", "p01"],
  [53, 3, "vid", "climber"], [56, 2, "cover", "p19"], [58, 2, "cover", "p25"],
  [60, 2, "cover", "p10"], [62, 2, "cover", "p13"], [64, 2, "cover", "p05"], [66, 2, "vid", "bike"],
  [68, 4, "cover", "p20"],
  [72, 2, "fit", "p12"], [74, 2, "fit", "p07"], [76, 8, "vid", "cheer"],
];
shots.forEach(([b0, beats, kind, src], i) => {
  const id = `s${i}`;
  if (kind === "vid") el += `<video id="${id}" class="clip shot" src="assets/${src}.mp4" muted playsinline data-start="${t(b0)}" data-duration="${t(beats)}" data-media-start="0" data-track-index="0"></video>\n`;
  else if (kind === "cover") clip(b0, beats, `<img class="cov" src="assets/${src}.jpg" alt=""/>`, "shot", 0, id);
  else clip(b0, beats, `<img class="bg" src="assets/${src}.jpg" alt=""/><img class="fg" src="assets/${src}.jpg" alt=""/>`, "shot", 0, id);
  const sel = kind === "fit" ? `#${id} .fg` : kind === "cover" ? `#${id} .cov` : `#${id}`;
  const rot = i % 2 ? 1.6 : -1.6;
  T(`tl.fromTo("${sel}", { scale: 1.2, rotation: ${rot} }, { scale: 1, rotation: 0, duration: 0.32, ease: "power4.out" }, ${t(b0)});`);
  if (beats >= 2 && kind !== "vid") T(`tl.to("${sel}", { scale: 1.07, duration: ${t(beats) - 0.32}, ease: "none" }, ${t(b0) + 0.32});`);
});

// ---------- overlays (track 2)
const txt = (b0, beats, html, cls, anim = "slam") => {
  const id = clip(b0, beats, `<div class="tx ${cls}"><span class="in">${html}</span></div>`, "ov", 2);
  if (anim === "slam") T(`tl.fromTo("#${id} .tx", { scale: 2.4, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.2, ease: "power4.in" }, ${t(b0)});`);
  if (anim === "pop") T(`tl.fromTo("#${id} .tx", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(3)" }, ${t(b0)});`);
  if (anim === "up") T(`tl.fromTo("#${id} .tx", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, ${t(b0)});`);
  return id;
};
const banner = (b0, beats, label, sub = "") => { const id = txt(b0, beats, `<span class="lv">${h(label)}</span>${sub ? `<span class="lvs">${h(sub)}</span>` : ""}`, "banner", "pop"); T(`tl.fromTo("#${id} .tx", { x: -900 }, { x: 0, duration: 0.28, ease: "power3.out" }, ${t(b0)});`); return id; };

// S0 hook (0–8): no photos, red arena
clip(0, 8, `<div class="grid"></div><div class="scan"></div>`, "hookbg", 0);
T(`tl.fromTo(".hookbg .grid", { backgroundPosition: "0px 0px" }, { backgroundPosition: "0px 240px", duration: ${t(8)}, ease: "none" }, 0);`);
txt(0, 8, "POV:", "pov", "slam"); sfx(0, "blip");
txt(1, 7, "the office said", "h1", "up"); sfx(1, "blip");
txt(2, 6, "“team building”", "h2", "slam"); sfx(2, "hit", 0.5);
txt(4, 4, "so we turned it into a", "h3", "up"); sfx(4, "blip");
txt(5, 3, "VIDEO GAME", "h4", "slam"); sfx(5, "hit", 0.6);
const ps = txt(6, 2, "▶ PRESS START", "press", "pop"); sfx(6, "select", 0.6);
T(`tl.to("#${ps} .tx", { opacity: 0.2, duration: 0.12, repeat: 5, yoyo: true, ease: "none" }, ${t(6.3)});`);

// S1 player select
banner(8, 8, "PLAYER SELECT", "squad: main office"); sfx(8, "levelup", 0.45);
txt(9, 3, "choose your fighter", "sticker yel tilt-l", "pop"); sfx(9, "select");
txt(12, 4, "ALL PLAYERS READY!", "sticker red tilt-r", "pop"); sfx(12, "coin");
// S2 fuel up
banner(16, 8, "LV.1 FUEL UP", "mee goreng = power-up"); sfx(16, "levelup", 0.45);
txt(17, 3, "+100 HP", "hp", "pop"); sfx(17, "coin");
txt(21, 3, "+200 HP", "hp", "pop"); sfx(21, "coin");
txt(22, 2, "(and a little more)", "small", "up");
// S3 tutorial
banner(24, 4, "TUTORIAL", "safety first, bestie"); sfx(24, "select");
txt(25.5, 2.5, "nobody skipped it fr", "sticker yel tilt-r", "pop");
// S4 wonderland
banner(28, 8, "LV.2 WONDERLAND", "area unlocked"); sfx(28, "levelup", 0.45);
txt(29, 3, "entering the arena…", "sticker cyan tilt-l", "pop"); sfx(29, "whoosh", 0.4);
txt(32, 4, "it's giving space camp", "sticker yel tilt-r", "pop"); sfx(32, "blip");
// S5 mini game
banner(36, 8, "MINI GAME", "light-up floor"); sfx(36, "select");
txt(37, 3, "step on the right tile. or else.", "sticker cyan tilt-r", "pop");
txt(40, 4, "brain: 0%  vibes: 100%", "sticker yel tilt-l", "pop"); sfx(40, "blip");
// S6 boss level
const warn = clip(44, 2, `<div class="warnbg"></div><div class="tx warn"><span>⚠ WARNING ⚠</span><b>BOSS LEVEL</b></div>`, "ov", 2);
T(`tl.fromTo("#${warn} .warnbg", { opacity: 0.85 }, { opacity: 0.25, duration: 0.12, repeat: 7, yoyo: true, ease: "none" }, ${t(44)}); tl.fromTo("#${warn} .tx", { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: "power4.in" }, ${t(44)});`);
sfx(44, "warn", 0.45, 1.0);
banner(46, 14, "BOSS: ROPES COURSE", "hp: nervous"); sfx(46, "hit", 0.6);
txt(47, 3, "don't look down", "sticker red tilt-l", "pop");
[50, 51, 52].forEach((b) => sfx(b, "blip", 0.45));
txt(50, 3, "step. by. step.", "sticker yel tilt-r", "slam");
txt(53, 3, "slay mode: ON", "sticker cyan tilt-l", "pop"); sfx(53, "coin");
txt(56, 2, "no thoughts, just vibes", "sticker yel tilt-r", "pop"); sfx(56, "blip");
txt(58, 2, "hugging the pole for emotional support", "sticker red tilt-l small2", "pop"); sfx(58, "blip");
// S7 side quest
banner(60, 8, "SIDE QUEST", "360° bike"); sfx(60, "levelup", 0.45);
txt(61, 3, "who said yes to this??", "sticker yel tilt-l", "pop"); sfx(61, "blip");
txt(64, 4, "main character energy", "sticker cyan tilt-r", "pop"); sfx(64, "coin");
// S8 high score
const hs = txt(68, 4, `<span>NEW HIGH SCORE!</span><b id="score">0</b>`, "score", "slam"); sfx(68, "score", 0.5, 0.6); sfx(70.5, "coin");
T(`const sc = { v: 0 }; tl.to(sc, { v: 1150, duration: ${t(2.5)}, ease: "power2.out", onUpdate: () => { document.getElementById("score").textContent = Math.round(sc.v); } }, ${t(68.3)});`);
txt(70.5, 1.5, "RANK: S", "sticker yel tilt-r", "slam");
// S9 squad complete
banner(72, 12, "SQUAD COMPLETE", "26/26 players"); sfx(72, "win", 0.5, 1.4);
txt(76, 8, "core memory unlocked", "sticker yel tilt-l", "pop"); sfx(76, "coin");
const conf = clip(76, 8, Array.from({ length: 60 }, (_, i) => `<i class="cf" style="left:${(i * 37) % 100}%;background:${[C.yel, C.red, C.cyan, C.white, C.pur][i % 5]};width:${14 + (i % 4) * 6}px;height:${22 + (i % 3) * 10}px"></i>`).join(""), "ov", 3);
T(`tl.fromTo("#${conf} .cf", { y: (i) => -200 - (i * 53) % 700, rotation: 0 }, { y: (i) => 2100 + (i * 29) % 300, rotation: (i) => (i % 2 ? 1 : -1) * (360 + (i * 47) % 540), duration: ${t(8)}, ease: "none" }, ${t(76)});`);

// S10 GG end card (84–96)
const tiles = ["p26", "p28", "p06", "p23", "p16", "p00", "p15", "p24", "p11", "p21", "p03", "p19", "p25", "p18", "p10", "p05", "p20", "p12", "p07", "p27", "p14", "p22", "p13", "p17"];
clip(84, 12, `<div class="mosaic">${tiles.map((p) => `<img src="assets/${p}.jpg" alt=""/>`).join("")}</div><div class="shade"></div>`, "endbg", 0);
T(`tl.fromTo(".mosaic img", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, stagger: 0.035, ease: "back.out(2)" }, ${t(84)});`);
T(`tl.fromTo(".endbg .shade", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${t(86)});`);
[84, 85].forEach((b) => sfx(b, "blip", 0.4));
txt(86, 10, "GG", "gg", "slam"); sfx(86, "hit", 0.7);
txt(87, 9, "JOLLIBEE MAIN OFFICE", "endt1", "up"); sfx(87, "select");
txt(88, 8, "TEAM BUILDING", "endt2", "up");
txt(89.5, 6.5, "LEVEL UP THE JOY", "pill", "pop"); sfx(89.5, "levelup", 0.5);
const tfp = txt(92, 4, "THANKS FOR PLAYING ♥", "press end", "pop"); sfx(92, "coin");
T(`tl.to("#${tfp} .tx", { opacity: 0.25, duration: 0.2, repeat: 7, yoyo: true, ease: "none" }, ${t(92.5)});`);

// ---------- HUD (track 4): level name + XP bar, 0–84
const lv = [[0, "LOBBY"], [8, "LV.0 SELECT"], [16, "LV.1 FUEL UP"], [24, "TUTORIAL"], [28, "LV.2 ARENA"], [36, "MINI GAME"], [44, "BOSS LEVEL"], [60, "SIDE QUEST"], [68, "HIGH SCORE"], [72, "CLEARED"]];
let hud = `<div class="hud"><div class="hl">`;
lv.forEach(([b], i) => { hud += `<span class="hn" id="hn${i}">${h(lv[i][1])}</span>`; });
hud += `</div><div class="xp"><i id="xpf"></i></div></div>`;
clip(0, 84, hud, "hudc", 4);
lv.forEach(([b], i) => { T(`tl.set("#hn${i}", { opacity: 1 }, ${t(b)});`); if (lv[i + 1]) T(`tl.set("#hn${i}", { opacity: 0 }, ${t(lv[i + 1][0])});`); });
T(`tl.fromTo("#xpf", { scaleX: 0 }, { scaleX: 1, duration: ${t(84)}, ease: "none" }, 0);`);

// white flash at each new level
[8, 16, 24, 28, 36, 44, 60, 68, 72, 84].forEach((b, i) => { clip(b - 0.15, 0.5, "", "flash", 3, `fl${i}`); T(`tl.fromTo("#fl${i}", { opacity: 0.9 }, { opacity: 0, duration: ${t(0.5)}, ease: "power2.out" }, ${t(b - 0.15)});`); sfx(b - 0.25, "whoosh", 0.3, 0.5); });

const css = `
@font-face{font-family:"Inter";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:900;src:url(assets/inter-900.woff2) format("woff2")}
@font-face{font-family:"Pixel";src:url(assets/pixel.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;font-family:Inter,sans-serif;color:${C.white}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.shot{overflow:hidden;background:#000}
video.shot{width:100%;height:100%;object-fit:cover}
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bg{position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(36px) brightness(.55) saturate(1.3)}
.fg{position:absolute;left:0;top:50%;width:100%;height:auto;transform:translateY(-50%);box-shadow:0 30px 80px rgba(0,0,0,.6)}
.fg{top:0;bottom:0;left:-8%;width:116%;margin:auto;transform:none;border-radius:6px}
.hookbg{background:radial-gradient(120% 80% at 50% 40%, ${C.red} 0%, ${C.deep} 60%, #3a0410 100%);overflow:hidden}
.grid{position:absolute;inset:-300px 0 0 0;background-image:linear-gradient(rgba(255,199,44,.18) 2px,transparent 2px),linear-gradient(90deg,rgba(255,199,44,.18) 2px,transparent 2px);background-size:120px 120px;transform:perspective(600px) rotateX(55deg) translateY(380px);transform-origin:50% 100%}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 3px,transparent 3px 6px)}
.ov{pointer-events:none}
.tx{position:absolute;left:60px;right:60px;text-align:center;opacity:0}
.pov{top:330px;font-family:Pixel,monospace;font-size:72px;color:${C.yel};text-shadow:6px 6px 0 #000}
.h1{top:520px;font-weight:900;font-size:96px;letter-spacing:-0.04em;text-shadow:0 8px 0 rgba(0,0,0,.35)}
.h2{top:660px;font-weight:900;font-size:128px;letter-spacing:-0.05em;color:${C.yel};text-shadow:0 10px 0 ${C.ink}}
.h3{top:960px;font-weight:800;font-size:62px;letter-spacing:-0.02em}
.h4{top:1060px;font-family:Pixel,monospace;font-size:96px;line-height:1.3;color:${C.white};text-shadow:8px 8px 0 ${C.ink},-4px -4px 0 ${C.cyan}}
.press{top:1420px;font-family:Pixel,monospace;font-size:44px;color:${C.yel};text-shadow:4px 4px 0 #000}
.press.end{top:1500px}
.banner{left:0;right:auto;top:250px;text-align:left}
.tx.banner .in{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.banner .lv{font-family:Pixel,monospace;font-size:40px;line-height:1.35;background:${C.yel};color:${C.ink};padding:18px 34px 14px 60px;box-shadow:8px 8px 0 ${C.ink}}
.banner .lvs{font-weight:800;font-size:34px;background:${C.ink};color:${C.yel};padding:8px 26px 10px 60px}
.tx .in{display:contents}
.sticker{top:1300px}
.sticker .in{display:inline-block;font-weight:900;font-size:64px;letter-spacing:-0.03em;line-height:1.05;padding:20px 34px;border:6px solid ${C.ink};box-shadow:10px 10px 0 ${C.ink};border-radius:18px;max-width:900px}
.yel .in{background:${C.yel};color:${C.ink}} .red .in{background:${C.red};color:#fff} .cyan .in{background:${C.cyan};color:${C.ink}}
.tilt-l .in{rotate:-4deg} .tilt-r .in{rotate:4deg}
.small2 .in{font-size:52px}
.hp{top:780px;font-family:Pixel,monospace;font-size:88px;color:#4dff7a;text-shadow:6px 6px 0 #000}
.small{top:1460px;font-weight:800;font-size:44px;text-shadow:0 4px 12px #000}
.warnbg{position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(227,24,55,.85) 0 70px,rgba(20,6,10,.85) 70px 140px)}
.warn{top:760px;display:flex;flex-direction:column;align-items:center;gap:24px;opacity:1}
.warn span{font-family:Pixel,monospace;font-size:52px;color:${C.yel};background:${C.ink};padding:16px 26px}
.warn b{font-weight:900;font-size:150px;letter-spacing:-0.05em;color:#fff;text-shadow:0 10px 0 ${C.ink}}
.score{top:520px}
.tx.score .in{display:flex;flex-direction:column;align-items:center;gap:22px}
.score span{font-family:Pixel,monospace;font-size:48px;color:${C.yel};background:${C.ink};padding:16px 26px;box-shadow:8px 8px 0 ${C.red}}
.score b{font-family:Pixel,monospace;font-size:170px;color:#fff;text-shadow:10px 10px 0 ${C.red}}
.cf{position:absolute;top:0;border-radius:3px}
.endbg{background:${C.deep}}
.mosaic{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(6,1fr);gap:6px;padding:6px}
.mosaic img{width:100%;height:100%;object-fit:cover;border-radius:10px}
.shade{position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 50%, rgba(158,11,34,.8) 0%, rgba(20,6,10,.82) 100%)}
.gg{top:430px;font-family:Pixel,monospace;font-size:260px;line-height:1.2;color:${C.yel};text-shadow:14px 14px 0 ${C.ink},-6px -6px 0 ${C.cyan}}
.endt1{top:820px;font-weight:900;font-size:84px;letter-spacing:-0.035em;line-height:1}
.endt2{top:920px;font-weight:900;font-size:128px;letter-spacing:-0.05em;line-height:1;color:${C.yel};text-shadow:0 10px 0 ${C.ink}}
.pill{top:1140px}
.pill .in{display:inline-block;white-space:nowrap;font-weight:900;font-size:56px;color:${C.red};background:#fff;padding:18px 40px;border-radius:99px;box-shadow:0 10px 0 ${C.ink}}
.hud{position:absolute;left:44px;right:44px;top:120px;display:flex;align-items:center;gap:22px}
.hl{position:relative;width:420px;height:48px}
.hn{position:absolute;left:0;top:0;font-family:Pixel,monospace;font-size:26px;line-height:48px;color:#fff;background:rgba(20,6,10,.75);padding:0 18px;border:3px solid ${C.yel};opacity:0;white-space:nowrap}
.xp{flex:1;height:26px;border:4px solid #fff;background:rgba(20,6,10,.6);box-shadow:4px 4px 0 rgba(0,0,0,.5)}
.xp i{display:block;height:100%;background:linear-gradient(90deg,${C.yel},#4dff7a);transform-origin:0 50%}
.flash{background:#fff;opacity:0;pointer-events:none}`;

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${t(BEATS)}" data-width="${W}" data-height="${H}">
${el}
${fx.map(([s, f, v, d], i) => `<audio id="fx${i}" src="assets/${f}.wav" data-start="${s}" data-duration="${d}" data-volume="${v}"></audio>`).join("\n")}
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

const bd = path.join(here, "build"), A = path.join(bd, "assets");
fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2", "inter-900.woff2");
cp(path.join(here, "src/pixel.woff2"), "pixel.woff2");
for (const f of fs.readdirSync(path.join(here, "src/photos"))) cp(path.join(here, "src/photos", f), f);
for (const f of fs.readdirSync(path.join(here, "src/clips"))) cp(path.join(here, "src/clips", f), f);
for (const f of fs.readdirSync(path.join(here, "src/sfx"))) cp(path.join(here, "src/sfx", f), f);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "jollibee-teambuilding", name: "Jollibee Main Office Team Building" }, null, 2));
log(`total ${TOTAL}s @ ${BPM} BPM, ${shots.length} shots, ${fx.length} sfx`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
// A) for adding "Beauty and a Beat" in the app: SFX only.  B) ready to post: original 128 BPM beat + SFX.
const enc = ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart"];
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-18:TP=-2:LRA=11", ...enc, path.join(out, "jollibee-teambuilding-for-song.mp4")]);
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-i", path.join(here, "src/beat/beat.wav"), "-filter_complex",
  `[1:a]atrim=0:${TOTAL},afade=t=out:st=${TOTAL - 2}:d=2,volume=0.75[m];[0:a]volume=0.9[s];[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]`, "-map", "0:v", "-map", "[a]", ...enc, path.join(out, "jollibee-teambuilding.mp4")]);
log("RENDER COMPLETE");

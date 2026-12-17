// Personal video (no branding): "2026", a year in frames. Silent master: every cut and line lands on a
// beat grid so "Semua Tentang Kita" (NOAH) can be added in the app. Change BPM / OFFSET to re-time everything.
// Photos in src/photos (git-ignored, personal). Renders locally with HyperFrames.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BPM = +(process.env.BPM || 76), OFFSET = +(process.env.OFFSET || 0); // OFFSET: seconds of lead-in before beat 1
const W = 1080, H = 1920, B = 60 / BPM;
const t = (b) => +(OFFSET + b * B).toFixed(3);
const C = { bg: "#0b0b0d", ink: "#f6efe2", gold: "#e8c27a", mut: "#b9b2a6" };
const js = []; const T = (x) => js.push(x);
let el = "";

// ---------- shots: [beat, beats per photo, photos]; soft cross-dissolves on alternating tracks
const groups = [
  [12, 4, ["g01", "g05", "g19", "g55"]],
  [28, 4, ["g09", "g45", "g27"]],
  [40, 4, ["g13", "g31", "g23", "g44"]],
  [56, 4, ["g17", "g16", "g53", "g33"]],
  [72, 6, ["g07", "g52", "g46"]],
  [90, 4, ["g42", "g18", "g35"]],
  [102, 4, ["g21", "g37", "g39", "g29"]],
  [118, 12, ["g12"]],
  [130, 2, ["g26", "g28", "g24", "g30", "g34", "g40", "g22", "g15"]],
  [146, 14, ["g49"]],
];
const BEATS = 160, TOTAL = t(BEATS), X = 0.7; // X: dissolve length (s)
const sizes = {};
for (const f of fs.readdirSync(path.join(here, "src/photos"))) { const id = f.replace(".jpg", ""); sizes[id] = execFileSync("python3", ["-c", `from PIL import Image;im=Image.open('${path.join(here, "src/photos", f)}');print(im.size[0],im.size[1])`]).toString().trim().split(" ").map(Number); }
let n = 0; const shotStarts = [];
groups.forEach(([b0, len, ps]) => ps.forEach((p, k) => {
  const b = b0 + k * len, id = `s${n}`, [w, hh] = sizes[p], portrait = w / hh < 0.9, track = n % 2;
  const dim = b0 === 118 || b0 === 146 ? " dim" : "";
  const start = Math.max(0, t(b) - X / 2), dur = len * B + X;
  const inner = portrait ? `<img class="cov" src="assets/${p}.jpg" alt=""/>` : `<img class="bg" src="assets/${p}.jpg" alt=""/><img class="fg" src="assets/${p}.jpg" alt=""/>`;
  el += `<div id="${id}" class="clip shot${dim}" data-start="${start.toFixed(3)}" data-duration="${dur.toFixed(3)}" data-track-index="${track}">${inner}<div class="vig"></div></div>\n`;
  const sel = portrait ? `#${id} .cov` : `#${id} .fg`, dir = n % 2 ? 1 : -1;
  T(`tl.fromTo("${sel}", { scale: 1.12, x: ${dir * 20} }, { scale: 1.02, x: ${-dir * 20}, duration: ${dur.toFixed(3)}, ease: "sine.inOut" }, ${start.toFixed(3)});`);
  T(`tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${X}, ease: "sine.inOut" }, ${start.toFixed(3)});`);
  shotStarts.push(b); n++;
}));
// film frame counter (track 3)
let fc = `<div class="fcount">`; shotStarts.forEach((b, i) => { fc += `<span id="fc${i}">FRAME ${String(i + 1).padStart(2, "0")} / ${String(shotStarts.length).padStart(2, "0")}</span>`; }); fc += `<i class="dot"></i></div>`;
el += `<div id="fcc" class="clip" data-start="${t(12)}" data-duration="${(t(146) - t(12)).toFixed(3)}" data-track-index="3">${fc}</div>\n`;
shotStarts.forEach((b, i) => { if (b >= 146) return; T(`tl.set("#fc${i}", { opacity: 1 }, ${t(b)});`); if (i + 1 < shotStarts.length) T(`tl.set("#fc${i}", { opacity: 0 }, ${t(shotStarts[i + 1])});`); });
T(`tl.to("#fcc .dot", { opacity: 0.2, duration: 0.6, repeat: ${Math.floor((t(146) - t(12)) / 1.2)}, yoyo: true, ease: "none" }, ${t(12)});`);
// light leaks at chapter changes (track 4)
[12, 28, 40, 56, 72, 90, 102, 118, 130, 146].forEach((b, i) => { el += `<div id="lk${i}" class="clip leak" data-start="${(t(b) - 0.6).toFixed(3)}" data-duration="2.2" data-track-index="4"></div>\n`; T(`tl.fromTo("#lk${i}", { opacity: 0, x: -200 }, { opacity: 0.55, x: 0, duration: 0.8, ease: "sine.out" }, ${(t(b) - 0.6).toFixed(3)}); tl.to("#lk${i}", { opacity: 0, x: 200, duration: 1.2, ease: "sine.in" }, ${(t(b) + 0.2).toFixed(3)});`); });

// ---------- lines (track 2): [beat, beats, text]  *word* = gold serif italic
const rich = (s) => s.split(" ").map((w) => { const m = w.match(/^\*(.+?)\*([.,!?…:—]*)$/); return `<span class="m"><span class="wi${m ? " e" : ""}">${h(m ? m[1] + m[2] : w)}</span></span>`; }).join(" ");
const lines = [
  [12, 8, "This year, I *lived.*"],
  [20, 8, "Small days. Ordinary days. Days I didn't know I'd *miss.*"],
  [28, 6, "I *graduated.*"],
  [34, 6, "Years of trying, in one walk across a *stage.*"],
  [40, 16, "I experienced so much of what *life* has to offer,"],
  [56, 8, "from *justice…*"],
  [64, 8, "…to what *isn't* fair."],
  [72, 9, "But Allah didn't create this world for us to *stay.*"],
  [81, 9, "He made it a *test,* so we'd be worthy of His gift: *Jannah.*"],
  [90, 6, "I'm only a *simple* man."],
  [96, 6, "Not the smartest. Not someone people look up to."],
  [102, 8, "But I can *help* people."],
  [110, 8, "Not to look good to people, but *for* *Allah.*"],
  [130, 16, "For every person in these frames, *thank* *you.*"],
];
lines.forEach(([b, len, txt], i) => {
  const id = `l${i}`;
  el += `<div id="${id}" class="clip line" data-start="${t(b)}" data-duration="${+(len * B).toFixed(3)}" data-track-index="2"><p>${rich(txt)}</p></div>\n`;
  T(`tl.fromTo("#${id} .wi", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.16, ease: "power2.out" }, ${+(t(b) + 0.4).toFixed(3)});`);
  T(`tl.to("#${id} p", { opacity: 0, y: -12, duration: 0.6, ease: "sine.in" }, ${+(t(b + len) - 0.65).toFixed(3)});`);
});

// title 0–12: 2025 -> 2026, then "Let me take you back."
el += `<div id="title" class="clip titlec" data-start="0" data-duration="${t(12)}" data-track-index="2"><div class="yr"><span>202</span><span class="d"><i id="d5">5</i><i id="d6">6</i></span></div><div class="ts">Let me take you back.</div></div>\n`;
T(`tl.fromTo("#title .yr", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 2.2, ease: "power2.out" }, 0.2);`);
T(`tl.fromTo("#d6", { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, ${t(4)}); tl.fromTo("#d5", { y: 0, opacity: 1 }, { y: -90, opacity: 0, duration: 0.7, ease: "power3.in" }, ${t(4)});`);
T(`tl.fromTo("#title .ts", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, ${t(7)}); tl.to("#title", { opacity: 0, duration: 0.9 }, ${(t(12) - 0.9).toFixed(3)});`);

// multiply 118–130: 1 → 7 → 700 (Al-Baqarah 2:261)
el += `<div id="mult" class="clip ov" data-start="${t(118)}" data-duration="${+(12 * B).toFixed(3)}" data-track-index="2"><div class="mt">Because what is done for Him,</div><div class="mn"><b id="mx">1</b></div><div class="mt e2">He <em>multiplies.</em></div><div class="ref">“…like a seed that grows seven ears, in every ear a hundred grains. And Allah multiplies for whom He wills.”<span>AL-BAQARAH 2:261</span></div></div>\n`;
T(`tl.fromTo("#mult .mt:first-child", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9 }, ${t(118.3)});`);
T(`tl.fromTo("#mult .mn", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" }, ${t(120)});`);
T(`tl.call(() => { document.getElementById("mx").textContent = "1"; }, null, ${t(120)}); tl.call(() => { document.getElementById("mx").textContent = "7"; }, null, ${t(122)}); tl.call(() => { document.getElementById("mx").textContent = "700"; }, null, ${t(124)});`);
[122, 124].forEach((b) => T(`tl.fromTo("#mult .mn", { scale: 1.2, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.8, ease: "power2.out", immediateRender: false }, ${t(b)});`));
T(`tl.fromTo("#mult .e2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9 }, ${t(125)}); tl.fromTo("#mult .ref", { opacity: 0 }, { opacity: 1, duration: 1.2 }, ${t(126)}); tl.to("#mult", { opacity: 0, duration: 0.7 }, ${(t(130) - 0.7).toFixed(3)});`);

// end 146–160
el += `<div id="end" class="clip ov" data-start="${t(146)}" data-duration="${+(14 * B).toFixed(3)}" data-track-index="2"><div class="ey">2026</div><div class="e1"><em>Alhamdulillah.</em></div><div class="e2b">For every lesson, every person, every test.</div><div class="e3">Bismillah, 2027.</div></div>\n`;
T(`tl.fromTo("#end .ey", { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, ${t(146.3)});`);
T(`tl.fromTo("#end .e1", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, ${t(149)}); tl.fromTo("#end .e2b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, ${t(151.5)}); tl.fromTo("#end .e3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, ${t(154.5)});`);
el += `<div id="fadeout" class="clip" data-start="${(TOTAL - 1.8).toFixed(3)}" data-duration="1.8" data-track-index="5" style="background:#000"></div>\n`;
T(`tl.fromTo("#fadeout", { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "none" }, ${(TOTAL - 1.8).toFixed(3)});`);

const css = `
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"SerifR";font-weight:600;src:url(assets/serif-600.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.bg};font-family:Inter,sans-serif;color:${C.ink}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.shot{overflow:hidden;background:#000}
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:sepia(.14) saturate(.92) contrast(1.04)}
.bg{position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(40px) brightness(.45) saturate(1.1)}
.fg{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;width:100%;height:auto;box-shadow:0 30px 80px rgba(0,0,0,.55);filter:sepia(.14) saturate(.92) contrast(1.04)}
.leak{pointer-events:none;background:radial-gradient(60% 40% at 15% 30%,rgba(255,170,90,.9),rgba(255,120,60,0) 70%),radial-gradient(50% 35% at 90% 70%,rgba(255,200,140,.6),rgba(255,200,140,0) 70%);mix-blend-mode:screen;opacity:0}
.fcount{position:absolute;right:56px;top:96px;font-family:Inter;font-weight:500;font-size:24px;letter-spacing:.24em;color:rgba(246,239,226,.75);display:flex;align-items:center;gap:14px}
.fcount span{position:absolute;right:30px;white-space:nowrap;opacity:0}
.fcount .dot{display:block;width:14px;height:14px;border-radius:50%;background:#e8c27a}
.vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.15) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 48%,rgba(0,0,0,.78) 100%),radial-gradient(120% 80% at 50% 45%,transparent 55%,rgba(0,0,0,.45) 100%)}
.shot.dim .vig{background:rgba(0,0,0,.62)}
.line p{position:absolute;left:80px;right:80px;bottom:300px;font-weight:800;font-size:76px;line-height:1.12;letter-spacing:-0.03em;text-shadow:0 4px 30px rgba(0,0,0,.6)}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.14em;margin-bottom:-.14em}
.wi{display:inline-block} .wi.e{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.gold};font-size:1.14em;letter-spacing:-0.01em}
.titlec{background:${C.bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px}
.yr{font-family:SerifR,serif;font-weight:600;font-size:300px;line-height:1;display:flex;color:${C.ink}}
.yr .d{position:relative;display:inline-block} .yr .d i{font-style:normal;color:${C.gold};display:inline-block} #d5{position:absolute;left:0;top:0;color:${C.ink}} #d6{opacity:0}
.ts{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:56px;color:${C.mut};letter-spacing:.02em}
.ov{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#mult{gap:20px} .mt{font-weight:800;font-size:64px;letter-spacing:-0.03em} .mt em{font-family:Serif,serif;font-weight:600;color:${C.gold};font-size:1.2em}
.mn b{font-family:SerifR,serif;font-weight:600;font-size:320px;line-height:1;color:${C.gold};display:block}
.ref{margin-top:40px;font-family:Serif,serif;font-style:italic;font-weight:600;font-size:38px;line-height:1.3;color:${C.mut}} .ref span{display:block;margin-top:16px;font-family:Inter;font-style:normal;font-weight:800;font-size:22px;letter-spacing:.3em;color:${C.gold}}
#end{gap:26px} .ey{font-family:SerifR,serif;font-weight:600;font-size:150px;letter-spacing:.12em;color:${C.ink}} .e1{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:110px;color:${C.gold}} .e2b{font-weight:500;font-size:40px;color:${C.mut};max-width:820px;line-height:1.3} .e3{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:60px;color:${C.ink};margin-top:30px}
#root::after{content:"";position:absolute;inset:0;z-index:50;pointer-events:none;opacity:.13;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}`;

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
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", "serif-600.woff2");
const used = new Set(groups.flatMap(([, , ps]) => ps));
for (const p of used) cp(path.join(here, "src/photos", `${p}.jpg`), `${p}.jpg`);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "year-2026", name: "2026" }, null, 2));
log(`total ${TOTAL}s @ ${BPM} BPM (offset ${OFFSET}s), ${n} shots, ${used.size} photos`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, `2026-${BPM}bpm.mp4`);
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
// silent master (soft click track removed): add the song in Instagram/TikTok
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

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
const W = 1080, H = 1920, B = 60 / BPM, BEATS = 108;
const t = (b) => +(OFFSET + b * B).toFixed(3);
const TOTAL = t(BEATS);
const C = { bg: "#0b0b0d", ink: "#f6efe2", gold: "#e8c27a", mut: "#b9b2a6" };
const js = []; const T = (x) => js.push(x);
let el = "";

// ---------- shots (track 0): [beat, beats, photo]
const groups = [
  [8, 2, ["g01", "g04", "g05", "g19", "g25", "g55"]],
  [20, 2, ["g09", "g45", "g27", "g06"]],
  [28, 2, ["g13", "g31", "g23", "g51", "g43", "g44"]],
  [40, 2, ["g17", "g16", "g53", "g33"]],
  [48, 4, ["g07", "g52", "g46"]],
  [60, 2, ["g42", "g18", "g35", "g20"]],
  [68, 2, ["g21", "g37", "g39", "g41", "g29", "g15"]],
  [80, 8, ["g12"]],
  [88, 1, ["g26", "g28", "g24", "g30", "g34", "g40", "g22", "g11"]],
  [96, 12, ["g49"]],
];
const sizes = {};
for (const f of fs.readdirSync(path.join(here, "src/photos"))) { const id = f.replace(".jpg", ""); const out = execFileSync("python3", ["-c", `from PIL import Image;im=Image.open('${path.join(here, "src/photos", f)}');print(im.size[0],im.size[1])`]).toString().trim().split(" ").map(Number); sizes[id] = out; }
let n = 0;
groups.forEach(([b0, len, ps]) => ps.forEach((p, k) => {
  const b = b0 + k * len, id = `s${n++}`, [w, hh] = sizes[p], portrait = w / hh < 0.9;
  const dim = b0 === 80 || b0 === 96 ? " dim" : "";
  const inner = portrait ? `<img class="cov" src="assets/${p}.jpg" alt=""/>` : `<img class="bg" src="assets/${p}.jpg" alt=""/><img class="fg" src="assets/${p}.jpg" alt=""/>`;
  el += `<div id="${id}" class="clip shot${dim}" data-start="${t(b)}" data-duration="${+(len * B).toFixed(3)}" data-track-index="0">${inner}<div class="vig"></div></div>\n`;
  const sel = portrait ? `#${id} .cov` : `#${id} .fg`, dir = n % 2 ? 1 : -1;
  T(`tl.fromTo("${sel}", { scale: 1.1, x: ${dir * 14} }, { scale: 1.0, x: 0, duration: ${Math.min(0.6, len * B)}, ease: "power3.out" }, ${t(b)});`);
  T(`tl.to("${sel}", { scale: 1.06, x: ${-dir * 18}, duration: ${+(len * B - 0.6).toFixed(3) > 0 ? +(len * B - 0.6).toFixed(3) : 0.01}, ease: "none" }, ${+(t(b) + 0.6).toFixed(3)});`);
  T(`tl.fromTo("#${id}", { opacity: 0.35 }, { opacity: 1, duration: 0.22, ease: "power1.out" }, ${t(b)});`);
}));

// ---------- lines (track 2): [beat, beats, html, cls]  *word* = gold serif italic
const rich = (s) => s.split(" ").map((w) => { const m = w.match(/^\*(.+?)\*([.,!?…:—]*)$/); return `<span class="m"><span class="wi${m ? " e" : ""}">${h(m ? m[1] + m[2] : w)}</span></span>`; }).join(" ");
const lines = [
  [8, 12, "This year, I *lived.*"],
  [20, 8, "I *graduated.*"],
  [28, 12, "I experienced so much of what *life* has to offer,"],
  [40, 4, "from *justice…*"],
  [44, 4, "…to what *isn't* fair."],
  [48, 6, "But Allah didn't create this world for us to *stay.*"],
  [54, 6, "He made it a *test,* so we'd be worthy of His gift: *Jannah.*"],
  [60, 4, "I'm only a *simple* man."],
  [64, 4, "Not the smartest. Not someone people look up to."],
  [68, 6, "But I can *help* people."],
  [74, 6, "Not to look good to people, but *for* *Allah.*"],
];
lines.forEach(([b, len, txt], i) => {
  const id = `l${i}`;
  el += `<div id="${id}" class="clip line" data-start="${t(b)}" data-duration="${+(len * B).toFixed(3)}" data-track-index="2"><p>${rich(txt)}</p></div>\n`;
  T(`tl.fromTo("#${id} .wi", { yPercent: 110 }, { yPercent: 0, duration: 0.55, stagger: ${Math.min(0.12, (len * B * 0.45) / txt.split(" ").length).toFixed(3)}, ease: "power3.out" }, ${+(t(b) + 0.08).toFixed(3)});`);
  T(`tl.to("#${id} p", { opacity: 0, y: -16, duration: 0.3, ease: "power2.in" }, ${+(t(b + len) - 0.32).toFixed(3)});`);
});

// title 0–8: 2025 rolls over to 2026
el += `<div id="title" class="clip titlec" data-start="0" data-duration="${t(8)}" data-track-index="0"><div class="yr"><span>202</span><span class="d"><i id="d5">5</i><i id="d6">6</i></span></div><div class="ts">a year, in frames</div></div>\n`;
T(`tl.fromTo("#title .yr", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: ${t(2)}, ease: "power3.out" }, ${t(0)});`);
T(`tl.fromTo("#d6", { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, ${t(4)}); tl.fromTo("#d5", { y: 0, opacity: 1 }, { y: -90, opacity: 0, duration: 0.5, ease: "power3.in" }, ${t(4)});`);
T(`tl.fromTo("#title .ts", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, ${t(5)}); tl.to("#title", { opacity: 0, duration: 0.35 }, ${t(8) - 0.35});`);

// multiply 80–88: 1 → 7 → 700 (Al-Baqarah 2:261)
el += `<div id="mult" class="clip ov" data-start="${t(80)}" data-duration="${+(8 * B).toFixed(3)}" data-track-index="2"><div class="mt">Because what is done for Him,</div><div class="mn"><b id="mx">1</b></div><div class="mt e2">He <em>multiplies.</em></div><div class="ref">“…like a seed that grows seven ears, in every ear a hundred grains. And Allah multiplies for whom He wills.”<span>AL-BAQARAH 2:261</span></div></div>\n`;
T(`tl.fromTo("#mult .mt:first-child", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, ${t(80.2)});`);
T(`tl.fromTo("#mult .mn", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, ${t(81)});`);
T(`tl.call(() => { document.getElementById("mx").textContent = "1"; }, null, ${t(81)}); tl.call(() => { document.getElementById("mx").textContent = "7"; }, null, ${t(83)}); tl.call(() => { document.getElementById("mx").textContent = "700"; }, null, ${t(85)});`);
[83, 85].forEach((b) => T(`tl.fromTo("#mult .mn", { scale: 1.35 }, { scale: 1, duration: 0.45, ease: "power3.out", immediateRender: false }, ${t(b)});`));
T(`tl.fromTo("#mult .e2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, ${t(85.5)}); tl.fromTo("#mult .ref", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${t(86)});`);

// montage label 88–96 + end 96–108
el += `<div id="mtg" class="clip line" data-start="${t(88)}" data-duration="${+(8 * B).toFixed(3)}" data-track-index="2"><p>${rich("For every person in these frames, *thank* *you.*")}</p></div>\n`;
T(`tl.fromTo("#mtg .wi", { yPercent: 110 }, { yPercent: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, ${t(88.5)}); tl.to("#mtg p", { opacity: 0, duration: 0.3 }, ${t(96) - 0.32});`);
el += `<div id="end" class="clip ov" data-start="${t(96)}" data-duration="${+(12 * B).toFixed(3)}" data-track-index="2"><div class="ey">2026</div><div class="e1"><em>Alhamdulillah.</em></div><div class="e2b">Bismillah, 2027.</div></div>\n`;
T(`tl.fromTo("#end .ey", { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power3.out" }, ${t(96.3)});`);
T(`tl.fromTo("#end .e1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, ${t(98)}); tl.fromTo("#end .e2b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, ${t(102)});`);
el += `<div id="fadeout" class="clip" data-start="${+(TOTAL - 1.2).toFixed(3)}" data-duration="1.2" data-track-index="4" style="background:#000"></div>\n`;
T(`tl.fromTo("#fadeout", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "none" }, ${+(TOTAL - 1.2).toFixed(3)});`);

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
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bg{position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(40px) brightness(.45) saturate(1.1)}
.fg{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;width:100%;height:auto;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.15) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 48%,rgba(0,0,0,.78) 100%),radial-gradient(120% 80% at 50% 45%,transparent 55%,rgba(0,0,0,.45) 100%)}
.shot.dim .vig{background:rgba(0,0,0,.62)}
.line p{position:absolute;left:80px;right:80px;bottom:300px;font-weight:800;font-size:84px;line-height:1.08;letter-spacing:-0.035em;text-shadow:0 4px 30px rgba(0,0,0,.6)}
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
#end{gap:26px} .ey{font-family:SerifR,serif;font-weight:600;font-size:150px;letter-spacing:.12em;color:${C.ink}} .e1{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:110px;color:${C.gold}} .e2b{font-weight:500;font-size:46px;color:${C.mut}}
#root::after{content:"";position:absolute;inset:0;z-index:50;pointer-events:none;opacity:.08;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}`;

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

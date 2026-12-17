// Personal reminder reel (no branding): "Ruang Komen" (~63 s at 92 BPM, 9:16, soft-rise layout, midnight + amber). Original concept and wording:
// judgy comments pop up, get deleted, and are replaced with what really counts. Quran 74:38 (Al-Muddaththir).
// No voice: on-screen text on a 120 BPM grid (1 beat = 0.5 s). Music + SFX generated locally.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { prepMusic } from "../../lib/ffmpeg.mjs";
import { brandKit } from "../../lib/brands.mjs";
import { ROOT, run, escapeHtml as h, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = brandKit({ brandKit: "rizco" });
const BPM = 92, W = 1080, H = 1920, B = 60 / BPM, BEATS = 96, TOTAL = BEATS * B;
const t = (b) => +(b * B).toFixed(3);
const C = { a: "#0f1a2c", b: "#16243b", ink: "#f3ead8", dark: "#14203a", em: "#e9b75c", gold: "#e9b75c", obg: "#0a1220", acc: "#e9b75c", mut: "#9aa6b8", card: "#f7f1e6", red: "#c4473d", olive: "#e9b75c" };

// [giant decor word, comment, reframe (with *emphasis*)]
const scenes = [
  ["MASJID", "Datang masjid pun lambat.", "Tapi dia *tetap datang.*"],
  ["QURAN", "Baca Quran sambil balas WhatsApp.", "Tapi dia *tetap buka mushaf.*"],
  ["SEDEKAH", "Derma syiling je?", "Allah tak kira berat. *Dia kira ikhlas.*"],
  ["SUJUD", "Solat pakai baju kerja yang kotor.", "Tapi dia *tetap sujud.*"],
  ["KULIAH", "Pakaian belum sempurna, datang kuliah?", "Tapi dia *tetap datang belajar.*"],
  ["PULANG", "Jenguk mak ayah sekejap je.", "Tapi dia *tetap pulang.*"],
];
const handles = ["@pemerhati_tegar", "@mulut.laju", "@cakap.je.pandai", "@hakim.sosmed", "@si.penilai", "@komen.dulu.fikir.kemudian"];

const js = []; const T = (x) => js.push(x);
const fx = []; const sfx = (b, s, v = 0.35, d = 0.6) => fx.push([t(b), s, v, d]);
const words = (txt) => txt.split(" ").map((w) => { const m = w.match(/^\*(.+)$/), e = w.match(/^(.+)\*([.,!?]*)$/); return w; }).join(" ");
// rich: *a b c.* -> masked words, emphasised run
const rich = (txt) => { let on = false; return txt.split(" ").map((w) => { let s = w; if (s.startsWith("*")) { on = true; s = s.slice(1); } let close = false; if (s.includes("*")) { close = true; s = s.replace("*", ""); } const html = `<span class="m"><span class="wi${on ? " e" : ""}">${h(s)}</span></span>`; if (close) on = false; return html; }).join(" "); };
const rise = (sel, b, st = 0.07) => T(`tl.fromTo("${sel}", { yPercent: 110 }, { yPercent: 0, duration: 0.5, stagger: ${st}, ease: "power3.out" }, ${t(b)});`);
const logo = () => ""; // personal: no logo
let el = "";
const sec = (id, b0, beats, inner, cls = "") => { el += `<section id="${id}" class="clip scene ${cls}" data-start="${t(b0)}" data-duration="${t(beats)}" data-track-index="0">${inner}</section>\n`; };

// ---- hook 0–8
sec("hook", 0, 8, `${logo("dark")}<div class="frame"></div><div class="kick" id="hk0">RUANG KOMEN KITA</div>
<div class="big" id="hk1">${rich("Laju menilai,")}</div><div class="big" id="hk2">${rich("*lambat mendoakan.*")}</div>
<div class="typing" id="typ"><i></i><i></i><i></i><span>seseorang sedang menaip…</span></div>`);
T(`tl.fromTo("#hk0", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, ${t(0.3)});`);
rise("#hk1 .wi", 1); rise("#hk2 .wi", 3); sfx(1, "thwip", 0.3, 0.2); sfx(3, "thwip", 0.3, 0.2);
T(`tl.fromTo("#typ", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, ${t(5)}); tl.fromTo("#typ i", { y: 0 }, { y: -12, duration: 0.18, stagger: 0.09, repeat: 5, yoyo: true, ease: "sine.inOut" }, ${t(5.2)});`);

// ---- 6 comment scenes, 8 beats each: 8..56
scenes.forEach(([giant, cmt, re], i) => {
  const b0 = 8 + i * 8, id = `c${i}`, alt = i % 2 ? "alt" : "";
  sec(id, b0, 8, `${logo(i % 2 ? "mono" : "dark")}<div class="frame"></div><div class="giant">${giant}</div>
  <div class="num">0${i + 1} / 06</div>
  <div class="card" id="${id}k"><div class="av">${handles[i][1].toUpperCase()}</div><div class="cb"><b>${h(handles[i])}</b><p>${h(cmt)}</p><span class="meta">baru sahaja · Balas</span></div><i class="strike"></i><div class="del">DIPADAM</div></div>
  <div class="re" id="${id}r">${rich(re)}</div>`, alt);
  T(`tl.fromTo("#${id} .giant", { x: 120, opacity: 0 }, { x: -60, opacity: 1, duration: ${t(8)}, ease: "none" }, ${t(b0)});`);
  T(`tl.fromTo("#${id}k", { y: 80, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, ${t(b0 + 0.25)});`); sfx(b0 + 0.25, "pop", 0.4, 0.3);
  T(`tl.fromTo("#${id}k .strike", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power2.out" }, ${t(b0 + 3)});`); sfx(b0 + 3, "scratch", 0.22, 0.5);
  T(`tl.fromTo("#${id}k .del", { scale: 2, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.2, ease: "power4.in" }, ${t(b0 + 3.4)});`); sfx(b0 + 3.4, "stamp", 0.3, 0.5);
  T(`tl.to("#${id}k", { y: -120, scale: 0.78, opacity: 0.35, filter: "grayscale(1)", duration: 0.45, ease: "power2.inOut" }, ${t(b0 + 4)});`);
  T(`tl.to("#${id} .num", { opacity: 0, duration: 0.3 }, ${t(b0 + 3.8)});`);
  rise(`#${id}r .wi`, b0 + 4.2, 0.08); sfx(b0 + 4.2, "chime", 0.3, 1.2);
});

// ---- turn 56–80
sec("t1", 56, 8, `${logo("mono")}<div class="frame"></div><div class="kick">KITA AKAN DITANYA TENTANG</div>
<div class="big t1a">${rich("amal *kita,*")}</div><div class="big t1b">${rich("bukan amal orang lain.")}</div>
<div class="ayah"><span class="ar">كُلُّ نَفْسٍۭ بِمَا كَسَبَتْ رَهِينَةٌ</span><span class="tr">“Setiap diri bertanggungjawab atas apa yang telah diusahakannya.”</span><b>AL-MUDDATHTHIR 74:38</b></div>`, "alt");
rise("#t1 .t1a .wi", 56.5); rise("#t1 .t1b .wi", 58); T(`tl.fromTo("#t1 .kick", { opacity: 0 }, { opacity: 1, duration: 0.4 }, ${t(56.2)}); tl.fromTo("#t1 .ayah", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, ${t(60)});`);
sfx(60, "chime", 0.3, 1.2);
sec("t2", 64, 8, `${logo("dark")}<div class="frame"></div><div class="kick">INGAT</div>
<div class="big sm">${rich("Kita cuma nampak *hasilnya.*")}</div><div class="big sm t2b">${rich("Kita tak nampak *jalan jauh* yang dia tempuh untuk sampai ke situ.")}</div>
<svg class="path" viewBox="0 0 900 220"><path d="M20 190 C 160 40, 300 210, 450 110 S 720 20, 880 60" fill="none" stroke="${C.olive}" stroke-width="8" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="1400"/><circle cx="880" cy="60" r="16" fill="${C.olive}" opacity="0"/></svg>`);
T(`tl.fromTo("#t2 .kick", { opacity: 0 }, { opacity: 1, duration: 0.4 }, ${t(64.2)});`); rise("#t2 .big:not(.t2b) .wi", 64.5); rise("#t2 .t2b .wi", 66.5, 0.05);
T(`tl.to("#t2 .path path", { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, ${t(68)}); tl.fromTo("#t2 .path circle", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${t(72) - 0.8});`);
sec("t3", 72, 8, `${logo("mono")}<div class="frame"></div>
<div class="swap"><span class="old" id="oldw">Kurangkan komen.</span></div><div class="big t3b">${rich("*Banyakkan doa.*")}</div>
<div class="small">Sikit pun, langkah tetap langkah.</div>`, "alt");
T(`tl.fromTo("#oldw", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, ${t(72.3)}); tl.to("#oldw", { opacity: 0.35, duration: 0.3 }, ${t(74.6)});`); sfx(72.3, "pop", 0.35, 0.3);
rise("#t3 .t3b .wi", 74.5); sfx(74.5, "chime", 0.35, 1.2); T(`tl.fromTo("#t3 .small", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, ${t(76.5)});`);

// ---- end card 80–96
sec("end", 80, 16, `<div class="moon"></div><div class="wm">PERINGATAN UNTUK DIRI SENDIRI DULU</div><div class="tg">Teruskan langkah.<br>Doakan yang lain.</div><div class="cta">Hantar pada kawan yang sedang berusaha</div>`, "endc");
[["moon", 80.5], ["wm", 81.5], ["tg", 82.5], ["cta", 85]].forEach(([c, b]) => T(`tl.fromTo("#end .${c}", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, ${t(b)});`));
sfx(85, "chime", 0.3, 1.2);

// iris transitions at section changes + progress
const cuts = [8, 16, 24, 32, 40, 48, 56, 64, 72, 80];
cuts.forEach((b, i) => { el += `<div id="ir${i}" class="clip iris" data-start="${t(b) - 0.3}" data-duration="0.66" data-track-index="3"><i></i></div>\n`; T(`tl.fromTo("#ir${i} i", { scale: 0 }, { scale: 1, duration: 0.3, ease: "power3.in" }, ${t(b) - 0.3}); tl.to("#ir${i} i", { scale: 0, duration: 0.32, ease: "power3.out" }, ${t(b) + 0.01});`); sfx(b - 0.6, "whoosh", 0.2, 0.5); });
T(`tl.fromTo("#progress", { scaleX: 0 }, { scaleX: 1, duration: ${t(80)}, ease: "none" }, 0);`);

const css = `
@font-face{font-family:"Inter";font-weight:500;src:url(assets/inter-500.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
@font-face{font-family:"Serif";font-weight:600;font-style:italic;src:url(assets/serif-600i.woff2) format("woff2")}
@font-face{font-family:"Amiri";font-weight:700;src:url(assets/amiri-700.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.a};font-family:Inter,sans-serif;color:${C.ink}}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.clip{position:absolute;inset:0}
.scene{background:${C.a};overflow:hidden} .scene.alt{background:${C.b}}
.frame{position:absolute;inset:34px;border:2px solid rgba(233,183,92,.22);border-radius:28px;pointer-events:none}
.logo{position:absolute;top:82px;left:50%;height:60px;transform:translateX(-50%);z-index:5}
.m{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em}
.wi{display:inline-block}
.wi.e{font-family:Serif,serif;font-style:italic;font-weight:600;color:${C.em};font-size:1.12em;letter-spacing:-0.01em}
.kick{position:absolute;left:84px;right:84px;top:330px;font-weight:800;font-size:26px;letter-spacing:.3em;color:${C.olive}}
.big{position:absolute;left:84px;right:84px;top:400px;font-weight:800;font-size:112px;line-height:1.04;letter-spacing:-0.045em}
#hk2{top:530px} .t1a{top:390px} .t1b{top:520px;font-size:84px}
.big.sm{font-size:72px;line-height:1.1;letter-spacing:-0.035em} .t2b{top:640px}
.typing{color:${C.dark};position:absolute;left:84px;top:900px;display:flex;align-items:center;gap:12px;background:${C.card};padding:22px 30px;border-radius:40px;box-shadow:0 14px 34px rgba(29,35,29,.12);opacity:0}
.typing i{width:18px;height:18px;border-radius:50%;background:${C.mut};display:block}
.typing span{margin-left:10px;font-weight:500;font-size:30px;color:${C.mut}}
.giant{position:absolute;left:40px;top:1380px;font-weight:800;font-size:250px;letter-spacing:-0.06em;color:transparent;-webkit-text-stroke:3px rgba(233,183,92,.16);white-space:nowrap}
.num{position:absolute;left:84px;top:300px;font-weight:800;font-size:26px;letter-spacing:.3em;color:${C.olive}}
.card{color:${C.dark};position:absolute;left:84px;right:84px;top:400px;display:flex;gap:24px;background:${C.card};border-radius:30px;padding:34px 36px;box-shadow:0 24px 60px rgba(29,35,29,.16);opacity:0;transform-origin:50% 0}
.av{flex:none;width:84px;height:84px;border-radius:50%;background:${C.a};color:${C.acc};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:38px}
.cb b{display:block;font-weight:800;font-size:30px} .cb p{font-weight:500;font-size:46px;line-height:1.2;margin-top:8px;letter-spacing:-0.015em} .meta{display:block;margin-top:14px;font-weight:500;font-size:24px;color:${C.mut}}
.strike{position:absolute;left:30px;right:30px;top:50%;height:8px;margin-top:-4px;background:${C.red};border-radius:4px;transform:scaleX(0);transform-origin:0 50%}
.del{position:absolute;right:30px;top:-26px;font-weight:800;font-size:28px;letter-spacing:.2em;color:${C.red};border:5px solid ${C.red};padding:6px 16px;border-radius:10px;background:${C.card};opacity:0}
.re{position:absolute;left:84px;right:84px;top:820px;font-weight:800;font-size:104px;line-height:1.05;letter-spacing:-0.045em}
.ayah{color:${C.dark};position:absolute;left:84px;right:84px;top:880px;background:${C.card};border-radius:30px;padding:44px 40px;display:flex;flex-direction:column;gap:20px;opacity:0}
.ayah .ar{font-family:Amiri,serif;font-weight:700;font-size:64px;direction:rtl;text-align:right;line-height:1.6}
.ayah .tr{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:46px;line-height:1.2;color:#7a5412}
.ayah b{font-weight:800;font-size:24px;letter-spacing:.26em;color:#7a5412}
.path{position:absolute;left:90px;top:1100px;width:900px;height:220px}
.swap{position:absolute;left:84px;right:84px;top:420px;font-weight:800;font-size:96px;letter-spacing:-0.045em}
.old{display:inline-block;opacity:0}
.t3b{top:560px;font-size:128px}
.small{position:absolute;left:84px;right:84px;top:900px;font-weight:500;font-size:44px;color:${C.mut};opacity:0}
.endc{background:${C.obg};color:${C.ink};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:30px;padding:0 80px}
.moon{width:150px;height:150px;border-radius:50%;box-shadow:-34px 14px 0 0 ${C.em};transform:translateX(17px);opacity:0;margin-bottom:20px}
.endc .wm{font-weight:800;font-size:26px;letter-spacing:.3em;margin-right:-.3em;color:${C.acc};opacity:0}
.endc .tg{font-family:Serif,serif;font-style:italic;font-weight:600;font-size:88px;line-height:1.08;opacity:0}
.endc .cta{margin-top:24px;font-weight:800;font-size:36px;color:${C.dark};background:${C.acc};padding:24px 44px;border-radius:99px;opacity:0}
.iris{display:flex;align-items:center;justify-content:center;z-index:30;pointer-events:none}
.iris i{width:2500px;height:2500px;border-radius:50%;background:#22355a;flex:none;transform:scale(0)}
#progress-track{position:absolute;inset:auto 0 0 0;height:10px;background:rgba(255,255,255,.08);z-index:25}
#progress{position:absolute;inset:0;background:${C.olive};transform-origin:left center;transform:scaleX(0)}`;

const html = `<!doctype html><html lang="ms"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${el}
<div id="progress-track" class="clip" data-start="0" data-duration="${t(80)}" data-track-index="4"><div id="progress"></div></div>
<audio id="music" src="assets/music.mp3" data-start="0" data-duration="${TOTAL}" data-media-start="0" data-volume="0.6" data-fade-in="0.6" data-fade-out="3"></audio>
${fx.map(([s, f, v, d], i) => `<audio id="fx${i}" src="assets/${f}.wav" data-start="${s}" data-duration="${d}" data-volume="${v}"></audio>`).join("\n")}
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${js.join("\n  ")}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

if (!fs.existsSync(path.join(here, "beat/beat.wav"))) { fs.mkdirSync(path.join(here, "beat"), { recursive: true }); await run("python3", [path.join(ROOT, "tools/beatgen.py"), "--bpm", String(BPM), "--bars", "25", "--mood", "soft", "--seed", "21", path.join(here, "beat")]); }
const sd = path.join(here, "sfx");
if (!fs.existsSync(path.join(sd, "chime.wav"))) { fs.mkdirSync(sd, { recursive: true }); await run("python3", ["-I", "-c", `
import sys, wave, numpy as np
SR=48000; t=np.arange(int(1.2*SR))/SR
x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*a for f,d,a in ((1318.5,3,1),(1975.5,4.5,.45),(2637,6,.2))); x=x/np.max(np.abs(x))*0.85; x=np.stack([x,x],1)
w=wave.open(sys.argv[1]+"/chime.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()`, sd]); }
const bd = path.join(here, "build"), A = path.join(bd, "assets");
fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (f, to) => fs.copyFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp("node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", "serif-600i.woff2");
cp("node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2", "amiri-700.woff2");
cp(kit.logo.darkInk, "logo-dark.png"); cp(kit.logo.lightInk, "logo-light.png"); cp(kit.logo.mono, "logo-mono.png");
for (const s of ["thwip", "scratch", "stamp"]) cp(`media/sfx/${s}.wav`, `${s}.wav`);
cp(path.join(here, "beat/pop.wav"), "pop.wav"); cp(path.join(here, "beat/whoosh.wav"), "whoosh.wav"); cp(path.join(sd, "chime.wav"), "chime.wav");
await prepMusic(path.join(here, "beat/beat.wav"), path.join(A, "music.mp3"));
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "rizco-ruang-komen", name: "Ruang Komen" }, null, 2));
log(`total ${TOTAL}s, ${fx.length} sfx`);
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);
const raw = path.join(here, "raw.mp4"), out = path.join(here, "out"), mp4 = path.join(out, "ruang-komen-personal.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

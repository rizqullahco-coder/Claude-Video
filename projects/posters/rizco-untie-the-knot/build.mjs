// Carousel: "Untie the Knot" (Riz.co). Original reminder for someone who was hurt by another person.
// Motif: a knotted thread (prolate cycloid) that loosens slide by slide until it is a calm line with a leaf.
// Sources: Quran 24:22 (Sahih International), Sahih Muslim 2588. Local headless Chromium -> PNG (1080x1350 @2x) -> zip.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { brandKit } from "../../../lib/brands.mjs";
import { ROOT, escapeHtml as h } from "../../../lib/util.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const kit = brandKit({ brandKit: "rizco" });
const W = 1080, H = 1350;
const C = { bg: "#eceee4", ink: "#1e2114", olive: "#4b531e", lite: "#a9b46f", soft: "#5d6150", card: "#f6f7f1", line: "#c9cfb8" };

// *word* -> olive italic
const rich = (s) => h(s).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
const slides = [
  { kick: "For the one who was wronged", big: "They hurt you.\n*You still remember every word.*", small: "Swipe slowly →" },
  { kick: "The replay", big: "You go over it at night.\n*They sleep just fine.*", small: "That imbalance is its own kind of pain." },
  { kick: "First, the truth", big: "What they did was real.\n*Your pain is not an overreaction.*", small: "Islam never asks you to pretend you weren't hurt." },
  { kick: "What forgiving is", big: "Forgiving doesn't erase what happened.\n*It unties you from it.*", small: "Their action stays theirs. The weight doesn't have to stay yours." },
  { kick: "What forgiving isn't", big: "It isn't letting them back in.\n*You can forgive and still keep your distance.*", small: "Pardon the person. Protect your heart." },
  { kick: "Allah says", quote: "…let them pardon and overlook. Would you not like that Allah should *forgive you?* And Allah is Forgiving and Merciful.", src: "Surah An-Nur 24:22" },
  { kick: "The Prophet, peace be upon him, said", quote: "…no one forgives another except that Allah *increases him in honour.*", src: "Sahih Muslim 2588" },
  { kick: "Start small", big: "Tonight, one du'a, in your own words:\n*\"Ya Allah, untie this knot in my heart.\"*", small: "You don't have to feel ready. You just have to begin." },
  { kick: "", big: "May Allah mend\n*what they broke in you.*", small: "Send this to someone still carrying it.", last: true },
];
const N = slides.length;

// thread: x = a*t - b*w(t)*sin(t), y = -b*w(t)*cos(t); loops where b*w > a. Tightness falls from 1 to 0.
const thread = (tight, last) => {
  const L = 870, x0 = 90, turns = 11, a = L / (turns * 2 * Math.PI), pts = [];
  for (let i = 0; i <= 900; i++) {
    const t = (i / 900) * turns * 2 * Math.PI, u = t / (turns * 2 * Math.PI);
    const w = Math.exp(-Math.pow((u - 0.5) / 0.24, 2)); // loops gather in the middle
    const b = a * (0.12 + 5.4 * tight) * w;
    pts.push([x0 + a * t - b * Math.sin(t), 180 - b * Math.cos(t) + (1 - tight) * 6 * Math.sin(u * Math.PI * 2)]);
  }
  const d = "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");
  const leaf = last ? `<path d="M960,180 C 978,140 1016,130 1034,142 C 1020,172 986,186 960,180 Z" fill="${C.olive}"/><path d="M960,180 C 985,168 1005,158 1024,146" stroke="${C.card}" stroke-width="2" fill="none"/><circle cx="90" cy="180" r="8" fill="${C.olive}"/>` : `<circle cx="90" cy="180" r="8" fill="${C.olive}"/><circle cx="960" cy="180" r="8" fill="${C.olive}"/>`;
  return `<svg class="thread" viewBox="0 0 1080 360" width="1080" height="360"><path d="${d}" fill="none" stroke="${C.olive}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${leaf}</svg>`;
};

const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString("base64");
const font = (fam, file, w, s = "normal") => `@font-face{font-family:"${fam}";font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(file)}) format("woff2");}`;
const G = "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-";
const fonts = [font("Garamond", G + "500-normal.woff2", 500), font("Garamond", G + "600-normal.woff2", 600), font("Garamond", G + "600-italic.woff2", 600, "italic"),
  font("Inter", "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", 500), font("Inter", "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", 700)].join("");
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
const css = `${fonts}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:radial-gradient(120% 90% at 50% 35%, ${C.bg} 55%, #dcdfcf 100%);color:${C.ink};font-family:Garamond,Georgia,serif;position:relative}
body::after{content:"";position:absolute;inset:0;background-image:${grain};pointer-events:none}
.top{position:absolute;left:90px;right:90px;top:70px;display:flex;justify-content:space-between;font-family:Inter,sans-serif;font-weight:700;font-size:19px;letter-spacing:.32em;color:${C.soft};text-transform:uppercase}
.top .n{letter-spacing:.2em}
.thread{position:absolute;left:0;top:140px}
.label{position:absolute;left:90px;top:540px;font-family:Inter,sans-serif;font-weight:700;font-size:20px;letter-spacing:.3em;text-transform:uppercase;color:${C.olive}}
.body{position:absolute;left:90px;right:90px;top:596px}
.big{font-weight:500;font-size:84px;line-height:1.08;letter-spacing:-0.01em}
.big em,.quote em{font-style:italic;font-weight:600;color:${C.olive}}
.small{margin-top:40px;font-family:Inter,sans-serif;font-weight:500;font-size:28px;line-height:1.45;color:${C.soft};max-width:820px}
.quote{font-weight:500;font-size:70px;line-height:1.14;padding-left:36px;border-left:4px solid ${C.lite}}
.src{margin-top:34px;font-family:Inter,sans-serif;font-weight:700;font-size:22px;letter-spacing:.2em;text-transform:uppercase;color:${C.olive}}
.last .body{top:600px;text-align:center}
.last .label{display:none}
.last .big{font-size:92px}
.cta{display:inline-block;margin-top:46px;font-family:Inter,sans-serif;font-weight:700;font-size:26px;letter-spacing:.04em;color:${C.card};background:${C.olive};padding:20px 34px;border-radius:99px}
.foot{position:absolute;left:0;right:0;bottom:46px;display:flex;flex-direction:column;align-items:center;gap:12px}
.foot img{height:62px}
.foot .row{display:flex;align-items:center;gap:22px}
.foot .ln{width:80px;height:1.5px;background:${C.olive};opacity:.6}
.foot .name{font-family:Inter,sans-serif;font-weight:700;font-size:19px;letter-spacing:.42em;margin-right:-.42em;color:${C.soft}}
.foot .tag{font-style:italic;font-weight:600;font-size:30px;color:${C.ink}}`;
const foot = `<div class="foot"><img src="data:image/png;base64,${b64(kit.logo.darkInk)}" alt=""/><div class="row"><span class="ln"></span><span class="name">${h(kit.wordmark)}</span><span class="ln"></span></div><div class="tag">${h(kit.tagline)}</div></div>`;
const page = (s, i) => {
  const tight = Math.max(0, 1 - i / (N - 2)); // last two slides fully untied
  const inner = s.quote
    ? `<div class="quote">${rich(s.quote)}</div><div class="src">${h(s.src)}</div>`
    : `<div class="big">${rich(s.big)}</div>${s.last ? `<div class="cta">${h(s.small)}</div>` : `<div class="small">${h(s.small)}</div>`}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${s.last ? "last" : ""}">
<div class="top"><span>Untie the knot</span><span class="n">${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}</span></div>
${thread(tight, s.last)}${s.kick ? `<div class="label">${h(s.kick)}</div>` : ""}<div class="body">${inner}</div>${foot}</body></html>`;
};

const sd = path.join(here, "slides"); fs.rmSync(sd, { recursive: true, force: true }); fs.mkdirSync(sd);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const names = [];
for (const [i, s] of slides.entries()) {
  await pg.setContent(page(s, i), { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const clash = await pg.evaluate(() => { const b = document.querySelector(".body").getBoundingClientRect(), f = document.querySelector(".foot").getBoundingClientRect(); return b.bottom > f.top - 20 ? `body ${Math.round(b.bottom)} > foot ${Math.round(f.top)}` : "ok"; });
  const name = `${String(i + 1).padStart(2, "0")}.png`; names.push(name);
  await pg.screenshot({ path: path.join(sd, name) });
  console.log(name, clash);
}
await browser.close();
const zip = path.join(here, "rizco-untie-the-knot.zip");
fs.rmSync(zip, { force: true });
execFileSync("zip", ["-j", "-q", zip, ...names.map((n) => path.join(sd, n))]);
console.log(path.relative(ROOT, zip));

// New-year 2027 posters (4:5, 1080x1350), rendered locally with headless Chromium.
// Usage: node projects/posters/newyear-2027/make.mjs rizco|wenature
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { brandKit, taglineHtml } from "../../../lib/brands.mjs";
import { ROOT, escapeHtml as h } from "../../../lib/util.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const b64 = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p)).toString("base64");
const ff = (fam, file, w, s = "normal") => `@font-face{font-family:"${fam}";font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${file}`)}) format("woff2")}`;
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
const W = 1080, H = 1350;

function rizco() {
  const kit = brandKit({ brandKit: "rizco" });
  const c = { bg: "#eceee4", ink: "#1e2114", accent: "#4b531e", soft: "#5d6150", gold: "#a8935e" };
  const css = `${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", 500)}${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", 600)}${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", 500, "italic")}${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", 600, "italic")}${ff("I", "inter/files/inter-latin-500-normal.woff2", 500)}${ff("I", "inter/files/inter-latin-700-normal.woff2", 700)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${c.ink};font-family:G,serif;background:radial-gradient(120% 90% at 50% 38%, ${c.bg} 55%, color-mix(in srgb, ${c.bg} 86%, #8a8f78) 100%)}
body::after{content:"";position:absolute;inset:0;background-image:${grain};pointer-events:none}
.frame{position:absolute;inset:34px;border:1.5px solid color-mix(in srgb, ${c.accent} 45%, transparent)}
.kick{position:absolute;top:108px;left:0;right:0;text-align:center;font-family:I,sans-serif;font-weight:700;font-size:22px;letter-spacing:.5em;padding-left:.5em;color:${c.accent}}
.year{position:absolute;top:150px;left:0;right:0;text-align:center;font-weight:600;font-size:330px;line-height:1;letter-spacing:-.02em}
.year em{font-style:italic;color:${c.accent}}
.rule{position:absolute;top:520px;left:50%;width:120px;margin-left:-60px;height:2px;background:${c.gold}}
.head{position:absolute;top:560px;left:80px;right:80px;text-align:center;font-weight:500;font-size:78px;line-height:1.06;letter-spacing:-.01em}
.head em{font-style:italic;font-weight:600;color:${c.accent}}
.sub{position:absolute;top:790px;left:120px;right:120px;text-align:center;font-style:italic;font-weight:500;font-size:36px;line-height:1.3;color:${c.soft}}
.foot{position:absolute;left:0;right:0;bottom:92px;display:flex;flex-direction:column;align-items:center;gap:12px}
.foot img{width:150px}
.word{font-family:I,sans-serif;font-weight:700;font-size:26px;letter-spacing:.42em;padding-left:.42em}
.tag{font-style:italic;font-weight:500;font-size:30px;color:${c.soft};text-align:center;line-height:1.2}`;
  const body = `<div class="frame"></div>
<div class="kick">HAPPY NEW YEAR</div>
<div class="year">202<em>7</em></div>
<div class="rule"></div>
<div class="head">A new year won't change you.<br><em>What you build</em> will.</div>
<div class="sub">New goals, same discipline. Build with sabar, trust His timing, and keep showing up.</div>
<div class="foot"><img src="data:image/png;base64,${b64(kit.logo.darkInk)}" alt=""/><div class="word">${h(kit.wordmark)}</div><div class="tag">${h(kit.tagline)}</div></div>`;
  return { css, body, out: "rizco-new-year-2027.png" };
}

function wenature() {
  const c = { dark: "#2f5a36", mid: "#4f8a4a", light: "#85b675", sky: "#cfe8ef", cream: "#f6f8f0" };
  // grass blades along the bottom (deterministic)
  let seed = 5; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blades = (n, hMin, hMax, col, op) => Array.from({ length: n }, (_, i) => {
    const x = (i / n) * W + r() * 30 - 15, hh = hMin + r() * (hMax - hMin), lean = (r() - 0.5) * 70, bw = 14 + r() * 16;
    return `<path d="M${x.toFixed(0)} ${H} Q${(x + lean * 0.4).toFixed(0)} ${(H - hh * 0.6).toFixed(0)} ${(x + lean).toFixed(0)} ${(H - hh).toFixed(0)} Q${(x + bw + lean * 0.3).toFixed(0)} ${(H - hh * 0.5).toFixed(0)} ${(x + bw).toFixed(0)} ${H} Z" fill="${col}" opacity="${op}"/>`;
  }).join("");
  const grass = `<svg class="grass" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${blades(70, 120, 300, c.light, 0.55)}${blades(60, 80, 220, c.mid, 0.75)}${blades(55, 50, 150, c.dark, 0.95)}</svg>`;
  const css = `${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", 600)}${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2", 600, "italic")}${ff("G", "cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", 500, "italic")}${ff("I", "inter/files/inter-latin-500-normal.woff2", 500)}${ff("I", "inter/files/inter-latin-700-normal.woff2", 700)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${c.dark};font-family:G,serif;background:linear-gradient(180deg, ${c.sky} 0%, ${c.cream} 55%, #eef5e6 100%)}
body::after{content:"";position:absolute;inset:0;background-image:${grain};pointer-events:none}
.sun{position:absolute;left:50%;top:-260px;width:900px;height:900px;margin-left:-450px;border-radius:50%;background:radial-gradient(closest-side, rgba(255,255,255,.85), rgba(255,255,255,0))}
.logo{position:absolute;left:50%;top:70px;width:300px;margin-left:-150px;filter:drop-shadow(0 10px 24px rgba(47,90,54,.18))}
.kick{position:absolute;top:400px;left:0;right:0;text-align:center;font-family:I,sans-serif;font-weight:700;font-size:22px;letter-spacing:.5em;padding-left:.5em;color:${c.mid}}
.year{position:absolute;top:430px;left:0;right:0;text-align:center;font-weight:600;font-size:250px;line-height:1;letter-spacing:-.01em}
.year em{font-style:italic;color:${c.mid}}
.leaf{display:inline-block;width:46px;height:46px;vertical-align:middle}
.head{position:absolute;top:720px;left:70px;right:70px;text-align:center;font-weight:600;font-size:70px;line-height:1.08}
.head em{font-style:italic;color:${c.mid}}
.sub{position:absolute;top:900px;left:130px;right:130px;text-align:center;font-family:I,sans-serif;font-weight:500;font-size:27px;line-height:1.5;color:#3f5e43}
.grass{position:absolute;left:0;bottom:0;width:100%;height:100%}
.foot{position:absolute;left:50%;bottom:52px;transform:translateX(-50%);padding:12px 34px;border-radius:40px;background:rgba(31,62,37,.88);white-space:nowrap;font-style:italic;font-weight:500;font-size:34px;color:#f6f8f0}`;
  const body = `<div class="sun"></div>
<img class="logo" src="data:image/png;base64,${b64("brand/wenature/wenature-logo.png")}" alt=""/>
<div class="kick">HAPPY NEW YEAR</div>
<div class="year">202<em>7</em></div>
<div class="head">New year, <em>fresh growth.</em></div>
<div class="sub">Thank you for trusting us with your lawns and gardens in 2026. Here's to a greener, more beautiful 2027.</div>
${grass}
<div class="foot">"We Nurture, We Nature.."</div>`;
  return { css, body, out: "wenature-new-year-2027.png" };
}

const which = process.argv[2] || "rizco";
const P = { rizco, wenature }[which]();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${P.css}</style></head><body>${P.body}</body></html>`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(here, P.out) });
await browser.close();
console.log("wrote", path.join(here, P.out));

// New-year 2027 posters (4:5, 1080x1350), rendered locally with headless Chromium.
// Usage: node projects/posters/newyear-2027/make.mjs rizco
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

const which = process.argv[2] || "rizco";
const P = { rizco }[which]();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${P.css}</style></head><body>${P.body}</body></html>`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(here, P.out) });
await browser.close();
console.log("wrote", path.join(here, P.out));

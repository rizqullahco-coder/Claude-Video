// Personal video (no branding): a still photo brought to life locally. The man in the white kopiah is cut out
// (rembg, on-device) into body + head layers over the photo; gentle parallax, breathing and sway, a greeting nod,
// a "Hello!" speech bubble and a local Kokoro voice saying hello. Renders locally with HyperFrames + FFmpeg.
// Media in src/ (git-ignored, personal): bg.jpg, body.png, head.png, hello.wav.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hyperframes, render } from "../../lib/hyperframes.mjs";
import { ROOT, run, log } from "../../lib/util.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920, TOTAL = 7, HELLO = 1.75;
const PIV = "554px 749px"; // neck, where the head layer pivots

const js = `
  tl.fromTo("#fade", { opacity: 1 }, { opacity: 0, duration: 0.9, ease: "sine.out" }, 0);
  tl.fromTo("#bg", { scale: 1.08, x: -10 }, { scale: 1.01, x: 14, duration: ${TOTAL}, ease: "none" }, 0);
  tl.fromTo("#rig", { scale: 1.05, x: 12 }, { scale: 1.0, x: -14, duration: ${TOTAL}, ease: "none" }, 0);
  tl.to("#body", { keyframes: [{ scaleY: 1.012, rotation: 0.5, duration: 1.6, ease: "sine.inOut" }, { scaleY: 1, rotation: -0.3, duration: 1.6, ease: "sine.inOut" }, { scaleY: 1.012, rotation: 0.4, duration: 1.6, ease: "sine.inOut" }, { scaleY: 1, rotation: 0, duration: 1.6, ease: "sine.inOut" }] }, 0.2);
  // greeting: turn a touch toward camera, two friendly nods, settle; a second nod later
  tl.to("#head", { rotation: -3.5, x: 8, duration: 0.45, ease: "power2.out" }, 1.2);
  tl.to("#head", { keyframes: [{ y: 10, rotation: -2, duration: 0.16, ease: "sine.inOut" }, { y: 0, rotation: -3.5, duration: 0.18, ease: "sine.inOut" }, { y: 9, rotation: -2, duration: 0.16, ease: "sine.inOut" }, { y: 0, rotation: -3.5, duration: 0.2, ease: "sine.out" }] }, ${HELLO});
  tl.to("#head", { keyframes: [{ rotation: -2, x: 4, duration: 0.6, ease: "sine.inOut" }, { y: 7, rotation: -4, x: 8, duration: 0.2, ease: "sine.inOut" }, { y: 0, rotation: -3, duration: 0.3, ease: "sine.out" }] }, 4.2);
  // speech bubble + wave
  tl.fromTo("#bub", { scale: 0, rotation: -12, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: "back.out(2.2)", immediateRender: false }, ${HELLO - 0.1});
  tl.to("#wave", { keyframes: [{ rotation: 22, duration: 0.18 }, { rotation: -10, duration: 0.18 }, { rotation: 22, duration: 0.18 }, { rotation: -10, duration: 0.18 }, { rotation: 14, duration: 0.18 }, { rotation: 0, duration: 0.2 }], ease: "sine.inOut" }, ${HELLO + 0.2});
  tl.to("#bub", { y: -10, duration: 1.2, yoyo: true, repeat: 2, ease: "sine.inOut" }, ${HELLO + 0.6});
  tl.fromTo(".ml", { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 0.9, duration: 0.25, stagger: 0.07, ease: "power2.out", immediateRender: false }, ${HELLO});
  tl.to(".ml", { opacity: 0, duration: 0.35, stagger: 0.05 }, ${HELLO + 0.8});
  tl.to("#fadeOut", { opacity: 1, duration: 0.7, ease: "sine.in" }, ${TOTAL - 0.7});`;

const css = `
@font-face{font-family:"Emo";src:url(assets/emoji.ttf) format("truetype")}
@font-face{font-family:"InterX";font-weight:800;src:url(assets/inter-800.woff2) format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
#root{position:relative;width:100%;height:100%;overflow:hidden}
.lay{position:absolute;inset:0;width:100%;height:100%}
#body{transform-origin:540px 1920px}
#head{transform-origin:${PIV}}
#bub{position:absolute;left:330px;top:120px;padding:34px 54px;background:#fff;border-radius:70px;box-shadow:0 14px 40px rgba(0,0,0,.22);transform-origin:45% 100%;opacity:0;display:flex;align-items:center;gap:18px;font-family:InterX,sans-serif;font-weight:800;font-size:104px;color:#151515;white-space:nowrap}
#bub::after{content:"";position:absolute;left:230px;bottom:-40px;border-width:44px 24px 0 24px;border-style:solid;border-color:#fff transparent transparent transparent;transform:skewX(-18deg)}
#wave{display:inline-block;font-family:Emo,sans-serif;font-size:96px;transform-origin:70% 90%}
.ml{position:absolute;height:8px;border-radius:4px;background:#fff;transform-origin:0 50%;opacity:0;box-shadow:0 2px 8px rgba(0,0,0,.25)}
#fade,#fadeOut{position:absolute;inset:0;background:#000}
#fadeOut{opacity:0}`;

const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/gsap.min.js"></script><style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
  <img id="bg" class="lay" src="assets/bg_clean.jpg" alt=""/>
  <div id="rig" class="lay"><div id="body" class="lay"><img class="lay" src="assets/body_nohead.png" alt=""/><img id="head" class="lay" src="assets/head.png" alt=""/></div></div>
  <div class="ml" style="left:800px;top:520px;width:70px;rotate:-28deg"></div>
  <div class="ml" style="left:820px;top:580px;width:84px;rotate:-6deg"></div>
  <div class="ml" style="left:806px;top:646px;width:66px;rotate:18deg"></div>
  <div id="bub">Hello! <span id="wave">👋</span></div>
  <div id="fade"></div><div id="fadeOut"></div>
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  ${js}
  window.__timelines["main"] = tl;
  tl.seek(0);
</script></body></html>`;

const bd = path.join(here, "build"), A = path.join(bd, "assets"), S = path.join(here, "src");
fs.rmSync(bd, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
fs.writeFileSync(path.join(bd, "index.html"), html);
const cp = (p, to) => fs.copyFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p), path.join(A, to));
cp("node_modules/gsap/dist/gsap.min.js", "gsap.min.js");
cp("node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2", "inter-800.woff2");
cp("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", "emoji.ttf");
for (const f of ["bg_clean.jpg", "body_nohead.png", "head.png"]) cp(path.join(S, f), f);
fs.writeFileSync(path.join(bd, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(bd, "meta.json"), JSON.stringify({ id: "hello-anim", name: "hello" }, null, 2));
await hyperframes(["lint"], { cwd: bd });
if (process.argv.includes("--skip-render")) process.exit(0);

const out = path.join(here, "out"), raw = path.join(here, "raw.mp4"), mp4 = path.join(out, "hello.mp4");
fs.mkdirSync(out, { recursive: true });
await render(bd, raw, { quality: "looks", fps: 30 });
const ms = Math.round(HELLO * 1000);
const filter = `[1:a]adelay=${ms}|${ms},apad,atrim=0:${TOTAL},loudnorm=I=-14:TP=-1.5[v];[2:a][v]amix=inputs=2:normalize=0:duration=first[a]`;
await run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-i", path.join(S, "hello.wav"), "-f", "lavfi", "-t", String(TOTAL), "-i", "anullsrc=r=48000:cl=stereo",
  "-filter_complex", filter, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(TOTAL), "-movflags", "+faststart", mp4]);
log("RENDER COMPLETE " + path.relative(ROOT, mp4));

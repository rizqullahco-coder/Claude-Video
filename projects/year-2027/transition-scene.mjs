// The 2026 → 2027 transition, shared by the 60 s video's finale and the standalone clip.
// Silver "2026" rises in, a shine runs across it, the 6 lifts away and greys out (as in the reference),
// then the white 7 slams up on the drop with echo layers, a flash, a shockwave, sparks and a shake.
// Times are absolute seconds on the parent timeline: F0 = scene start, LIFT = 6 starts lifting,
// DROP = the 7 lands, END = scene end.
export function transitionScene({ F0, LIFT, DROP, END, track = 4, caption = "To a better <em>2027.</em>", side = "BISMILLAH" }) {
  const f = (x) => (+x).toFixed(3);
  const js = [];
  const T = (x) => js.push(x);
  // deterministic sparks
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sparks = Array.from({ length: 44 }, (_, i) => {
    const a = (i / 44) * Math.PI * 2 + (rnd() - 0.5) * 0.3, d = 260 + rnd() * 380, s = 4 + rnd() * 9;
    const c = ["#ffffff", "#e6e6e6", "#bdbdbd", "#e8c27a"][i % 4];
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s, c };
  });
  const html = `<div id="tx" class="clip tx" data-start="${f(F0)}" data-duration="${f(END - F0)}" data-track-index="${track}">
  <div class="tx-glow" id="txGlow"></div>
  <div class="tx-line" id="txLine"></div>
  <div class="tx-yr" id="txYr">
    ${["2", "0", "2"].map((d, i) => `<span class="tx-dg" id="txd${i}"><span class="tx-sil">${d}</span></span>`).join("")}
    <span class="tx-slot">
      <span class="tx-six" id="tx6"><span class="tx-g6">6</span><span class="tx-gr6">6</span><span class="tx-sil">6</span></span>
      <span class="tx-sev" id="tx7">
        <span class="tx-e tx-e2" id="tx7e2">7</span><span class="tx-e tx-e1" id="tx7e1">7</span><span class="tx-w7">7</span>
        <span class="tx-vt" id="txVt">${side}</span>
      </span>
      <span class="tx-ring" id="txRing"></span>
      <span class="tx-sparks">${sparks.map((p, i) => `<i id="txs${i}" style="width:${p.s.toFixed(1)}px;height:${p.s.toFixed(1)}px;background:${p.c}"></i>`).join("")}</span>
    </span>
  </div>
  <div class="tx-cap" id="txCap">${caption}</div>
  <div class="tx-flash" id="txFlash"></div>
</div>\n`;
  // 1. light line opens the frame, glow wakes up
  T(`tl.fromTo("#txLine", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.8, ease: "expo.out" }, ${f(F0)}); tl.to("#txLine", { opacity: 0, duration: 0.6 }, ${f(F0 + 0.7)});`);
  T(`tl.fromTo("#txGlow", { opacity: 0, scale: 0.8 }, { opacity: 0.55, scale: 1, duration: 1.6, ease: "sine.out" }, ${f(F0)});`);
  // 2. 2026 rises in, blurred to sharp
  T(`tl.fromTo("#txd0, #txd1, #txd2, #tx6", { y: 160, opacity: 0, filter: "blur(14px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, stagger: 0.13, ease: "power4.out" }, ${f(F0 + 0.25)});`);
  T(`tl.fromTo("#txYr", { scale: 1.08 }, { scale: 1, duration: ${f(DROP - F0)}, ease: "sine.out" }, ${f(F0)});`);
  // 3. shine sweeps across the silver
  T(`tl.fromTo("#tx .tx-sil", { backgroundPosition: "100% 50%" }, { backgroundPosition: "0% 50%", duration: 1.4, ease: "power2.inOut" }, ${f(F0 + 1.3)});`);
  // 4. tension: the 6 shivers, then lifts away and greys out
  T(`tl.to("#tx6", { keyframes: [{ x: -3, duration: 0.05 }, { x: 3, duration: 0.05 }, { x: -2, duration: 0.05 }, { x: 0, duration: 0.05 }] }, ${f(LIFT - 0.25)});`);
  T(`tl.to("#tx6", { y: -330, x: 22, duration: 0.85, ease: "power3.inOut" }, ${f(LIFT)});`);
  T(`tl.to("#tx6 .tx-sil", { opacity: 0, duration: 0.5 }, ${f(LIFT + 0.15)}); tl.fromTo("#tx6 .tx-gr6, #tx6 .tx-g6", { opacity: 0 }, { immediateRender: false, opacity: 1, duration: 0.5 }, ${f(LIFT + 0.15)});`);
  T(`tl.fromTo("#tx6 .tx-g6", { x: 0, y: 0 }, { immediateRender: false, x: -16, y: 14, duration: 0.6, ease: "power2.out" }, ${f(LIFT + 0.3)});`);
  // 5. the 7 slams up and lands exactly on the drop
  T(`tl.fromTo("#tx7", { y: 640, opacity: 0 }, { immediateRender: false, y: 80, opacity: 1, duration: 0.55, ease: "power3.in" }, ${f(DROP - 0.55)});`);
  T(`tl.fromTo("#txFlash", { opacity: 0.85 }, { immediateRender: false, opacity: 0, duration: 0.7, ease: "power2.out" }, ${f(DROP)});`);
  T(`tl.fromTo("#txRing", { scale: 0.1, opacity: 0.9 }, { immediateRender: false, scale: 7, opacity: 0, duration: 1.1, ease: "expo.out" }, ${f(DROP)});`);
  sparks.forEach((p, i) => T(`tl.fromTo("#txs${i}", { x: 0, y: 0, opacity: 1, scale: 1 }, { immediateRender: false, x: ${p.x.toFixed(0)}, y: ${p.y.toFixed(0)}, opacity: 0, scale: 0.3, duration: ${(1 + (i % 5) * 0.12).toFixed(2)}, ease: "expo.out" }, ${f(DROP)});`));
  T(`tl.to("#txYr", { keyframes: [{ x: -12, y: 8, duration: 0.05 }, { x: 10, y: -6, duration: 0.05 }, { x: -6, y: 4, duration: 0.05 }, { x: 3, y: -2, duration: 0.05 }, { x: 0, y: 0, duration: 0.08 }] }, ${f(DROP)});`);
  T(`tl.to("#txGlow", { opacity: 1, scale: 1.25, duration: 0.25 }, ${f(DROP)}); tl.to("#txGlow", { opacity: 0.45, scale: 1, duration: 1.6 }, ${f(DROP + 0.25)});`);
  // 6. echo layers slide out from behind the 7, like the reference
  T(`tl.fromTo("#tx7e1", { x: 0, y: 0, opacity: 0 }, { immediateRender: false, x: 22, y: -18, opacity: 1, duration: 0.5, ease: "power3.out" }, ${f(DROP + 0.05)});`);
  T(`tl.fromTo("#tx7e2", { x: 0, y: 0, opacity: 0 }, { immediateRender: false, x: 44, y: -36, opacity: 1, duration: 0.6, ease: "power3.out" }, ${f(DROP + 0.15)});`);
  // 7. the grey 6 drifts on, the side word and caption arrive
  T(`tl.to("#tx6", { y: -350, duration: ${f(END - DROP - 1)}, ease: "none" }, ${f(DROP + 0.6)});`);
  T(`tl.fromTo("#txVt", { opacity: 0, clipPath: "inset(100% 0 0 0)" }, { immediateRender: false, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 0.9, ease: "power2.out" }, ${f(DROP + 0.9)});`);
  T(`tl.fromTo("#txCap", { opacity: 0, y: 26, scale: 1.08 }, { immediateRender: false, opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "power3.out" }, ${f(DROP + 1.85)});`);
  T(`tl.to("#tx .tx-sil", { backgroundPosition: "100% 50%", duration: 1.6, ease: "power2.inOut" }, ${f(DROP + 2.2)});`);
  T(`tl.to("#tx", { opacity: 0, duration: 0.8 }, ${f(END - 0.8)});`);

  const css = `
.tx{background:#000;overflow:hidden}
.tx-glow{position:absolute;left:50%;top:880px;width:1100px;height:900px;margin:-450px 0 0 -550px;border-radius:50%;background:radial-gradient(closest-side,rgba(205,205,215,.22),rgba(205,205,215,.06) 55%,rgba(0,0,0,0));opacity:0}
.tx-line{position:absolute;left:60px;right:60px;top:925px;height:2px;background:linear-gradient(90deg,transparent,#fff,transparent);transform-origin:50% 50%}
.tx-yr{position:absolute;left:0;right:0;top:760px;display:flex;justify-content:center;font-family:Anton,sans-serif;font-size:330px;line-height:1;transform-origin:50% 50%}
.tx-dg,.tx-six{position:relative;display:inline-block}
.tx-sil{display:block;color:transparent;background:linear-gradient(100deg,#5e5e5e 0%,#cfcfcf 18%,#8d8d8d 30%,#f4f4f4 42%,#9a9a9a 55%,#e2e2e2 70%,#6c6c6c 100%);background-size:300% 100%;background-position:100% 50%;-webkit-background-clip:text;background-clip:text}
.tx-slot{position:relative;display:inline-block;width:.5em;margin-left:.04em}
.tx-six{position:absolute;left:0;top:0}
.tx-g6,.tx-gr6{position:absolute;left:0;top:0;opacity:0}
.tx-g6{color:#3a3a3a} .tx-gr6{color:#7d7d7d}
.tx-sev{position:absolute;left:-.02em;top:0;opacity:0}
.tx-w7{position:relative;display:block;color:#fff}
.tx-e{position:absolute;left:0;top:0;opacity:0} .tx-e1{color:#d6d6d6} .tx-e2{color:#8f8f8f}
.tx-vt{position:absolute;left:.56em;top:.3em;font-family:Inter,sans-serif;font-weight:500;font-size:26px;letter-spacing:.32em;color:#e8c27a;writing-mode:vertical-rl;transform:rotate(180deg);opacity:0}
.tx-ring{position:absolute;left:.25em;top:.75em;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(255,255,255,.85);box-shadow:0 0 30px rgba(255,255,255,.5);opacity:0}
.tx-sparks{position:absolute;left:.25em;top:.75em;width:0;height:0}
.tx-sparks i{position:absolute;left:0;top:0;border-radius:50%;opacity:0;box-shadow:0 0 10px rgba(255,255,255,.7)}
.tx-cap{position:absolute;left:0;right:0;top:1330px;text-align:center;font-family:SerifR,serif;font-size:64px;color:#f6f1e8;opacity:0}
.tx-cap em{font-family:Serif,serif;font-style:italic;font-weight:600;color:#e8c27a}
.tx-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}`;
  return { html, js, css };
}

// Home page only: hero entrance, the resizable "Limits." frame, the swinging badge, the statement that lights up on scroll.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- frame: drag the round corner (or use arrow keys) to resize the word ---------- */
const frame = $("frame"), grip = $("frameGrip"), sizeTag = $("frameSize");
let scale = 1;
function maxScale() { // never let the word run off the screen
  const r = frame.getBoundingClientRect();
  return Math.max(1, (innerWidth - 30 - r.left) / (r.width / scale));
}
function setScale(s) {
  scale = clamp(s, 0.5, Math.min(1.9, maxScale()));
  frame.style.setProperty("--s", scale.toFixed(3));
  sizeTag.textContent = `${frame.offsetWidth} × ${frame.offsetHeight}`;
}
function glide(from, to, ms) {
  const t0 = performance.now();
  const step = (t) => {
    const k = clamp((t - t0) / ms, 0, 1), c = 1.9;
    const e = 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; // overshoots a little, then settles
    setScale(from + (to - from) * e);
    if (k < 1 && !frame.classList.contains("is-used")) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
setScale(1);
let drag = null;
grip.addEventListener("pointerdown", (e) => {
  frame.classList.add("is-used");
  drag = { x: e.clientX, y: e.clientY, w: frame.offsetWidth, h: frame.offsetHeight, s: scale };
  grip.setPointerCapture(e.pointerId);
  e.preventDefault();
});
grip.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const gain = ((e.clientX - drag.x) / drag.w + (drag.y - e.clientY) / drag.h) / 2;
  setScale(drag.s * (1 + gain));
});
["pointerup", "pointercancel"].forEach((n) => grip.addEventListener(n, () => (drag = null)));
grip.addEventListener("keydown", (e) => {
  const d = { ArrowUp: 0.08, ArrowRight: 0.08, ArrowDown: -0.08, ArrowLeft: -0.08 }[e.key];
  if (!d) return;
  e.preventDefault(); frame.classList.add("is-used"); setScale(scale + d);
});
addEventListener("resize", () => setScale(scale));
document.fonts.ready.then(() => setScale(scale));

/* ---------- entrance: waits for the loader ---------- */
const loader = $("loader");
if (!calm && !loader.classList.contains("is-done")) {
  document.body.classList.add("pre");
  const go = () => { document.body.classList.remove("pre"); setTimeout(() => glide(0.55, 1, 1100), 700); };
  new MutationObserver((_, o) => { if (loader.classList.contains("is-done")) { o.disconnect(); go(); } }).observe(loader, { attributes: true });
}

/* ---------- badge: a pendulum you can grab; scrolling also sets it moving ---------- */
const badge = $("badge");
let angle = 0, spin = 0, held = null, lastY = scrollY;
badge.addEventListener("pointerdown", (e) => { held = { x: e.clientX, a: angle }; badge.setPointerCapture(e.pointerId); });
badge.addEventListener("pointermove", (e) => {
  if (!held) return;
  const next = clamp(held.a - (e.clientX - held.x) * 0.12, -38, 38);
  spin = (next - angle) * 20; angle = next;
});
["pointerup", "pointercancel"].forEach((n) => badge.addEventListener(n, () => (held = null)));

/* ---------- statement: words light up as they pass the middle of the screen ---------- */
const say = $("say");
const words = say.textContent.trim().split(/\s+/).map((w) => Object.assign(document.createElement("span"), { textContent: w }));
say.replaceChildren(...words.flatMap((w) => [w, " "]));

const big = document.querySelector(".poster__big"), me = document.querySelector(".poster__me");
let mx = 0, px = 0, prev = performance.now();
if (matchMedia("(pointer: fine)").matches) addEventListener("pointermove", (e) => (mx = e.clientX / innerWidth - 0.5), { passive: true });

function loop(now) {
  const dt = Math.min(0.04, (now - prev) / 1000); prev = now;
  const y = scrollY, vh = innerHeight;
  if (y < vh) { // depth: headline and portrait slide apart
    px += (mx - px) * 0.07;
    big.style.transform = `translate(${(px * 26).toFixed(1)}px, ${(y * 0.28).toFixed(1)}px)`;
    me.style.transform = `translate(${(px * -22).toFixed(1)}px, 0)`; // no vertical shift: the tape must keep covering its lower edge
  }
  if (!held) {
    spin += clamp((y - lastY) * 0.5, -14, 14) * dt * 14;
    spin += (-angle * 16 - spin * 1.1) * dt; angle += spin * dt;
  }
  lastY = y;
  badge.style.transform = `rotate(${angle.toFixed(2)}deg)`;
  const r = say.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    const lit = clamp((vh * 0.92 - r.top) / (vh * 0.5), 0, 1) * (words.length + 4);
    words.forEach((w, i) => w.style.setProperty("--o", clamp(lit - i, 0.22, 1).toFixed(2)));
  }
  requestAnimationFrame(loop);
}
if (!calm) requestAnimationFrame(loop);

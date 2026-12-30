/* Hover tilt and reveal-on-scroll for elements React has drawn */
/** Light 3D tilt for any .tilt element. */
export function wireTilt() {
  if (matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(6px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
}

/** Reveal-on-scroll for .reveal elements and meter bars. */
export function wireReveal() {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("is-in")), { threshold: 0.2 });
  document.querySelectorAll(".reveal, .meters, .skills").forEach((el) => io.observe(el));
}

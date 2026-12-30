/* 3D engine for the inner pages (about, services, work, reviews, contact).
   One shared stage — renderer, stars, lights, scroll + mouse camera — and one scene builder per page. */
import * as THREE from "three";
import { createFX } from "./fx.js?v=6";
import { A, small, NET, PROJECTS, SCHOOL_PROTOS, FLYERS, SERVICES, REVIEWS, EXPERIENCE, EDUCATION, CONTACT, categoryOf } from "./data.js?v=8";
import { SIZES } from "./sizes.js?v=1";
import { renderAll, wireTilt, wireReveal, wireMailForms, userReviews, addUserReview, renderUserReviews } from "./ui.js?v=12";

const PAGE = document.body.dataset.page;
renderAll();

/* ---------------------------------------------------------------
   STAGE
---------------------------------------------------------------- */
const isMobile = matchMedia("(max-width: 900px)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const speed = reduced ? 0.2 : 1;
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100b20);
scene.fog = new THREE.Fog(0x100b20, 16, 58);
const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 12);
scene.add(new THREE.AmbientLight(0xe9dcff, 0.3));
const amberLight = new THREE.PointLight(0xd8b4fe, 70, 45);
const indigoLight = new THREE.PointLight(0x8b5cf6, 70, 45);
scene.add(amberLight, indigoLight);
const fx = createFX({ renderer, scene, camera, isMobile, reduced, lights: [amberLight, indigoLight] });

const texLoader = new THREE.TextureLoader();
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const clickables = [];

// starfield
{
  const n = isMobile ? 1400 : 3000, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 140;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 140;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe6d3ff, size: 0.09, transparent: true, opacity: 0.7, depthWrite: false })));
}

/* ---------------------------------------------------------------
   HELPERS
---------------------------------------------------------------- */
function roundedRectGeo(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return g;
}
function coverTexture(url, aspect) {
  const t = texLoader.load(url, () => {
    const ia = t.image.width / t.image.height;
    if (ia < aspect) { t.repeat.set(1, ia / aspect); t.offset.set(0, 1 - t.repeat.y); }
    else { t.repeat.set(aspect / ia, 1); t.offset.set((1 - t.repeat.x) / 2, 0); }
    t.needsUpdate = true;
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
/** A framed picture card, visible (and clickable) from both sides. */
function makeCard(item, w, h, border = 0xd8b4fe) {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(roundedRectGeo(w + 0.1, h + 0.1, 0.16), new THREE.MeshBasicMaterial({ color: border, transparent: true, opacity: 0.3, side: THREE.DoubleSide }));
  frame.position.z = -0.01;
  const mat = new THREE.MeshBasicMaterial({ map: coverTexture(small(item), w / h), toneMapped: false, transparent: true });
  const img = new THREE.Mesh(roundedRectGeo(w, h, 0.12), mat);
  const back = new THREE.Mesh(img.geometry, mat);
  back.rotation.y = Math.PI; back.position.z = -0.02;
  img.userData = back.userData = { item, card: group };
  group.add(frame, img, back);
  group.userData = { hover: 0, mat, frame, item };
  clickables.push(img, back);
  return group;
}
function starShape(ro, ri) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? ri : ro, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return sh;
}
const glow = (color, emissive = 0.4, extra = {}) => new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: emissive, metalness: 0.35, roughness: 0.2, clearcoat: 1, ...extra });
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;

/* ---------------------------------------------------------------
   SCROLL + POINTER
---------------------------------------------------------------- */
let scrollP = 0, scrollEase = 0;
const readP = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1);
const pointer = new THREE.Vector2(9, 9), mouse = { x: 0, y: 0 };
addEventListener("pointermove", (e) => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  mouse.x = pointer.x; mouse.y = pointer.y;
  hoverTag.style.left = e.clientX + "px"; hoverTag.style.top = e.clientY + "px";
});
const hoverTag = document.getElementById("hoverTag");
const raycaster = new THREE.Raycaster();
const isOverUI = (el) => el.closest && el.closest("a, button, input, textarea, select, label, .glass, .nav, .menu, .lightbox, .title, .lede, .kicker, .stats, .worklist");

/* ---------------------------------------------------------------
   LIGHTBOX (work page)
---------------------------------------------------------------- */
const lb = document.getElementById("lightbox");
function openLightbox(item) {
  if (!lb) return;
  document.getElementById("lbImg").src = /^https?:/.test(item.img) ? item.img : A + item.img;
  document.getElementById("lbImg").alt = item.title;
  document.getElementById("lbRole").textContent = item.role;
  document.getElementById("lbTitle").textContent = item.title;
  document.getElementById("lbDesc").textContent = item.desc || "";
  document.getElementById("lbTools").textContent = item.tools || "";
  const live = document.getElementById("lbLive");
  live.hidden = !item.live;
  if (item.live) live.href = item.live;
  lb.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeLightbox() { if (lb) { lb.hidden = true; document.body.style.overflow = ""; } }
lb && lb.addEventListener("click", (e) => e.target.closest("[data-close]") && closeLightbox());
addEventListener("keydown", (e) => e.key === "Escape" && closeLightbox());
addEventListener("click", (e) => {
  if ((lb && !lb.hidden) || isOverUI(e.target)) return;
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(clickables, false).find((h) => h.object.visible && h.object.userData.item && h.object.material.opacity > 0.3);
  if (hit) openLightbox(hit.object.userData.item);
});

/* ---------------------------------------------------------------
   PAGE SCENES — each returns { update(t, p, k), camera(p) → {pos, look} }
---------------------------------------------------------------- */
const builders = {};

/* ABOUT — a creative-DNA helix you travel down, timeline orbs along it */
builders.about = () => {
  const root = new THREE.Group();
  root.position.x = isMobile ? 0 : 5.6;
  scene.add(root);
  const N = 90, H = 34, R = 2, TURNS = 5;
  const ball = new THREE.SphereGeometry(0.16, 18, 12);
  const sA = new THREE.InstancedMesh(ball, glow(0xd8b4fe, 0.7), N), sB = new THREE.InstancedMesh(ball, glow(0x8b5cf6, 0.8), N);
  const rungGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 6), rungMat = new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.3 });
  const m = new THREE.Matrix4();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), a = t * TURNS * Math.PI * 2, y = 4 - t * H;
    sA.setMatrixAt(i, m.makeTranslation(Math.cos(a) * R, y, Math.sin(a) * R));
    sB.setMatrixAt(i, m.makeTranslation(Math.cos(a + Math.PI) * R, y, Math.sin(a + Math.PI) * R));
    if (i % 2 === 0) {
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.y = y; rung.scale.y = R * 2; rung.rotation.set(0, -a, Math.PI / 2);
      root.add(rung);
    }
  }
  root.add(sA, sB);
  // timeline orbs: experience (amber) then education (indigo), each with a label sprite
  const events = [...EXPERIENCE.map((e) => [e.when, e.role, 0xd8b4fe]), ...EDUCATION.map((e) => [e.when, e.title, 0xb794fc])];
  const orbs = events.map(([when, title, color], i) => {
    const g = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), glow(color, 0.9, { flatShading: true }));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.015, 6, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }));
    g.add(orb, halo);
    const c = document.createElement("canvas"); c.width = 512; c.height = 128;
    const draw = () => {
      const x = c.getContext("2d"); x.clearRect(0, 0, 512, 128);
      x.fillStyle = color === 0xd8b4fe ? "#D8B4FE" : "#B794FC"; x.font = "600 26px 'JetBrains Mono', monospace"; x.fillText(when.toUpperCase(), 8, 40);
      x.fillStyle = "#F8F7FF"; x.font = "600 34px 'Inter', sans-serif";
      x.fillText(title.length > 30 ? title.slice(0, 29) + "…" : title, 8, 92);
      tex.needsUpdate = true;
    };
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    draw(); document.fonts && document.fonts.ready.then(draw);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    label.scale.set(4, 1, 1); label.center.set(0, 0.5); label.position.x = 1;
    g.add(label);
    g.position.set(0, -2 - i * 4.6, 0);
    g.userData = { orb, halo, i };
    root.add(g);
    return g;
  });
  return {
    update(t, p) {
      root.rotation.y = t * 0.15 * speed;
      orbs.forEach((g) => {
        g.rotation.y = -root.rotation.y; // labels stay readable
        g.userData.orb.rotation.set(t * 0.6, t * 0.8, 0);
        g.userData.halo.rotation.set(Math.PI / 2 + Math.sin(t + g.userData.i) * 0.3, 0, t);
      });
    },
    camera(p) {
      const y = lerp(1, -28, p);
      return { pos: [isMobile ? 0 : 0.5, y + 1.2, 13], look: [isMobile ? 0 : 2.2, y - 0.6, 0] };
    },
  };
};

/* SERVICES — crystals orbit a core, then four portal rings for the process */
builders.services = () => {
  const root = new THREE.Group();
  root.position.set(isMobile ? 0 : 6.4, 0.4, -3);
  scene.add(root);
  const shapes = {
    uiux: () => new THREE.BoxGeometry(1.1, 1.9, 0.16), graphic: () => new THREE.TorusKnotGeometry(0.5, 0.17, 160, 18),
    web: () => new THREE.IcosahedronGeometry(0.85, 0), video: () => new THREE.ConeGeometry(0.8, 1.25, 3), frontend: () => new THREE.OctahedronGeometry(0.92, 0),
  };
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), new THREE.MeshPhysicalMaterial({ color: 0x21143a, emissive: 0x8b5cf6, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.15, clearcoat: 1, iridescence: 1 }));
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.012, 6, 180), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.4 }));
  orbit.rotation.x = Math.PI / 2;
  root.add(core, orbit);
  const items = SERVICES.map((sv, i) => {
    const g = new THREE.Group(), geo = shapes[sv.key]();
    const mesh = new THREE.Mesh(geo, glow(sv.color, 0.35, { flatShading: true }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
    if (sv.key === "video") mesh.rotation.z = edges.rotation.z = -Math.PI / 2;
    g.add(mesh, edges);
    g.userData = { key: sv.key, a: (i / SERVICES.length) * Math.PI * 2, phase: i * 1.3, focus: 0 };
    root.add(g);
    return g;
  });
  let focus = null;
  document.querySelectorAll("[data-svc]").forEach((c) => {
    c.addEventListener("pointerenter", () => (focus = c.dataset.svc));
    c.addEventListener("pointerleave", () => (focus = null));
  });
  // process portals further down the z axis
  const portals = ["01", "02", "03", "04"].map((n, i) => {
    const g = new THREE.Group();
    const color = [0xd8b4fe, 0xa77bfa, 0x8b5cf6, 0xf8f7ff][i];
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 16, 120), glow(color, 0.9));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.015, 6, 120), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#" + color.toString(16).padStart(6, "0"); x.font = "italic 700 150px 'Playfair Display', Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 128, 136);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85 }));
    num.scale.setScalar(1.6); num.position.set(2.9, 2.2, 0);
    g.add(ring, inner, num);
    g.position.set(isMobile ? 0 : 2, 0, -16 - i * 10);
    scene.add(g);
    return g;
  });
  return {
    update(t, p, k) {
      core.rotation.y = t * 0.3;
      items.forEach((g) => {
        const u = g.userData;
        u.focus += ((focus === u.key ? 1 : focus ? -0.35 : 0) - u.focus) * Math.min(1, k * 2);
        const a = u.a + t * 0.25 * speed;
        g.position.set(Math.cos(a) * 3.6, Math.sin(t + u.phase) * 0.5, Math.sin(a) * 3.6);
        g.scale.setScalar(1 + u.focus * 0.6);
        g.rotation.set(t * 0.5 + u.phase, t * 0.7 * speed, 0);
      });
      portals.forEach((g, i) => { g.rotation.z = t * 0.2 * (i % 2 ? -1 : 1); });
    },
    camera(p) {
      // first half: orbit the crystals; second half: fly through the process portals
      const a = smooth(p, 0.35, 0.95);
      const z = lerp(13, -50, a);
      return { pos: [lerp(0, isMobile ? 0 : 2, a), lerp(0.6, 0, a), z], look: [isMobile ? 0 : lerp(1.6, 2, a), 0, z - 12] };
    },
  };
};

/* WORK — a round gallery room: every project on the wall, filters re-arrange it */
builders.work = () => {
  const items = [...PROJECTS, ...SCHOOL_PROTOS, ...FLYERS].map((it) => ({ ...it, cat: categoryOf(it) }));
  const room = new THREE.Group();
  scene.add(room);
  const CW = isMobile ? 1.9 : 2.3, CH = CW * 0.72, GAP = 0.42, R = ((isMobile ? 14 : 18) * (CW + 0.5)) / (Math.PI * 2);
  // every picture keeps its own width : height. Only a very long page (taller than 1:2) shows its top part; the popup has all of it.
  const ratioOf = (it) => { const z = SIZES[it.thumb]; return z ? Math.max(0.5, z[0] / z[1]) : CW / CH; };
  const floor = new THREE.Mesh(new THREE.RingGeometry(R - 0.04, R + 0.04, 160), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2;
  room.add(floor);
  const cards = items.map((it) => {
    const c = makeCard(it, CH * ratioOf(it), CH, it.cat === "Graphic Projects" ? 0xd8b4fe : 0x8b5cf6);
    c.userData.target = new THREE.Vector3(); c.userData.show = 1; c.userData.vis = 0;
    room.add(c);
    return c;
  });
  const countEl = document.getElementById("workCount");
  let rows = 1;
  function layout(filter) {
    const shown = [];
    cards.forEach((c) => {
      const on = filter === "All" || c.userData.item.cat === filter;
      c.userData.show = on ? 1 : 0;
      if (on) shown.push(c);
    });
    // same height, own width: fill each ring until it is full, then start the next one below
    const arc = (c) => 2 * Math.asin((CH * ratioOf(c.userData.item)) / (2 * R)), gap = GAP / R;
    const rings = [[]];
    let used = 0;
    shown.forEach((c) => {
      const need = arc(c) + gap;
      if (used + need > Math.PI * 2) { rings.push([]); used = 0; }
      rings[rings.length - 1].push(c); used += need;
    });
    rings.forEach((ring, row) => {
      const total = ring.reduce((n, c) => n + arc(c), 0);
      const g = row < rings.length - 1 ? (Math.PI * 2 - total) / ring.length : gap; // full rings share the leftover space
      let a = row * 0.17;
      ring.forEach((c) => {
        const mid = a + arc(c) / 2;
        c.userData.target.set(Math.sin(mid) * R, -row * (CH + 0.6), Math.cos(mid) * R);
        a += arc(c) + g;
      });
    });
    rows = rings.length;
    countEl.textContent = shown.length + " projects";
    floor.position.y = -(rows - 1) * (CH + 0.6) - CH / 2 - 0.5;
  }
  layout("All");
  cards.forEach((c) => c.position.copy(c.userData.target));
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("is-on", x === b));
    layout(b.dataset.filter);
  }));
  // HTML list of every project (works without WebGL too)
  document.getElementById("workList").innerHTML = items.map((it, i) => `
    <button class="wl glass" data-i="${i}">
      <img src="${small(it)}" alt="" loading="lazy" style="aspect-ratio:${ratioOf(it).toFixed(4)}" />
      <span class="mono">${it.cat}</span><strong>${it.title}</strong>
    </button>`).join("");
  document.getElementById("workList").addEventListener("click", (e) => {
    const b = e.target.closest(".wl");
    if (b) openLightbox(items[+b.dataset.i]);
  });
  // drag to turn the room
  const roomCentre = new THREE.Vector3();
  let drag = null, spin = 0, spinVel = 0;
  addEventListener("pointerdown", (e) => { if (!isOverUI(e.target)) drag = e.clientX; });
  addEventListener("pointerup", () => (drag = null));
  addEventListener("pointermove", (e) => { if (drag !== null) { spinVel = (e.clientX - drag) * 0.004; drag = e.clientX; } });
  const nowT = document.getElementById("workNowTitle"), nowR = document.getElementById("workNowRole");
  return {
    update(t, p, k, hit) {
      spin += spinVel; spinVel *= 0.92;
      room.rotation.y = spin + p * Math.PI * 2.2 + t * 0.02 * speed;
      cards.forEach((c) => {
        const u = c.userData;
        c.position.lerp(u.target, Math.min(1, k * 1.4));
        u.vis += (u.show - u.vis) * Math.min(1, k * 2);
        c.visible = u.vis > 0.02;
        u.mat.opacity = u.vis; u.frame.material.opacity = 0.3 * u.vis;
        const hov = hit && hit.object.userData.card === c ? 1 : 0;
        u.hover += (hov - u.hover) * Math.min(1, k * 2);
        c.scale.setScalar((0.6 + 0.4 * u.vis) * (1 + u.hover * 0.12));
        c.lookAt(0, c.position.y, 0); // face the centre of the room
      });
      if (hit && hit.object.userData.item) { nowT.textContent = hit.object.userData.item.title; nowR.textContent = hit.object.userData.item.role; }
    },
    camera(p) {
      const y = lerp(0.4, -(rows - 1) * (CH + 0.6), smooth(p, 0.05, 0.75));
      return { pos: [0, y + 0.6, 0.01], look: [0, y - 0.2, -10] };
    },
    floor: () => ({ y: floor.position.y - 0.05, focus: roomCentre }), // the gallery's own floor, below the last row
  };
};

/* REVIEWS — a golden star with review bubbles orbiting; new reviews join the orbit */
builders.reviews = () => {
  const root = new THREE.Group();
  root.position.set(isMobile ? 0 : 6, 0, -2);
  scene.add(root);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0x8b5cf6, emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.22 });
  const big = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(1.4, 0.6), { depth: 0.4, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3 }), gold);
  big.geometry.center();
  root.add(big);
  const small = new THREE.ExtrudeGeometry(starShape(0.28, 0.12), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 });
  small.center();
  const starRing = new THREE.Group();
  starRing.rotation.set(0.5, 0, 0.3);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(small, gold), a = (i / 5) * Math.PI * 2;
    s.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2);
    starRing.add(s);
  }
  root.add(starRing);
  function bubbleTex(r) {
    const c = document.createElement("canvas"); c.width = 640; c.height = 400;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const draw = () => {
      const g = c.getContext("2d"); g.clearRect(0, 0, 640, 400);
      const gr = g.createLinearGradient(0, 0, 640, 400); gr.addColorStop(0, "#2f1d54"); gr.addColorStop(1, "#150e2a");
      g.fillStyle = gr; g.beginPath(); g.roundRect(6, 6, 628, 388, 40); g.fill();
      g.lineWidth = 3; g.strokeStyle = "rgba(216,180,254,.55)"; g.stroke();
      g.fillStyle = "#D8B4FE"; g.font = "34px sans-serif"; g.fillText("★".repeat(r.stars), 40, 70);
      g.fillStyle = "#F8F7FF"; g.font = "600 27px 'Inter', sans-serif";
      let line = "", y = 122;
      for (const w of ("“" + r.text + "”").split(" ")) {
        if (g.measureText(line + w).width > 560) { g.fillText(line, 40, y); line = ""; y += 38; if (y > 310) break; }
        line += w + " ";
      }
      if (y <= 310) g.fillText(line, 40, y);
      g.fillStyle = "#D8B4FE"; g.font = "700 22px 'JetBrains Mono', monospace"; g.fillText(String(r.who).toUpperCase().slice(0, 34), 40, 356);
      t.needsUpdate = true;
    };
    draw(); document.fonts && document.fonts.ready.then(draw);
    return t;
  }
  const bubbles = [];
  const addBubble = (r, fresh) => {
    const b = new THREE.Mesh(roundedRectGeo(3.2, 2, 0.3), new THREE.MeshBasicMaterial({ map: bubbleTex(r), transparent: true, toneMapped: false }));
    b.userData = { born: fresh ? clock.elapsedTime : -99 };
    b.castShadow = true;
    root.add(b); bubbles.push(b);
  };
  REVIEWS.forEach((r) => addBubble(r));
  userReviews().slice(0, 5).forEach((r) => addBubble(r));
  // review form: save, list it, and launch a new bubble into the orbit
  const list = document.getElementById("userReviews"), countEl = document.getElementById("reviewCount");
  const refresh = () => { renderUserReviews(list); countEl.textContent = REVIEWS.length + userReviews().length; };
  refresh();
  document.getElementById("reviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const r = { who: d.who.trim(), what: d.what.trim(), text: d.text.trim(), stars: +d.stars };
    if (!r.who || !r.text) return;
    addUserReview(r); refresh(); addBubble(r, true); e.target.reset();
    scrollTo({ top: 0, behavior: "smooth" });
  });
  return {
    update(t) {
      big.rotation.y = t * 0.8 * speed;
      starRing.rotation.y = -t * 0.6 * speed;
      const n = bubbles.length, rad = 3.6 + Math.max(0, n - 4) * 0.35;
      bubbles.forEach((b, i) => {
        const a = (i / n) * Math.PI * 2 + t * 0.16 * speed;
        const grow = smooth(t - b.userData.born, 0, 1.2); // new reviews swell in from the star
        b.position.set(Math.cos(a) * rad * grow, Math.sin(t * 0.8 + i * 2) * 0.4 + ((i % 3) - 1) * 0.7, Math.sin(a) * rad * grow);
        b.scale.setScalar(0.2 + 0.8 * grow);
        b.lookAt(camera.position);
      });
    },
    camera(p) {
      return { pos: [lerp(0, isMobile ? 0 : 1.5, p), lerp(0.8, 3.5, p), lerp(12, 9, p)], look: [isMobile ? 0 : 2.2, 0, 0] };
    },
  };
};

/* CONTACT — a wireframe globe with a pin on Gurugram and a paper plane in orbit */
builders.contact = () => {
  const root = new THREE.Group();
  root.position.set(isMobile ? 0 : 5.6, 0, -1);
  scene.add(root);
  const globe = new THREE.Group();
  globe.rotation.z = 0.35;
  root.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 48, 48), new THREE.MeshPhysicalMaterial({ color: 0x1a1033, emissive: 0x3a2170, emissiveIntensity: 0.25, metalness: 0.3, roughness: 0.5, transparent: true, opacity: 0.92 })));
  globe.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(2.64, 24, 16)), new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.35 })));
  // dotted continents feel: random points on the surface
  {
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 2.66, s = Math.sqrt(1 - u * u);
      pos[i * 3] = r * s * Math.cos(th); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * s * Math.sin(th);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    globe.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd8b4fe, size: 0.045, transparent: true, opacity: 0.8 })));
  }
  // pin at Gurugram (28.49° N, 77.09° E)
  const lat = THREE.MathUtils.degToRad(28.49), lon = THREE.MathUtils.degToRad(77.09);
  const pinPos = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(2.66);
  const pin = new THREE.Group();
  pin.position.copy(pinPos);
  pin.lookAt(pinPos.clone().multiplyScalar(2));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), glow(0xd8b4fe, 1.2));
  head.position.z = 0.5;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), glow(0xd8b4fe, 0.8));
  stem.rotation.x = Math.PI / 2; stem.position.z = 0.25;
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 40), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, side: THREE.DoubleSide }));
  pin.add(head, stem, pulse);
  globe.add(pin);
  // paper plane
  const planeGeo = new THREE.BufferGeometry();
  planeGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.6, -0.42, 0, -0.4, 0, 0.06, -0.25, 0, 0, 0.6, 0, 0.06, -0.25, 0.42, 0, -0.4, 0, 0, 0.6, 0, -0.16, -0.3, 0, 0.06, -0.25], 3));
  planeGeo.computeVertexNormals();
  const plane = new THREE.Mesh(planeGeo, new THREE.MeshStandardMaterial({ color: 0xf8f7ff, emissive: 0x8b5cf6, emissiveIntensity: 0.3, side: THREE.DoubleSide, flatShading: true }));
  plane.scale.setScalar(0.9);
  root.add(plane);
  const trail = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.008, 6, 200), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.35 }));
  trail.rotation.x = Math.PI / 2.4;
  root.add(trail);
  let launch = -99; // sending the form makes the plane loop away
  document.getElementById("contactForm").addEventListener("submit", () => (launch = clock.elapsedTime));
  return {
    update(t) {
      globe.rotation.y = t * 0.12 * speed - 0.9;
      const s = (t * 1.6) % 1;
      pulse.scale.setScalar(1 + s * 3); pulse.material.opacity = 1 - s;
      const a = t * 0.5 * speed, boost = smooth(t - launch, 0, 0.6) * (1 - smooth(t - launch, 1.6, 2.6));
      const r = 3.7 + boost * 6;
      const p = new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 2) * 0.4 + boost * 3, Math.sin(a) * r).applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2.4 - Math.PI / 2);
      const ahead = new THREE.Vector3(Math.cos(a + 0.05) * r, Math.sin((a + 0.05) * 2) * 0.4 + boost * 3, Math.sin(a + 0.05) * r).applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2.4 - Math.PI / 2);
      plane.position.copy(p); plane.lookAt(ahead.add(root.position)); // lookAt wants a world point
    },
    camera(p) {
      return { pos: [lerp(0, isMobile ? 0 : 1, p), lerp(0.5, -1.5, p), lerp(12, 10.5, p)], look: [isMobile ? 0 : 2.6, lerp(0, -0.8, p), 0] };
    },
  };
};

/* ---------------------------------------------------------------
   RUN
---------------------------------------------------------------- */
const clock = new THREE.Clock();
const stage = (builders[PAGE] || builders.about)();
wireTilt();
wireReveal();
wireMailForms(CONTACT.email);

const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tP = new THREE.Vector3(), tL = new THREE.Vector3();
{ const c = stage.camera(0); camPos.set(...c.pos); camLook.set(...c.look); }
let hovered = null;
let sceneReady = false; // true once the 3D shaders are built
function tick() {
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime, k = 1 - Math.exp(-dt * 6);
  scrollP = readP();
  scrollEase += (scrollP - scrollEase) * k;
  const c = stage.camera(scrollEase);
  tP.set(...c.pos); tL.set(...c.look);
  tP.x += mouse.x * 0.5; tP.y += mouse.y * 0.3;
  camPos.lerp(tP, Math.min(1, k * 1.6)); camLook.lerp(tL, Math.min(1, k * 1.6));
  camera.position.copy(camPos); camera.lookAt(camLook);
  amberLight.position.set(camPos.x - 6, camPos.y + 4, camPos.z - 6);
  indigoLight.position.set(camPos.x + 7, camPos.y - 3, camPos.z - 10);

  raycaster.setFromCamera(pointer, camera);
  const hit = (!lb || lb.hidden) ? raycaster.intersectObjects(clickables, false).find((h) => h.object.visible && h.object.material.opacity > 0.3) : null;
  const obj = hit ? hit.object : null;
  if (obj !== hovered) {
    hovered = obj;
    hoverTag.textContent = obj ? obj.userData.item.title + "  ↗" : "";
    hoverTag.classList.toggle("is-on", !!obj);
    document.body.classList.toggle("is-pointer", !!obj);
  }
  stage.update(t, scrollEase, k, hit);
  const f = stage.floor ? stage.floor() : { y: PAGE === "about" ? camPos.y - 4.4 : -3.4, focus: camLook };
  if (sceneReady) fx.render(t, { floorY: f.y, focus: f.focus });
  requestAnimationFrame(tick);
}
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  fx.resize();
});
requestAnimationFrame(() => document.body.classList.add("is-ready"));
fx.wireShadows();
window.__fx = fx;
tick(); // the page itself runs from the first moment
fx.prepare().then(() => { sceneReady = true; });

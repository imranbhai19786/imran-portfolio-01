import * as THREE from "three";
import { createFX } from "./fx.js?v=6";
import { A, small, NET, PROJECTS, SCHOOL_PROTOS, FLYERS, TOOLS, SERVICES, REVIEWS } from "./data.js?v=8";
import { renderAll, wireTilt, wireReveal } from "./ui.js?v=12";

renderAll(); // fill the services / process / reviews / skills blocks before anything measures the page

/* ---------------------------------------------------------------
   RENDERER / SCENE
---------------------------------------------------------------- */
const isMobile = matchMedia("(max-width: 900px)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100b20);
scene.fog = new THREE.Fog(0x100b20, 18, 62);

const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 10);

scene.add(new THREE.AmbientLight(0xe9dcff, 0.3));
const amberLight = new THREE.PointLight(0xd8b4fe, 60, 40);
const indigoLight = new THREE.PointLight(0x8b5cf6, 60, 40);
scene.add(amberLight, indigoLight);
const fx = createFX({ renderer, scene, camera, isMobile, reduced, lights: [amberLight, indigoLight] });

/* ---------------------------------------------------------------
   LOADING
---------------------------------------------------------------- */
const manager = new THREE.LoadingManager();
const loaderEl = document.getElementById("loader");
manager.onProgress = (_u, done, total) => {
  const p = Math.round((done / total) * 100);
  document.getElementById("loaderBar").style.width = p + "%";
  document.getElementById("loaderPct").textContent = p + "%";
};
const finishLoading = () => {
  if (loaderEl.classList.contains("is-done")) return;
  document.getElementById("loaderBar").style.width = document.getElementById("loaderPct").textContent = "100%";
  loaderEl.classList.add("is-done");
};
setTimeout(finishLoading, 2500); // safety net: it normally leaves at the end of this file, and pictures fill in behind the open page
const texLoader = new THREE.TextureLoader(manager);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

/** Load a texture and crop it like CSS object-fit: cover (top-aligned) for a card of the given aspect. */
function coverTexture(url, aspect, onImage) {
  return texLoader.load(url, (t) => {
    const ia = t.image.width / t.image.height;
    if (onImage) { onImage(t, ia); return; } // caller sizes the card to the image instead of cropping
    if (ia < aspect) { t.repeat.set(1, ia / aspect); t.offset.set(0, 1 - t.repeat.y); }
    else { t.repeat.set(aspect / ia, 1); t.offset.set((1 - t.repeat.x) / 2, 0); }
    t.needsUpdate = true;
  }, undefined, () => {});
}

/* ---------------------------------------------------------------
   HELPERS
---------------------------------------------------------------- */
function roundedRectGeo(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return g;
}

const clickables = [];
/** A framed image card: border plate + image, with data attached for hover/click. */
function makeCard(item, w, h, { border = 0xd8b4fe, borderOpacity = 0.28, natural = false } = {}) {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(roundedRectGeo(w + 0.12, h + 0.12, 0.2),
    new THREE.MeshBasicMaterial({ color: border, transparent: true, opacity: borderOpacity, side: THREE.DoubleSide }));
  frame.position.z = -0.01;
  // natural: keep the image's own ratio (no crop), with the same area as a w × h card
  const onImage = natural ? (t, ia) => {
    const area = w * h, nw = Math.sqrt(area * ia), nh = Math.sqrt(area / ia);
    frame.geometry.dispose(); frame.geometry = roundedRectGeo(nw + 0.12, nh + 0.12, 0.2);
    img.geometry.dispose(); img.geometry = roundedRectGeo(nw, nh, 0.12); back.geometry = img.geometry;
    t.needsUpdate = true;
  } : undefined;
  const tex = coverTexture(small(item), w / h, onImage);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  const img = new THREE.Mesh(roundedRectGeo(w, h, 0.16), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  img.userData = { item, card: group };
  // back side: same picture, turned around so it reads correctly from behind
  const back = new THREE.Mesh(img.geometry, img.material);
  back.rotation.y = Math.PI; back.position.z = -0.02;
  back.userData = { ...img.userData, dir: -1 };
  group.add(frame, img, back);
  clickables.push(back);
  group.userData = { hover: 0, baseScale: 1 };
  clickables.push(img);
  return group;
}

function labelTexture(short, color) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, "#2f1d54"); grad.addColorStop(1, "#150e2a");
  g.fillStyle = grad;
  g.beginPath(); g.roundRect(14, 14, 228, 228, 56); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke();
  g.fillStyle = color;
  g.font = "700 104px 'Inter', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(short, 128, 136);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------------------------------------------------------
   GLOBAL STARFIELD
---------------------------------------------------------------- */
{
  const n = isMobile ? 1500 : 3200;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const a = new THREE.Color(0xd8b4fe), b = new THREE.Color(0x8b5cf6), w = new THREE.Color(0xe6d3ff);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 70;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 2] = 20 - Math.random() * 230;
    const c = Math.random() < 0.7 ? w : Math.random() < 0.5 ? a : b;
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false })));
}

/* ---------------------------------------------------------------
   01 HERO — glass emblem + floating project cards
---------------------------------------------------------------- */
const hero = new THREE.Group();
// the wheel of work turns behind the portrait (the portrait itself is HTML, see home.css)
hero.position.set(isMobile ? 0 : 3.1 * Math.min(1, innerWidth / innerHeight / 1.67), isMobile ? 0 : 0.5, -1);
hero.scale.setScalar(isMobile ? 0.6 : 1);
scene.add(hero);

// 20-sided gem: every face carries a project image, and clicking a face opens that project
const glass = new THREE.Group();
{
  const base = new THREE.IcosahedronGeometry(1.7, 0).toNonIndexed();
  const p = base.attributes.position;
  const faceItems = [...PROJECTS, ...SCHOOL_PROTOS].slice(0, p.count / 3);
  const texCache = {};
  for (let f = 0; f < p.count / 3; f++) {
    const item = faceItems[f % faceItems.length];
    const g = new THREE.BufferGeometry();
    const v = [];
    for (let j = 0; j < 3; j++) v.push(p.getX(f * 3 + j), p.getY(f * 3 + j), p.getZ(f * 3 + j));
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    // equilateral triangle cut from the middle of the image, same winding as the face (not mirrored)
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0.5, 0.93, 0, 0.07, 1, 0.07], 2));
    g.computeVertexNormals();
    let tex = texCache[item.thumb];
    if (!tex) {
      tex = texCache[item.thumb] = coverTexture(small(item), 1);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
    }
    const face = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.1,
    }));
    face.userData = { item };
    clickables.push(face);
    glass.add(face);
  }
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(base), new THREE.LineBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.9 }));
  edges.scale.setScalar(1.004);
  glass.add(edges);
}
const core = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62, 0.2, 180, 24), new THREE.MeshStandardMaterial({
  color: 0xd8b4fe, emissive: 0x8b5cf6, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.25,
}));
const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, 1), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.18 }));
const halo = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.6 }));
halo.rotation.x = Math.PI / 2.3;
shell.position.set(0, 0.5, -1.5);
hero.add(glass, shell, halo);

const heroCards = [0, 1, 4, 5, 2, 7, 3, 8].map((pi) => {
  const c = makeCard(PROJECTS[pi], 1.8, 1.25);
  hero.add(c);
  return c;
});
const wheel = [...heroCards, glass]; // the gem takes one seat on the wheel
/** Seats run round an upright oval. The right side is near and large, the left side (behind the headline) small and far. */
function turnWheel(t) {
  wheel.forEach((o, i) => {
    const a = (i / wheel.length) * Math.PI * 2 + t * 0.12, near = (Math.cos(a) + 1) / 2;
    o.position.set(Math.cos(a) * 3.2, Math.sin(a) * 2.7, -2.6 + near * 2);
    const size = 0.22 + near * 0.78;
    if (o === glass) o.scale.setScalar(size * 0.5);
    else { o.userData.baseScale = size; o.rotation.set(Math.sin(t * 0.6 + i) * 0.08, -0.3 * Math.cos(a), Math.sin(a) * 0.08); }
  });
}

/* ---------------------------------------------------------------
   02 PROJECTS — 3D ring
---------------------------------------------------------------- */
const RING_Z = -48;
const ring = new THREE.Group();
ring.position.set(isMobile ? 0 : 3.2, 0.3, RING_Z);
scene.add(ring);
const RING_R = Math.max(isMobile ? 5.2 : 6.6, (PROJECTS.length * 3.0) / (Math.PI * 2)); // ~3 units of arc per card
const ringCards = PROJECTS.map((p, i) => {
  const a = (i / PROJECTS.length) * Math.PI * 2;
  const c = makeCard(p, 2.6, 1.75);
  c.position.set(Math.sin(a) * RING_R, Math.sin(a * 2) * 0.35, Math.cos(a) * RING_R);
  c.rotation.y = a;
  c.userData.angle = a;
  ring.add(c);
  return c;
});
const ringFloor = new THREE.Mesh(new THREE.RingGeometry(RING_R - 0.05, RING_R + 0.05, 128), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
ringFloor.rotation.x = -Math.PI / 2;
ringFloor.position.y = -1.6;
ring.add(ringFloor);
// second, lower ring: the 11 school website prototypes, spinning the other way
const protoRing = new THREE.Group();
protoRing.position.y = -3.4;
ring.add(protoRing);
const PROTO_R = RING_R * 0.78;
SCHOOL_PROTOS.forEach((p, i) => {
  const a = (i / SCHOOL_PROTOS.length) * Math.PI * 2;
  const c = makeCard(p, 2.0, 1.15, { border: 0x8b5cf6, borderOpacity: 0.3 });
  c.position.set(Math.sin(a) * PROTO_R, 0, Math.cos(a) * PROTO_R);
  c.rotation.y = a;
  protoRing.add(c);
});
const protoFloor = new THREE.Mesh(new THREE.RingGeometry(PROTO_R - 0.04, PROTO_R + 0.04, 128), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
protoFloor.rotation.x = -Math.PI / 2;
protoFloor.position.y = -0.9;
protoRing.add(protoFloor);
const ringCore = new THREE.Mesh(new THREE.SphereGeometry(1.4, 64, 64), new THREE.MeshPhysicalMaterial({ color: 0x8b5cf6, metalness: 0.9, roughness: 0.15, iridescence: 1, envMapIntensity: 2 }));
ring.add(ringCore);

/* ---------------------------------------------------------------
   03 FLYERS — spiral tunnel the camera flies through
---------------------------------------------------------------- */
const TUNNEL_START = -72, TUNNEL_LEN = 52;
const tunnel = new THREE.Group();
scene.add(tunnel);
const TUN_R = isMobile ? 3.4 : 4.6;
FLYERS.forEach((f, i) => {
  const t = i / FLYERS.length;
  const a = i * 2.4; // golden-ish angle spreads them round the tunnel
  const c = makeCard(f, 1.5, 1.88, { borderOpacity: 0.1, natural: true });
  c.position.set(Math.cos(a) * TUN_R, Math.sin(a) * TUN_R, TUNNEL_START - t * TUNNEL_LEN);
  c.lookAt(0, 0, c.position.z + 5); // face the axis, angled toward the approaching camera
  tunnel.add(c);
});
// guide rings
for (let i = 0; i < 9; i++) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(TUN_R + 0.9, 0.01, 6, 120), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8b5cf6 : 0xd8b4fe, transparent: true, opacity: 0.35 }));
  r.position.z = TUNNEL_START + 2 - i * (TUNNEL_LEN / 8);
  tunnel.add(r);
}

/* ---------------------------------------------------------------
   04 SKILLS — tool orbit
---------------------------------------------------------------- */
const SKILL_Z = -152;
const skills = new THREE.Group();
skills.position.set(0, 0, SKILL_Z);
skills.scale.setScalar(0.8);
scene.add(skills);
const skillCore = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 220, 32, 2, 5), new THREE.MeshPhysicalMaterial({ color: 0xb9adff, metalness: 1, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.8, envMapIntensity: 2.2 }));
skills.add(skillCore);
const orbitA = new THREE.Group(), orbitB = new THREE.Group();
orbitA.rotation.x = 0.35; orbitB.rotation.set(-0.5, 0, 0.6);
skills.add(orbitA, orbitB);
TOOLS.forEach(([s, name, color], i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(s, color), transparent: true, toneMapped: false }));
  sp.scale.setScalar(1.05);
  const a = (i / 4) * Math.PI * 2;
  const r = i < 4 ? 3.2 : 4.3;
  sp.position.set(Math.cos(a + (i >= 4 ? 0.8 : 0)) * r, 0, Math.sin(a + (i >= 4 ? 0.8 : 0)) * r);
  sp.userData = { tool: name };
  (i < 4 ? orbitA : orbitB).add(sp);
  clickables.push(sp);
  const line = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 140), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25 }));
  line.rotation.x = Math.PI / 2;
  if (i % 4 === 0) (i < 4 ? orbitA : orbitB).add(line);
});

/* ---------------------------------------------------------------
   05 CONTACT — spiral galaxy
---------------------------------------------------------------- */
const GALAXY_Z = -196;
const galaxy = new THREE.Group();
galaxy.position.set(0, -0.5, GALAXY_Z);
galaxy.rotation.x = 0.75;
scene.add(galaxy);
{
  const n = isMobile ? 6000 : 14000, arms = 4;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const inner = new THREE.Color(0xd8b4fe), outer = new THREE.Color(0x8b5cf6);
  for (let i = 0; i < n; i++) {
    const r = Math.pow(Math.random(), 1.6) * 11;
    const a = ((i % arms) / arms) * Math.PI * 2 + r * 0.55;
    const sp = (1 - r / 11) * 0.2 + 0.25;
    pos.set([Math.cos(a) * r + (Math.random() - 0.5) * sp * r * 0.5, (Math.random() - 0.5) * 0.6, Math.sin(a) * r + (Math.random() - 0.5) * sp * r * 0.5], i * 3);
    const c = inner.clone().lerp(outer, r / 11);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  galaxy.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  galaxy.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshBasicMaterial({ color: 0xf8f7ff })));
}

/* ---------------------------------------------------------------
   02 ABOUT — creative-DNA double helix (craft strand + code strand)
---------------------------------------------------------------- */
const ABOUT_Z = -28;
const helix = new THREE.Group();
// on the left: the camera turns right toward the project ring next, so it never flies into the helix
helix.position.set(isMobile ? -5 : -9.5, 0, ABOUT_Z); // behind the badge, clear of the text
helix.rotation.z = 0.18;
scene.add(helix);
{
  const N = 40, H = 13, R = 1.7, TURNS = 2.6;
  const ball = new THREE.SphereGeometry(0.17, 20, 14);
  const strandA = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0x8b5cf6, emissiveIntensity: 0.8, roughness: 0.3, metalness: 0.3 }), N);
  const strandB = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x6d3bf0, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.3 }), N);
  const rungMat = new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.32 });
  rungMat.userData.base = 0.32;
  const rungGeo = new THREE.CylinderGeometry(0.025, 0.025, 1, 6);
  const m = new THREE.Matrix4();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), a = t * TURNS * Math.PI * 2, y = (t - 0.5) * H;
    const pa = new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R);
    const pb = new THREE.Vector3(Math.cos(a + Math.PI) * R, y, Math.sin(a + Math.PI) * R);
    strandA.setMatrixAt(i, m.makeTranslation(pa.x, pa.y, pa.z));
    strandB.setMatrixAt(i, m.makeTranslation(pb.x, pb.y, pb.z));
    if (i % 2 === 0) {
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.set(0, y, 0);
      rung.scale.y = R * 2;
      rung.rotation.set(0, -a, Math.PI / 2);
      helix.add(rung);
    }
  }
  helix.add(strandA, strandB);
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, H + 1, 8), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.35 }));
  helix.add(glow);
  glow.material.userData.base = 0.35;
  strandA.material.transparent = strandB.material.transparent = true;
  helix.userData.mats = [strandA.material, strandB.material, rungMat, glow.material];
}

/* ---------------------------------------------------------------
   03 SERVICES — five service crystals orbiting a glowing core
---------------------------------------------------------------- */
const SVC_POS = new THREE.Vector3(isMobile ? 0 : 3.4, 12, -22);
const svc = new THREE.Group();
svc.position.copy(SVC_POS);
scene.add(svc);
const svcShapes = {
  uiux: () => new THREE.BoxGeometry(0.9, 1.6, 0.14),                 // a phone screen
  graphic: () => new THREE.TorusKnotGeometry(0.42, 0.14, 140, 18),   // a brush-stroke knot
  web: () => new THREE.IcosahedronGeometry(0.72, 0),                 // a faceted globe
  video: () => new THREE.ConeGeometry(0.66, 1.05, 3),                // a play button prism
  frontend: () => new THREE.OctahedronGeometry(0.78, 0),             // a code crystal
};
const svcCore = new THREE.Mesh(new THREE.SphereGeometry(0.8, 48, 48), new THREE.MeshPhysicalMaterial({
  color: 0x21143a, emissive: 0x8b5cf6, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.15, clearcoat: 1, iridescence: 1 }));
const svcRingA = new THREE.Mesh(new THREE.TorusGeometry(3, 0.01, 6, 160), new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.45 }));
const svcRingB = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.008, 6, 120), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.6 }));
svcRingA.rotation.x = Math.PI / 2; svcRingB.rotation.set(Math.PI / 2.6, 0.4, 0);
svc.add(svcCore, svcRingA, svcRingB);
const svcItems = SERVICES.map((sv, i) => {
  const g = new THREE.Group();
  const geo = svcShapes[sv.key]();
  const mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: sv.color, emissive: sv.color, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.18, clearcoat: 1, flatShading: true }));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
  if (sv.key === "video") { mesh.rotation.z = edges.rotation.z = -Math.PI / 2; }
  g.add(mesh, edges);
  const a = (i / SERVICES.length) * Math.PI * 2;
  g.position.set(Math.cos(a) * 3, Math.sin(i * 1.7) * 0.45, Math.sin(a) * 3);
  g.userData = { key: sv.key, phase: i * 1.3, focus: 0 };
  svc.add(g);
  return g;
});
let svcFocus = null; // set while the visitor hovers a service card
document.querySelectorAll("[data-svc]").forEach((card) => {
  card.addEventListener("pointerenter", () => (svcFocus = card.dataset.svc));
  card.addEventListener("pointerleave", () => (svcFocus = null));
});

/* ---------------------------------------------------------------
   07 REVIEWS — quote bubbles circling a golden star
---------------------------------------------------------------- */
const REV_POS = new THREE.Vector3(isMobile ? 0 : -4.4, 10.9, -165); // left, under the heading (the cards sit on the right)
const rev = new THREE.Group();
rev.position.copy(REV_POS);
scene.add(rev);
function starShape(ro, ri) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? ri : ro, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return sh;
}
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0x8b5cf6, emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.22 });
const bigStar = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(1.1, 0.48), { depth: 0.32, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3 }), goldMat);
bigStar.geometry.center();
rev.add(bigStar);
const smallStarGeo = new THREE.ExtrudeGeometry(starShape(0.26, 0.11), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 });
smallStarGeo.center();
const starOrbit = new THREE.Group();
starOrbit.rotation.set(0.5, 0, 0.25);
for (let i = 0; i < 5; i++) {
  const st = new THREE.Mesh(smallStarGeo, goldMat);
  const a = (i / 5) * Math.PI * 2;
  st.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9);
  starOrbit.add(st);
}
rev.add(starOrbit);
function bubbleTexture(r) {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 400;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    const g = c.getContext("2d");
    g.clearRect(0, 0, 640, 400);
    const grad = g.createLinearGradient(0, 0, 640, 400);
    grad.addColorStop(0, "#2f1d54"); grad.addColorStop(1, "#150e2a");
    g.fillStyle = grad; g.beginPath(); g.roundRect(6, 6, 628, 388, 40); g.fill();
    g.lineWidth = 3; g.strokeStyle = "rgba(216,180,254,.55)"; g.stroke();
    g.fillStyle = "#D8B4FE"; g.font = "34px sans-serif";
    g.fillText("★★★★★".slice(0, r.stars), 40, 70);
    g.fillStyle = "rgba(248,247,255,.25)"; g.fillText("★★★★★".slice(r.stars), 40 + 34 * r.stars * 0.98, 70);
    g.fillStyle = "#F8F7FF"; g.font = "600 27px 'Inter', sans-serif";
    const words = ("“" + r.text + "”").split(" "); let line = "", y = 122;
    for (const w of words) {
      if (g.measureText(line + w).width > 560) { g.fillText(line, 40, y); line = ""; y += 38; }
      line += w + " ";
    }
    g.fillText(line, 40, y);
    g.fillStyle = "#D8B4FE"; g.font = "700 22px 'JetBrains Mono', monospace";
    g.fillText(r.who.toUpperCase(), 40, 356);
    t.needsUpdate = true;
  };
  draw();
  document.fonts && document.fonts.ready.then(draw);
  return t;
}
const bubbles = REVIEWS.map((r, i) => {
  const b = new THREE.Mesh(roundedRectGeo(3.2, 2, 0.3), new THREE.MeshBasicMaterial({ map: bubbleTexture(r), transparent: true, toneMapped: false }));
  b.userData = { a: (i / REVIEWS.length) * Math.PI * 2 };
  b.visible = false; // the same reviews are readable cards on the right
  rev.add(b);
  return b;
});

/* ---------------------------------------------------------------
   CAMERA PATH — one station per HTML section
---------------------------------------------------------------- */
const STATIONS = [
  { pos: [0, 0, 10], look: [0, 0, 0] },
  { pos: [0, 0.4, -12], look: [isMobile ? -1.5 : -3, 0, ABOUT_Z] },
  { pos: [0, 12, -9], look: [isMobile ? 0 : 1.2, 12, SVC_POS.z] },
  { pos: [0, 1.6, RING_Z + RING_R + 10], look: [isMobile ? 0 : innerWidth / innerHeight > 1.7 ? 0.6 : 1.8, -1.2, RING_Z] },
  { pos: [0, 0, TUNNEL_START + 8], look: [0, 0, TUNNEL_START - 20] },
  { pos: [0, 0.6, SKILL_Z + 17], look: [0, 0, SKILL_Z] },
  { pos: [0, 14, REV_POS.z + 14], look: [isMobile ? 0 : -1.4, 13.4, REV_POS.z] },
  { pos: [0, 1, GALAXY_Z + 16], look: [0, 0, GALAXY_Z] },
]
// Flyer section: the camera flies through the tunnel instead of a straight hop
const TUNNEL_EXIT = TUNNEL_START - TUNNEL_LEN - 6;

const sections = [...document.querySelectorAll("[data-scene]")];
let sceneS = 0; // continuous section coordinate: 2.5 = halfway through section 3
function readScroll() {
  const y = scrollY + innerHeight * 0.35;
  let s = 0;
  for (let i = 0; i < sections.length; i++) {
    const top = sections[i].offsetTop;
    const next = i + 1 < sections.length ? sections[i + 1].offsetTop : top + sections[i].offsetHeight;
    if (y >= top) s = i + Math.min(1, (y - top) / (next - top));
  }
  return Math.min(s, sections.length - 1);
}

// stage floor under each station: [height below the camera, how strongly it shows]
const FLOORS = [[-3, 1], [-3.7, 1], [-2.9, 1], [-6.3, 1], [-6.2, 0], [-4.2, 1], [-5.4, 1], [-6.4, 0.7]];
function floorAt(s) {
  const i = Math.min(Math.floor(s), FLOORS.length - 2), f = THREE.MathUtils.smoothstep(s - i, i === 4 ? 0.75 : 0.45, 1);
  return [0, 1].map((n) => THREE.MathUtils.lerp(FLOORS[i][n], FLOORS[i + 1][n], f));
}

const v = (a) => new THREE.Vector3(...a);
const camPos = new THREE.Vector3(0, 0, 10), camLook = new THREE.Vector3();
const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
function stationAt(s) {
  const i = Math.min(Math.floor(s), STATIONS.length - 2);
  // the long Projects section holds its view while the ring spins, then moves on
  // (the hero also holds while you are still at the top of the page)
  const hold = [0.45, 0.3, 0.3, 0.6, 0, 0.45, 0.5][i] ?? 0; // per section: how long the view stays before moving on
  const f = THREE.MathUtils.smoothstep((s - i - hold) / (1 - hold), 0, 1);
  const A0 = STATIONS[i], B0 = STATIONS[i + 1];
  if (i === 4) {
    // inside the tunnel: travel along z, then rise out toward the skills station
    const raw = s - i;
    if (raw < 0.75) {
      const t = raw / 0.75;
      tmpP.set(0, 0, THREE.MathUtils.lerp(TUNNEL_START + 8, TUNNEL_EXIT, t));
      tmpL.set(Math.sin(t * 6) * 1.2, Math.cos(t * 5) * 0.8, tmpP.z - 20);
      return;
    }
    const t = THREE.MathUtils.smoothstep((raw - 0.75) / 0.25, 0, 1);
    tmpP.lerpVectors(v([0, 0, TUNNEL_EXIT]), v(B0.pos), t);
    tmpL.lerpVectors(v([0, 0, TUNNEL_EXIT - 20]), v(B0.look), t);
    return;
  }
  tmpP.lerpVectors(v(A0.pos), v(B0.pos), f);
  tmpL.lerpVectors(v(A0.look), v(B0.look), f);
}

/* ---------------------------------------------------------------
   POINTER / RAYCAST
---------------------------------------------------------------- */
const pointer = new THREE.Vector2(9, 9), mouse = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const hoverTag = document.getElementById("hoverTag");
let hovered = null;
addEventListener("pointermove", (e) => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  mouse.x = pointer.x; mouse.y = pointer.y;
  hoverTag.style.left = e.clientX + "px";
  hoverTag.style.top = e.clientY + "px";
});

function isOverUI(target) {
  return target.closest && target.closest("a, button, input, textarea, select, .glass, .nav, .menu, .badge, .frame, .lightbox, .lede, .title, .display, .metrics");
}

addEventListener("click", (e) => {
  if (isOverUI(e.target) || !lb.hidden) return;
  // hit-test at the click point itself, so taps on touch screens work too
  const p = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(p, camera);
  const hit = raycaster.intersectObjects(clickables, false).find((h) => h.distance < 40 && h.object.userData.item);
  if (hit) openLightbox(hit.object.userData.item);
});

/* ---------------------------------------------------------------
   LIGHTBOX
---------------------------------------------------------------- */
const lb = document.getElementById("lightbox");
function openLightbox(item) {
  document.getElementById("lbImg").src = /^https?:/.test(item.img) ? item.img : A + item.img;
  document.getElementById("lbImg").alt = item.title;
  document.getElementById("lbTitle").textContent = item.title;
  document.getElementById("lbRole").textContent = item.role;
  document.getElementById("lbDesc").textContent = item.desc;
  document.getElementById("lbTools").textContent = item.tools;
  const live = document.getElementById("lbLive");
  live.hidden = !item.live;
  if (item.live) live.href = item.live;
  lb.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeLightbox() { lb.hidden = true; document.body.style.overflow = ""; }
lb.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeLightbox(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

/* ---------------------------------------------------------------
   UI: nav state, rail, reveals, tilt, form
---------------------------------------------------------------- */
const navLinks = [...document.querySelectorAll(".nav__links a")];
const railSpans = [...document.querySelectorAll("[data-rail]")];
const railFill = document.getElementById("railFill");
const projTitle = document.getElementById("projectNowTitle"), projRole = document.getElementById("projectNowRole");

wireReveal();
wireTilt();

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `Hi Imran,\n\n${d.get("message")}\n\n— ${d.get("name")} (${d.get("email")})\nScope: ${d.get("scope")}`;
  location.href = `mailto:imran.codewithdesign@gmail.com?subject=${encodeURIComponent("Project inquiry: " + d.get("scope"))}&body=${encodeURIComponent(body)}`;
});

/* ---------------------------------------------------------------
   LOOP
---------------------------------------------------------------- */
const clock = new THREE.Clock();
let lastActive = -1, lastProject = -1;
let sceneReady = false; // true once the 3D shaders are built
function tick() {
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  const k = 1 - Math.exp(-dt * 6); // frame-rate independent easing
  const speed = reduced ? 0.2 : 1;

  // camera follows scroll with easing + mouse parallax
  sceneS += (readScroll() - sceneS) * k;
  stationAt(sceneS);
  camPos.lerp(tmpP, Math.min(1, k * 1.6));
  camLook.lerp(tmpL, Math.min(1, k * 1.6));
  camera.position.set(camPos.x + mouse.x * 0.6, camPos.y + mouse.y * 0.4, camPos.z);
  camera.lookAt(camLook);

  // lights ride with the camera so every station is lit
  amberLight.position.set(camPos.x - 6, camPos.y + 4, camPos.z - 6);
  indigoLight.position.set(camPos.x + 7, camPos.y - 3, camPos.z - 10);

  // hero
  glass.rotation.set(t * 0.25 * speed, t * 0.35 * speed, 0);
  core.rotation.set(-t * 0.6 * speed, t * 0.4 * speed, 0);
  shell.rotation.y = -t * 0.1 * speed;
  helix.rotation.y = t * 0.35 * speed + sceneS * 1.2;
  // services crystals: orbit, spin, and grow when their card is hovered
  svc.rotation.y = t * 0.22 * speed + sceneS * 0.6;
  svcCore.rotation.y = -t * 0.4;
  svcRingB.rotation.z = t * 0.5 * speed;
  svcItems.forEach((g) => {
    const u = g.userData;
    u.focus += ((svcFocus === u.key ? 1 : svcFocus ? -0.4 : 0) - u.focus) * Math.min(1, k * 2);
    g.scale.setScalar(1 + u.focus * 0.55);
    g.rotation.set(t * 0.5 + u.phase, t * 0.7 * speed + u.phase, 0);
    g.position.y = Math.sin(t * 1.1 + u.phase) * 0.35;
  });
  // reviews: bubbles circle the star and always turn to face you
  bigStar.rotation.y = t * 0.8 * speed;
  starOrbit.rotation.y = -t * 0.6 * speed;
  bubbles.forEach((b, i) => {
    const a = b.userData.a + t * 0.18 * speed;
    b.position.set(Math.cos(a) * 3.6, Math.sin(t * 0.8 + i * 2) * 0.35 + (i - 1) * 0.5, Math.sin(a) * 3.6);
    b.lookAt(camera.position);
  });
  // fade the helix in only as you reach About, so it never sits behind the hero text
  const helixA = THREE.MathUtils.smoothstep(sceneS, 0.35, 0.8);
  helix.visible = helixA > 0.01;
  helix.userData.mats.forEach((m) => (m.opacity = helixA * (m.userData.base ?? 1)));
  halo.rotation.z = t * 0.2 * speed;
  turnWheel(t * speed);

  // project ring: spin from scroll + time
  const ringLocal = THREE.MathUtils.clamp((sceneS - 2.6) / 1.0, 0, 1);
  ring.rotation.y = -ringLocal * Math.PI * 1.6 - t * 0.05 * speed;
  ringCore.rotation.y = t * 0.3;
  protoRing.rotation.y = -ring.rotation.y * 2 + t * 0.08 * speed; // net: turns opposite to the main ring
  // which card faces the camera?
  let best = 0, bestZ = -Infinity;
  ringCards.forEach((c, i) => {
    const wz = Math.cos(c.userData.angle + ring.rotation.y);
    if (wz > bestZ) { bestZ = wz; best = i; }
  });
  if (best !== lastProject) {
    lastProject = best;
    projTitle.textContent = PROJECTS[best].title;
    projRole.textContent = PROJECTS[best].role;
  }

  tunnel.rotation.z = t * 0.04 * speed + mouse.x * 0.15;
  skillCore.rotation.set(t * 0.3 * speed, t * 0.4 * speed, 0);
  orbitA.rotation.y = t * 0.35 * speed;
  orbitB.rotation.y = -t * 0.25 * speed;
  galaxy.rotation.z = t * 0.05 * speed;

  // hover
  raycaster.setFromCamera(pointer, camera);
  const hit = lb.hidden ? raycaster.intersectObjects(clickables, false).find((h) => h.distance < 40) : null;
  const obj = hit ? hit.object : null;
  if (obj !== hovered) {
    hovered = obj;
    const label = obj ? (obj.userData.item ? obj.userData.item.title + "  ↗" : obj.userData.tool) : "";
    hoverTag.textContent = label;
    hoverTag.classList.toggle("is-on", !!obj);
    document.body.classList.toggle("is-pointer", !!(obj && obj.userData.item));
  }
  clickables.forEach((m) => {
    const card = m.userData.card;
    if (!card) return;
    const target = m === hovered ? 1 : 0;
    card.userData.hover += (target - card.userData.hover) * Math.min(1, k * 2);
    const h = card.userData.hover;
    card.scale.setScalar(card.userData.baseScale * (1 + h * 0.12));
    m.position.z = m.userData.dir === -1 ? -0.02 - h * 0.25 : h * 0.25;
  });

  // HTML sync
  const active = Math.min(sections.length - 1, Math.floor(sceneS + 0.25)); // long sections stay highlighted until you leave them
  if (active !== lastActive) {
    lastActive = active;
    railSpans.forEach((s, i) => s.classList.toggle("is-active", i === active));
    const id = sections[active].id;
  }
  railFill.style.height = (sceneS / (sections.length - 1)) * 100 + "%";

  const [drop, strength] = floorAt(sceneS);
  if (sceneReady) fx.render(t, { floorY: camPos.y + drop, focus: camLook, strength });
  requestAnimationFrame(tick);
}
camPos.copy(v(STATIONS[0].pos));
fx.wireShadows();
window.__fx = fx;
tick(); // the page itself runs from the first moment
requestAnimationFrame(() => setTimeout(finishLoading, 120));
fx.prepare().then(() => { sceneReady = true; });

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  fx.resize();
});

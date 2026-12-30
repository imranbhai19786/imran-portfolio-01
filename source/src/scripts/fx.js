/* Cinematic effects shared by every 3D page:
   1 HDRI lighting   2 soft shadows   3 planar reflection   4 volumetric fog   5 particle system   6 colour grading
   Slow devices drop the expensive ones automatically (see `govern`). */
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const BG = new THREE.Color(0x100b20);
const bgEncoded = new THREE.Vector3(16 / 255, 11 / 255, 32 / 255);

/* ---------- 1. HDRI: a purple photo studio painted in high dynamic range (softboxes go far above 1.0) ---------- */
function studioHDRI(renderer) {
  const W = 512, H = 256, data = new Uint16Array(W * H * 4), half = THREE.DataUtils.toHalfFloat;
  // u, v centre (0-1), half width, half height, softness, r, g, b
  const lamps = [
    [0.18, 0.74, 0.085, 0.10, 0.03, 13, 10.5, 15],   // big lilac key softbox, upper left
    [0.62, 0.66, 0.022, 0.20, 0.015, 9, 5, 18],      // tall violet strip, right
    [0.88, 0.60, 0.018, 0.16, 0.015, 7, 5, 12],      // second strip, behind
    [0.42, 0.93, 0.16, 0.035, 0.03, 16, 15, 18],     // white overhead bar
    [0.36, 0.40, 0.05, 0.03, 0.03, 4, 1.6, 7],       // low magenta kicker
  ];
  const box = (d, h, s) => 1 - THREE.MathUtils.smoothstep(d, h - s, h + s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W, v = (y + 0.5) / H, up = THREE.MathUtils.smoothstep(v, 0.2, 1), low = 1 - THREE.MathUtils.smoothstep(v, 0, 0.5);
    let r = 0.10 + up * 0.26 + low * 0.16, g = 0.06 + up * 0.18 + low * 0.07, b = 0.20 + up * 0.52 + low * 0.38;
    for (const [cu, cv, hw, hh, s, lr, lg, lb] of lamps) {
      let du = Math.abs(u - cu); du = Math.min(du, 1 - du);
      const k = box(du, hw, s) * box(Math.abs(v - cv), hh, s);
      r += lr * k; g += lg * k; b += lb * k;
    }
    data.set([half(r), half(g), half(b), half(1)], (y * W + x) * 4);
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture;
  t.dispose(); pm.dispose();
  return env;
}

/** Render targets that keep exactly the same look as drawing straight to the screen (per-material tone mapping, sRGB values). */
function screenLike(rt) { rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace; if (rt.texture.type === THREE.UnsignedByteType) rt.texture.internalFormat = "RGBA8"; return rt; }

const quadVert = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";

export function createFX({ renderer, scene, camera, isMobile, reduced, lights }) {
  scene.environment = studioHDRI(renderer);
  scene.background = BG.clone();

  let level = 0; // 0 = everything on; see govern()

  /* ---------- 2. soft shadows ---------- */
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap; // blurred shadow map = wide, soft edges
  const sun = new THREE.DirectionalLight(0xefe4ff, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isMobile ? 512 : 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 44 });
  sun.shadow.radius = isMobile ? 5 : 9;
  sun.shadow.blurSamples = isMobile ? 8 : 14;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // stage floor: a pool of violet light that catches the shadows
  const pool = document.createElement("canvas"); pool.width = pool.height = 256;
  {
    const g = pool.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, "#9a9a9a"); gr.addColorStop(0.7, "#2c2c2c"); gr.addColorStop(1, "#000");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), new THREE.MeshStandardMaterial({
    color: 0x38225e, roughness: 0.85, metalness: 0, envMapIntensity: 0.08, alphaMap: new THREE.CanvasTexture(pool), transparent: true, opacity: 0.75, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = -3;
  scene.add(floor);

  /* ---------- 3. planar reflection ---------- */
  const mirror = new Reflector(new THREE.PlaneGeometry(90, 90), {
    textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: isMobile ? 0 : 2,
    shader: {
      name: "StageMirror",
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uBg: { value: bgEncoded }, uCentre: { value: new THREE.Vector3() }, uPower: { value: 1 }, uTexel: { value: new THREE.Vector2() }, uTime: { value: 0 } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vP; varying vec3 vW; void main(){ vP = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform vec3 uBg, uCentre; uniform float uPower, uTime; uniform vec2 uTexel; varying vec4 vP; varying vec3 vW;
        void main(){
          vec2 uv = vP.xy / vP.w;
          uv += vec2(sin(vW.x*1.7 + uTime*.6) + sin(vW.z*2.3 - uTime*.5), cos(vW.z*1.9 + uTime*.55)) * .0011;   // faint ripple
          float d = length(vW.xz - cameraPosition.xz);
          float spread = 1.2 + d * .13;                                                                            // blurrier further away
          vec3 c = vec3(0.); float w = 0.;
          for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
            float k = exp(-float(x*x + y*y) * .28);
            c += texture2D(tDiffuse, uv + vec2(float(x), float(y)) * uTexel * spread).rgb * k; w += k;
          }
          c = max(c / w - uBg, 0.);
          vec3 view = normalize(cameraPosition - vW);
          float fresnel = .32 + .68 * pow(1. - max(view.y, 0.), 3.);
          float fade = 1. - smoothstep(9., 27., length(vW.xz - uCentre.xz));
          gl_FragColor = vec4(c * vec3(.86,.8,1.) * fresnel * fade * uPower, 1.);
        }`,
    },
  });
  mirror.rotation.x = -Math.PI / 2; mirror.renderOrder = -2;
  mirror.material.transparent = true; mirror.material.depthWrite = false; mirror.material.blending = THREE.AdditiveBlending;
  screenLike(mirror.getRenderTarget());
  scene.add(mirror);
  const refresh = mirror.onBeforeRender;
  let frame = 0;
  mirror.onBeforeRender = (...a) => { if (level < 1 || frame % 2 === 0) refresh(...a); };

  /* ---------- 5. particle system: glowing dust that drifts around the camera, animated on the GPU ---------- */
  const COUNT = isMobile ? 380 : 1100;
  const seeds = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT * 2);
  for (let i = 0; i < COUNT * 3; i++) seeds[i] = Math.random();
  for (let i = 0; i < COUNT * 2; i++) rnd[i] = Math.random();
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  dustGeo.setAttribute("rnd", new THREE.BufferAttribute(rnd, 2));
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uScale: { value: 1 } },
    vertexShader: `
      attribute vec2 rnd; uniform float uTime, uScale; uniform vec3 uCam; varying float vA; varying vec3 vC;
      void main(){
        vec3 box = vec3(30., 18., 32.);
        vec3 p = position * box;
        p.y += uTime * (.12 + rnd.x * .3);
        p.x += sin(uTime * (.2 + rnd.y * .3) + rnd.x * 40.) * .9;
        p.z += cos(uTime * (.17 + rnd.x * .25) + rnd.y * 40.) * .9;
        vec3 centre = uCam - vec3(0., 0., 11.);
        p = mod(p - centre + box * .5, box) - box * .5 + centre;          // endless: wraps around the camera
        vec4 mv = viewMatrix * vec4(p, 1.);
        float d = -mv.z;
        vec3 e = abs(p - centre) / (box * .5);
        float edge = 1. - smoothstep(.75, 1., max(e.x, max(e.y, e.z)));
        vA = edge * smoothstep(1.2, 4., d) * (.35 + .65 * pow(.5 + .5 * sin(uTime * (.6 + rnd.y * 1.6) + rnd.x * 60.), 2.));
        vC = mix(vec3(.545,.361,.965), vec3(.93,.82,1.), rnd.y);
        gl_PointSize = min(uScale * (.035 + pow(rnd.x, 6.) * .13) / max(d, .5), 46.);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: "varying float vA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = exp(-r*r*4.5) - .011; if (a <= 0.) discard; gl_FragColor = vec4(vC * a * vA, 1.); }",
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  /* ---------- 4. volumetric fog: a ray marched through moving noise, lit by the two scene lights ---------- */
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadGeo = new THREE.PlaneGeometry(2, 2);
  const main = screenLike(new THREE.WebGLRenderTarget(4, 4, { samples: isMobile ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }));
  const fogRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const fogMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, defines: { STEPS: isMobile ? 8 : 16 },
    uniforms: { tDepth: { value: main.depthTexture }, uInvP: { value: camera.projectionMatrixInverse }, uCamW: { value: camera.matrixWorld }, uPos: { value: new THREE.Vector3() }, uFloor: { value: -3 }, uTime: { value: 0 },
      uL1: { value: lights[0].position }, uL2: { value: lights[1].position }, uC1: { value: new THREE.Vector3(.74, .56, 1.) }, uC2: { value: new THREE.Vector3(.5, .3, .92) }, uAmount: { value: 0.72 } },
    vertexShader: quadVert,
    fragmentShader: `
      uniform sampler2D tDepth; uniform mat4 uInvP, uCamW; uniform vec3 uPos, uL1, uL2, uC1, uC2; uniform float uFloor, uTime, uAmount; varying vec2 vUv;
      float hash(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
        return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        float z = texture2D(tDepth, vUv).x;
        vec4 v = uInvP * vec4(vUv * 2. - 1., z * 2. - 1., 1.); v.xyz /= v.w;
        float far = min(length(v.xyz), 34.);
        vec3 dir = normalize((uCamW * vec4(normalize(v.xyz), 0.)).xyz);
        if (dir.y < -.001) far = min(far, (uFloor - uPos.y) / dir.y);
        far = max(far, 0.);
        float st = far / float(STEPS), jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        float T = 1.; vec3 L = vec3(0.);
        for (int i = 0; i < STEPS; i++) {
          vec3 p = uPos + dir * st * (float(i) + jitter);
          float h = max(p.y - uFloor, 0.);
          vec3 q = p * .34 + vec3(uTime * .07, -uTime * .03, uTime * .045);
          float n = noise(q) * .65 + noise(q * 2.7 + 7.) * .35;
          float dens = (exp(-h * .52) * 1.15 + .075) * smoothstep(.3, .78, n) * .11 * uAmount;
          float a = exp(-dens * st);
          float d1 = distance(p, uL1), d2 = distance(p, uL2);
          vec3 lit = uC1 * 7. / (6. + d1 * d1 * .22) + uC2 * 9. / (6. + d2 * d2 * .16) + vec3(.13, .08, .26);
          L += lit * T * (1. - a); T *= a;
        }
        gl_FragColor = vec4(L, T);
      }`,
  });

  /* ---------- 6. colour grading (plus the final mix with the fog) ---------- */
  const gradeMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { tScene: { value: main.texture }, tFog: { value: fogRT.texture }, uFogOn: { value: 1 }, uTime: { value: 0 }, uAspect: { value: 1 }, uFogPx: { value: new THREE.Vector2() } },
    vertexShader: quadVert,
    fragmentShader: `
      uniform sampler2D tScene, tFog; uniform float uFogOn, uTime, uAspect; uniform vec2 uFogPx; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tScene, vUv).rgb;
        vec4 f = vec4(0.);
        for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) f += texture2D(tFog, vUv + (vec2(float(x), float(y)) - 1.5) * uFogPx) * .0625; // smooths the ray jitter
        c = mix(c, c * f.a + f.rgb * (1. - c * .55), uFogOn);
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(c, c * c * (3. - 2. * c), .22);                                    // gentle film contrast
        c += (1. - smoothstep(0., .45, l)) * vec3(.012, .002, .034);               // violet shadows
        c *= mix(vec3(1.), vec3(1.03, 1., 1.045), smoothstep(.35, 1., l));         // lilac highlights
        c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.1);                  // richer colour
        vec2 q = (vUv - .5) * vec2(min(uAspect, 1.4), 1.);
        c *= 1. - smoothstep(.42, 1.05, length(q)) * .5;                           // vignette
        c += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014; // fine grain, hides banding
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
      }`,
  });
  const quad = new THREE.Mesh(quadGeo, fogMat); quad.frustumCulled = false;

  /* ---------- sizes, quality ---------- */
  const baseRatio = Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5);
  const size = new THREE.Vector2();
  function resize() {
    renderer.setPixelRatio(level >= 1 ? Math.min(baseRatio, 1) : baseRatio);
    renderer.setSize(innerWidth, innerHeight);
    renderer.getDrawingBufferSize(size);
    main.setSize(size.x, size.y);
    const f = isMobile ? 4 : 3;
    fogRT.setSize(Math.ceil(size.x / f), Math.ceil(size.y / f));
    gradeMat.uniforms.uFogPx.value.set(f / size.x, f / size.y);
    const m = isMobile ? 0.35 : 0.5;
    const mw = Math.ceil(size.x * m), mh = Math.ceil(size.y * m);
    mirror.getRenderTarget().setSize(mw, mh);
    mirror.material.uniforms.uTexel.value.set(1 / mw, 1 / mh);
    dust.material.uniforms.uScale.value = size.y * 1.2;
    gradeMat.uniforms.uAspect.value = innerWidth / innerHeight;
  }
  resize();

  /** Everything solid throws a shadow; everything lit also catches one. */
  function wireShadows() {
    scene.traverse((o) => {
      // hairlines, labels and see-through rings must not cut holes in the fog, and are too thin to throw a shadow
      if (o.material && o !== dust && (o.isLine || o.isSprite || o.material.wireframe || (o.material.transparent && o.material.opacity < 0.7 && !o.userData.item))) { o.material.depthWrite = false; return; }
      if (!o.isMesh || o === floor || o === mirror) return;
      const m = o.material;
      o.castShadow = true;
      if (m.isMeshStandardMaterial) o.receiveShadow = true;
    });
  }

  // if frames stay slow, step down: 1 = fewer pixels and the reflection refreshes every 2nd frame, 2 = no reflection, 3 = no shadows or fog
  let sum = 0, n = 0, warm = 0;
  function govern(ms) {
    if (level >= 3 || ms > 250 || document.hidden) return;
    if (warm++ < 200) return; // ignore start-up, when images are still loading
    sum += ms; n++;
    if (n < 60) return;
    const avg = sum / n; sum = n = 0;
    if (avg < [23, 36, 44][level]) return;
    level++;
    if (level === 1) resize();
    if (level === 3) sun.castShadow = false;
  }

  let last = performance.now(), power = 1;
  return {
    wireShadows, resize,
    /** Builds the shaders without blocking the page, then shows the canvas. Call render() only after this is done. */
    async prepare() {
      const jobs = [];
      const job = (rt, what, cam) => { renderer.setRenderTarget(rt); jobs.push(renderer.compileAsync(what, cam)); };
      camera.updateMatrixWorld();
      job(main, scene, camera);
      quad.material = fogMat; job(fogRT, quad, quadCam);
      quad.material = gradeMat; job(null, quad, quadCam);
      await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 9000))]).catch(() => {});
      last = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => renderer.domElement.classList.add("is-on")));
    },
    get level() { return level; }, set level(v) { level = v; sun.castShadow = v < 3; resize(); },
    /** floorY: height of the stage floor; focus: what the camera looks at; strength 0-1 fades the floor out. */
    render(t, { floorY, focus, strength = 1 }) {
      frame++;
      const now = performance.now(); govern(now - last); last = now;
      const time = reduced ? t * 0.2 : t, cam = camera.position;
      power += (strength - power) * 0.06;
      camera.updateMatrixWorld();
      const near = cam.y > floorY + 0.15 && cam.y - floorY < 11 && power > 0.02;
      floor.visible = near; mirror.visible = near && level < 2;
      floor.position.set(focus.x, floorY, focus.z); mirror.position.set(focus.x, floorY + 0.012, focus.z);
      floor.material.opacity = 0.62 * power;
      const mu = mirror.material.uniforms; mu.uPower.value = 0.85 * power; mu.uCentre.value.copy(focus); mu.uTime.value = time;
      sun.target.position.copy(focus); sun.position.set(focus.x - 6, focus.y + 15, focus.z + 8);
      dust.material.uniforms.uTime.value = time; dust.material.uniforms.uCam.value.copy(cam);

      renderer.setRenderTarget(main); renderer.render(scene, camera);
      const fogOn = level < 3;
      if (fogOn) {
        const u = fogMat.uniforms; u.uPos.value.copy(cam); u.uFloor.value = floorY; u.uTime.value = time;
        quad.material = fogMat; renderer.setRenderTarget(fogRT); renderer.render(quad, quadCam);
      }
      gradeMat.uniforms.uFogOn.value = fogOn ? 1 : 0; gradeMat.uniforms.uTime.value = t;
      quad.material = gradeMat; renderer.setRenderTarget(null); renderer.render(quad, quadCam);
    },
  };
}

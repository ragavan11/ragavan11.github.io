/*
 * 3D background: a "data city" — a living 3D bar chart with a glowing trend line,
 * floating rings and a particle field. Reacts to scroll and mouse.
 */
import * as THREE from "three";

const canvas = document.getElementById("scene");
const ready = () => window.dispatchEvent(new Event("scene:ready"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

if (!canvas || !webglOK()) {
  document.documentElement.classList.add("no-webgl");
  ready();
} else {
  try { init(); } catch (e) { console.warn("3D scene disabled:", e); ready(); }
}

function init() {
  const isMobile = window.matchMedia("(max-width: 820px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060f, 0.032);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(10, 7, 16);

  /* ---------- Lights ---------- */
  scene.add(new THREE.AmbientLight(0x8890ff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(6, 12, 8);
  scene.add(key);
  const cyanLight = new THREE.PointLight(0x38e1ff, 40, 30, 2);
  cyanLight.position.set(-5, 4, 4);
  scene.add(cyanLight);
  const pinkLight = new THREE.PointLight(0xf472b6, 34, 30, 2);
  pinkLight.position.set(6, 3, -5);
  scene.add(pinkLight);

  /* ---------- Data city (instanced 3D bar chart) ---------- */
  const city = new THREE.Group();
  scene.add(city);

  const GRID = isMobile ? 11 : 15;
  const GAP = 0.62;
  const RADIUS = (GRID / 2) * GAP;
  const barGeo = new THREE.BoxGeometry(0.42, 1, 0.42);
  barGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.3, emissive: 0x1a1450, emissiveIntensity: 0.6 });

  const cells = [];
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const x = (i - (GRID - 1) / 2) * GAP;
      const z = (j - (GRID - 1) / 2) * GAP;
      const r = Math.hypot(x, z);
      if (r > RADIUS) continue;
      cells.push({ x, z, r, seed: Math.random() * Math.PI * 2 });
    }
  }
  const bars = new THREE.InstancedMesh(barGeo, barMat, cells.length);
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  city.add(bars);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const cA = new THREE.Color(0x38e1ff), cB = new THREE.Color(0x8b5cf6), cC = new THREE.Color(0xf472b6);
  function heightColor(t, out) {
    return t < 0.5 ? out.copy(cA).lerp(cB, t * 2) : out.copy(cB).lerp(cC, (t - 0.5) * 2);
  }

  // Glowing base disc + grid
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(RADIUS + 1.2, 64),
    new THREE.MeshBasicMaterial({ color: 0x3b2a9a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -0.01;
  city.add(disc);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(RADIUS + 1.15, RADIUS + 1.3, 96),
    new THREE.MeshBasicMaterial({ color: 0x38e1ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  city.add(ring);
  const grid = new THREE.GridHelper(40, 60, 0x2b2f66, 0x161a3d);
  grid.position.y = -0.02;
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  /* ---------- Trend line above the city ---------- */
  const trendPts = [];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    trendPts.push(new THREE.Vector3(-RADIUS + t * RADIUS * 2, 3.2 + Math.sin(t * 5.2) * 0.6 + t * 1.6, Math.cos(t * 3.4) * 1.2));
  }
  const curve = new THREE.CatmullRomCurve3(trendPts);
  const tubeGeo = new THREE.TubeGeometry(curve, 220, 0.045, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0x7df3ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  city.add(tube);
  const tubeIndexCount = tubeGeo.index.count;

  const dotGeo = new THREE.SphereGeometry(0.11, 16, 16);
  const dots = trendPts.map((p, idx) => {
    const m = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: idx % 3 === 0 ? 0xf472b6 : 0xffffff, transparent: true, opacity: 0 }));
    m.position.copy(p);
    city.add(m);
    return m;
  });

  /* ---------- Orbit rings ---------- */
  const orbitMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false });
  const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(RADIUS + 2.6, 0.02, 8, 160), orbitMat);
  orbit1.rotation.x = Math.PI / 2.3;
  orbit1.position.y = 2.2;
  city.add(orbit1);
  const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(RADIUS + 3.4, 0.015, 8, 160), orbitMat.clone());
  orbit2.material.color.set(0x38e1ff);
  orbit2.rotation.x = Math.PI / 1.8;
  orbit2.rotation.y = 0.4;
  orbit2.position.y = 2.6;
  city.add(orbit2);

  /* ---------- Particles ---------- */
  const dotTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.35, "rgba(255,255,255,0.6)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const PCOUNT = isMobile ? 900 : 2000;
  const pPos = new Float32Array(PCOUNT * 3);
  const pCol = new Float32Array(PCOUNT * 3);
  for (let i = 0; i < PCOUNT; i++) {
    const r = 18 + Math.random() * 45;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = r * Math.cos(ph) * 0.6 + 6;
    pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    heightColor(Math.random(), color);
    pCol[i * 3] = color.r; pCol[i * 3 + 1] = color.g; pCol[i * 3 + 2] = color.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: isMobile ? 0.35 : 0.3, map: dotTex, vertexColors: true, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(particles);

  /* ---------- Interaction state ---------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let scrollP = 0, smoothP = 0;
  const readScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollP = Math.min(1, Math.max(0, window.scrollY / max));
  };
  window.addEventListener("scroll", readScroll, { passive: true });
  readScroll();

  let layout = {};
  function computeLayout() {
    const aspect = window.innerWidth / window.innerHeight;
    const wide = aspect > 1.15;
    layout = {
      // fraction of the screen width the hero scene is pushed to the right (keeps text clear)
      shift: wide ? Math.min(0.26, 0.1 + (aspect - 1.15) * 0.32) : 0,
      cityY: wide ? -0.8 : -3.6,
      camDist: wide ? 18 : 24,
      camY: wide ? 6.5 : 8.5,
    };
  }
  computeLayout();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    computeLayout();
  });

  let running = true;
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); requestAnimationFrame(frame); }
  });

  /* ---------- Animation ---------- */
  const clock = new THREE.Clock();
  const speed = reduceMotion ? 0.15 : 1;
  let time = 0, intro = 0, firstFrame = true;
  const lookTarget = new THREE.Vector3();

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt * speed;
    intro = Math.min(1, intro + dt / 1.8);
    const introE = 1 - Math.pow(1 - intro, 3);

    smoothP += (scrollP - smoothP) * Math.min(1, dt * 4);
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3);
    mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);

    // Bars: a live, rolling bar chart with a ripple from the centre
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k];
      const wave = 0.5 + 0.5 * Math.sin(c.x * 0.55 + time * 0.9 + c.seed * 0.15) * Math.cos(c.z * 0.5 - time * 0.7);
      const ripple = 0.5 + 0.5 * Math.sin(c.r * 1.3 - time * 2.0);
      const fall = 1 - (c.r / RADIUS) * 0.55;
      const h01 = Math.min(1, wave * 0.75 + ripple * 0.25);
      const h = (0.18 + h01 * 3.1 * fall) * introE;
      dummy.position.set(c.x, 0, c.z);
      dummy.scale.set(1, Math.max(0.02, h), 1);
      dummy.updateMatrix();
      bars.setMatrixAt(k, dummy.matrix);
      bars.setColorAt(k, heightColor(Math.min(1, h01 * fall + 0.08), color));
    }
    bars.instanceMatrix.needsUpdate = true;
    if (bars.instanceColor) bars.instanceColor.needsUpdate = true;

    // Trend line draws itself, holds, then redraws
    const cycle = (time * 0.22) % 1.4;
    const drawn = Math.min(1, cycle / 0.8);
    tube.geometry.setDrawRange(0, Math.floor(tubeIndexCount * drawn * introE / 3) * 3);
    dots.forEach((d, idx) => {
      const appear = drawn >= idx / (dots.length - 1) ? 1 : 0;
      d.material.opacity += (appear * 0.95 - d.material.opacity) * Math.min(1, dt * 8);
      const s = 1 + Math.sin(time * 3 + idx) * 0.15;
      d.scale.setScalar(s);
    });

    orbit1.rotation.z += dt * 0.12 * speed;
    orbit2.rotation.z -= dt * 0.08 * speed;
    ring.material.opacity = 0.4 + Math.sin(time * 1.6) * 0.15;
    particles.rotation.y += dt * (0.015 + smoothP * 0.05) * speed;

    // Scroll choreography: hero close-up -> top-down "map" view in the background
    const p = smoothP;
    const heroToMap = Math.min(1, p * 3.2);
    city.position.y = THREE.MathUtils.lerp(layout.cityY, -2.5, heroToMap);
    city.rotation.y = time * 0.06 + p * Math.PI * 1.6;
    const W = window.innerWidth, H = window.innerHeight;
    const shift = THREE.MathUtils.lerp(layout.shift, 0, heroToMap);
    camera.setViewOffset(W, H, -shift * W, 0, W, H);

    const ang = 0.75 + p * 1.2 + mouse.sx * 0.12;
    const dist = THREE.MathUtils.lerp(layout.camDist, layout.camDist + 7, heroToMap);
    const camY = THREE.MathUtils.lerp(layout.camY, layout.camY + 9, heroToMap) - mouse.sy * 0.8;
    camera.position.set(Math.sin(ang) * dist, camY, Math.cos(ang) * dist);
    lookTarget.set(0, city.position.y + 1.4, 0);
    camera.lookAt(lookTarget);

    canvas.style.opacity = String(THREE.MathUtils.lerp(1, 0.5, heroToMap));

    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; ready(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(ready, 150); // don't wait on the first frame (background tabs pause animation)
}

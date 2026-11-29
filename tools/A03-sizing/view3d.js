// A03 · the 3D view of the heat planner. Loaded only when the visitor opens "3D" (index.html imports it on demand), with
// three.js r160 vendored beside it (vendor/, MIT licence), so it works offline and inside the Hub's tool frame.
// It draws exactly what the plan draws, from the same numbers: the space and its floor, the roof over it (the planner always
// assumes a covered space), the furniture at 20 ft² a seat, and the recommended heaters at the height the specification gives
// (after any pole, drawn at its real length), each with a warm pool on the floor sized to its coverage.
// Units are feet. Renders only when something changes or the visitor moves the camera.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const DEG = Math.PI / 180;
const WARM = new THREE.Color('#FF6A2B');

const LOOK = {
  day: {
    sky: ['#FBFAF8', '#ECE8E2'], hemi: ['#FFFFFF', '#D9D2C8', 1.5], sun: ['#FFF3E4', 2.6], env: 0.55, exposure: 1.0,
    ground: '#E6E1DA', emissive: 1.1, pool: 0.62, poolBlend: THREE.NormalBlending, warm: 0, halo: 0,
  },
  evening: {
    sky: ['#0B1022', '#23263A'], hemi: ['#5A6A99', '#16141A', 0.7], sun: ['#A9B8FF', 0.35], env: 0.14, exposure: 1.1,
    ground: '#1A1A22', emissive: 4.2, pool: 0.75, poolBlend: THREE.AdditiveBlending, warm: 1, halo: 1,
  },
};

export async function mount(el, data, opts = {}) {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL is not available');

  el.innerHTML = '';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'A 3D model of your space and its heaters. Drag to turn, scroll or pinch to zoom, right-drag or two fingers to move. Arrow keys turn, plus and minus zoom.');
  el.appendChild(canvas);
  const hint = document.createElement('div');
  hint.className = 'hint3d';
  hint.textContent = 'Drag to turn · pinch or scroll to zoom';
  el.appendChild(hint);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 4000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const hemi = new THREE.HemisphereLight('#fff', '#ccc', 1);
  const sun = new THREE.DirectionalLight('#fff', 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  const groundMat = new THREE.MeshStandardMaterial({ color: '#E6E1DA', roughness: 1 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1, 72), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true;
  scene.add(ground);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.screenSpacePanning = true;
  controls.maxPolarAngle = 84 * DEG;
  controls.minPolarAngle = 8 * DEG;

  let roofMats = [], roofY = 0;
  let world = null, walls = [], fx = { pools: [], emissive: [], halos: [], lights: [] }, envMats = [];
  let evening = !!opts.evening, fit = null, moved = false, last = data, queued = false, fade = 1;

  const render = () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; ghostWalls(); xray(); renderer.render(scene, camera); });
  };
  controls.addEventListener('change', render);
  controls.addEventListener('start', () => { moved = true; hint.style.opacity = '0'; });

  // Walls between the camera and the room turn to glass, so the room is always readable from any angle.
  const ghostMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.12, depthWrite: false, roughness: 0.2 });
  // Seen from above, the roof turns to a light veil so the heaters and their warmth stay in view; from below it is solid.
  function xray() {
    const above = roofY > 0 && camera.position.y > roofY + 0.6;
    for (const h of fx.halos) h.visible = evening && !above;
    for (const m of roofMats) { const o = above ? m.userData.veil * (evening ? 0.6 : 1) : 1; if (m.opacity !== o) { m.opacity = o; m.transparent = o < 1; m.depthWrite = o >= 1; m.needsUpdate = true; } }
  }
  function ghostWalls() {
    if (!walls.length) return;
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target); dir.y = 0; dir.normalize();
    for (const w of walls) {
      const facing = w.n.x * dir.x + w.n.z * dir.z > 0.2;
      ghostMat.opacity = evening ? 0.05 : 0.1;
      for (const m of w.meshes) { m.material = facing ? ghostMat : m.userData.solid; m.castShadow = !facing; }
      if (w.edges) w.edges.visible = facing;
    }
  }

  function resize() {
    const w = el.clientWidth || 600, h = el.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!moved && fit) frame(fit);
    render();
  }
  const ro = new ResizeObserver(resize); ro.observe(el);

  function frame(f) {
    const vfov = camera.fov * DEG, hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = (f.r / Math.sin(Math.min(vfov, hfov) / 2)) * (camera.aspect < 1 ? 0.9 : 0.8);
    // day: a calm three-quarter view from above; evening: closer to eye level, under the roof, where the warmth is
    const az = -32 * DEG, el2 = (evening ? 19 : 26) * DEG, ty = f.ty;
    controls.target.set(0, ty, f.tz);
    camera.position.set(Math.sin(az) * Math.cos(el2) * dist * -1, Math.sin(el2) * dist + ty, Math.cos(az) * Math.cos(el2) * dist + f.tz);
    camera.near = Math.max(0.3, dist / 200); camera.far = dist * 12; camera.updateProjectionMatrix();
    controls.minDistance = f.r * 0.35; controls.maxDistance = dist * 3;
    controls.update();
  }

  function applyLook() {
    const L = evening ? LOOK.evening : LOOK.day;
    scene.background = skyTexture(L.sky);
    scene.fog = new THREE.Fog(L.sky[1], fit ? fit.r * 2.6 : 60, fit ? fit.r * 7 : 200);
    renderer.toneMappingExposure = L.exposure;
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
    groundMat.color.set(L.ground);
    for (const m of envMats) m.envMapIntensity = L.env * (m.userData.env || 1);
    for (const p of fx.pools) { p.material.blending = L.poolBlend; p.material.opacity = L.pool * fade; p.material.needsUpdate = true; }
    for (const m of fx.emissive) m.emissiveIntensity = L.emissive * (m.userData.k || 1) * (0.25 + 0.75 * fade);
    for (const h of fx.halos) { h.visible = !!L.halo; h.material.opacity = 0.85 * fade; }
    for (const l of fx.lights) { l.visible = !!L.warm; l.intensity = l.userData.i * fade; }
  }

  function build(d) {
    if (world) { scene.remove(world); disposeTree(world); }
    world = new THREE.Group(); walls = []; roofMats = []; fx = { pools: [], emissive: [], halos: [], lights: [] }; envMats = [];
    scene.add(world);
    if (!d) return;
    const W = d.bbox.w, Hh = d.bbox.h, cx = W / 2, cz = Hh / 2;
    const P = (x, y) => [x - cx, y - cz];                                   // plan feet → world x, z
    const outline = outlineOf(d).map(([x, y]) => P(x, y));
    const slab = 0.35;
    const mat = (o, env = 1) => { const m = new THREE.MeshStandardMaterial(o); m.userData.env = env; envMats.push(m); return m; };

    // floor: deck boards or stone pavers, to scale
    const floorTex = d.material === 'pavers' ? paverTexture() : deckTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const top = mat({ map: floorTex, roughness: d.material === 'pavers' ? 0.9 : 0.75 });
    const side = mat({ color: d.material === 'pavers' ? '#BDB5AA' : '#8C7560', roughness: 0.9 });
    const fgeo = new THREE.ExtrudeGeometry(shapeOf(outline, -1), { depth: slab, bevelEnabled: false, curveSegments: 64 });
    const floor = new THREE.Mesh(fgeo, [top, side]);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.castShadow = true;
    world.add(floor);

    // the cover and its height
    const form = d.heater || { kind: 'bar', L: 4, W: 0.6, D: 0.45 };
    const h = Math.max(5, d.height), H = Math.max(6, d.ceiling || d.height);
    const roofed = true;
    const ceil = slab + (d.style === 'freestanding' ? Math.max(H, 9) : d.mount === 'wall' ? Math.max(H + 1.6, 8.5) : H);
    const charcoal = mat({ color: '#2B292B', roughness: 0.55, metalness: 0.35 });
    const render_ = mat({ color: '#F1EEE9', roughness: 0.92 }, 0.6);
    const beamD = 0.85;
    if (roofed) {
      // posts at every corner (a ring of posts for a round terrace), a perimeter beam, then louvres or a ceiling
      const corners = d.circle ? ringPts(d.circle, 8).map(([x, y]) => P(x, y)) : outline;
      for (const [x, z] of corners) {
        const inX = Math.sign(-x) * 0.22, inZ = Math.sign(-z) * 0.22;
        addBox(world, charcoal, 0.42, ceil + beamD - slab, 0.42, x + inX, slab + (ceil + beamD - slab) / 2, z + inZ, true);
      }
      roofY = ceil;
      const beamMat = (d.enclosure === 'covered' ? render_ : charcoal).clone(); beamMat.userData.veil = 0.8; roofMats.push(beamMat); envMats.push(beamMat);
      perimeterBeams(world, d.circle ? ringPts(d.circle, 40).map(([x, y]) => P(x, y)) : outline, beamMat, ceil, beamD);
      if (d.enclosure === 'partial') { const lm = charcoal.clone(); lm.userData.veil = 0.3; roofMats.push(lm); envMats.push(lm); louvres(world, d, P, lm, ceil); }
      else {
        const cg = new THREE.ShapeGeometry(shapeOf(outline, 1), 64);
        const cm = render_.clone(); cm.side = THREE.DoubleSide; cm.userData.veil = 0.16; roofMats.push(cm); envMats.push(cm);
        const c = new THREE.Mesh(cg, cm); c.castShadow = true;
        c.rotation.x = Math.PI / 2; c.position.y = ceil; c.receiveShadow = true;
        world.add(c);
      }
    }

    // walls: from the gas question, or the two long walls a wall-mounted heater needs
    const wallMode = d.walls || (d.mount === 'wall' && d.style !== 'freestanding' ? 'mount' : null);
    if (wallMode) addWalls(d, outline, wallMode, roofed ? ceil + beamD : Math.max(h + 1.6, 8.5), slab, mat);

    // furniture, instanced: tables and chairs at 20 ft² a seat
    furniture(world, d.furniture, P, slab, mat);

    // heat pools on the floor, one glow per heater, clipped to the space
    if (d.radius > 0 && d.heaters.length) {
      const tex = poolTexture(d);
      const pm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: 0.3, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), pm);
      pool.rotation.x = -Math.PI / 2; pool.position.y = slab + 0.02;
      world.add(pool); fx.pools.push(pool);
    }

    // heaters
    const n = d.heaters.length;
    const lightEvery = Math.max(1, Math.ceil(n / 8));
    d.heaters.forEach((p, k) => {
      const [x, z] = P(p.x, p.y);
      const g = heaterModel(form, mat, fx);
      const along = alongX(d, p);
      if (d.style === 'freestanding' || form.kind === 'post' || form.kind === 'arch') {
        g.position.set(x, slab, z);
        if (form.kind === 'arch') g.rotation.y = Math.atan2(z, -x);   // the arch leans in, over the seating
      } else if (p.wall) {
        const back = p.y < Hh / 2;
        g.position.set(x, slab + h, z + (back ? -1 : 1) * 0.55);
        g.rotation.x = back ? -60 * DEG : 60 * DEG;
        g.userData.face = new THREE.Vector3(0, -Math.sin(30 * DEG), back ? 1 : -1).normalize();
      } else if (d.mount === 'recessed') {
        if (!along) g.rotation.y = Math.PI / 2;
        g.position.set(x, ceil + form.D / 2 - 0.06, z);
      } else {
        // hung from the roof: on its pole (the length the specification names), or on its bracket just under the ceiling.
        // The heater's top sits at the specified height; it hangs level.
        if (!along) g.rotation.y = Math.PI / 2;
        const top = d.pole ? ceil - d.pole.len : Math.min(ceil - 0.3, slab + h);
        const drop = Math.max(0.05, ceil - top);
        const ax = along ? 1 : 0, az = along ? 0 : 1;
        if (form.kind === 'disc') {
          const off = d.pole && d.pole.twin ? [-0.33, 0.33] : [0];
          for (const o of off) addCyl(world, charcoal, 0.05, drop, x + o, top + drop / 2, z);
          g.position.set(x, top - form.D / 2, z);
        } else if (form.kind === 'gas' || (form.kind === 'bar' && !form.post && !d.pole)) {
          for (const sg of [-1, 1]) addBox(world, charcoal, 0.1, drop, 0.1, x + ax * sg * form.L * 0.32, top + drop / 2, z + az * sg * form.L * 0.32, false);
          g.position.set(x, top - form.D / 2, z);
        } else {
          // a single post or pole at the middle: Tungsten Series II's single-post mount, Platinum's pole
          addBox(world, charcoal, form.kind === 'bar' ? 0.13 : 0.09, drop, form.kind === 'bar' ? 0.13 : 0.09, x, top + drop / 2, z, true);
          g.position.set(x, top - form.D / 2, z);
        }
      }
      world.add(g);
      if (k % lightEvery === 0) {
        const s = new THREE.SpotLight(WARM, 1, 0, 70 * DEG, 1, 2);
        const face = g.userData.faceY != null ? g.userData.faceY : 0;
        g.updateMatrixWorld(true);
        const wp = new THREE.Vector3(0, face, 0).applyMatrix4(g.matrixWorld);
        s.position.copy(wp);
        const aim = g.userData.face ? wp.clone().add(g.userData.face.clone().multiplyScalar(6)) : new THREE.Vector3(wp.x, slab, wp.z);
        if (!g.userData.face && form.kind === 'arch') { aim.set(wp.x, slab, wp.z); }
        s.target.position.copy(aim);
        s.userData.i = 90 * lightEvery * (form.kind === 'panel' ? 0.8 : 1);
        world.add(s, s.target); fx.lights.push(s);
      }
    });

    // frame: fit the camera to the space and the roof
    const r = Math.hypot(W, Hh) / 2 + 2.5;
    const nf = { r: Math.max(r, (roofed ? ceil : h) * 0.9), ty: Math.min(3, (roofed ? ceil : h) * 0.3), tz: 0 };
    ground.scale.setScalar(Math.max(200, r * 20));
    const sh = sun.shadow.camera, b = r + 4;
    sh.left = -b; sh.right = b; sh.top = b; sh.bottom = -b; sh.near = 1; sh.far = b * 6; sh.updateProjectionMatrix();
    sun.position.set(-0.55, 1, 0.35).normalize().multiplyScalar(b * 2.5); sun.target.position.set(0, 0, 0);
    const big = !fit || Math.abs(nf.r - fit.r) / fit.r > 0.25;
    fit = nf;
    if (!moved || big) { moved = false; frame(fit); }
  }

  // Walls: two (back and one side), well open (a sill and a header with the openings between), mostly closed (a door in front),
  // or the two long walls a wall-mounted heater needs. Each wall remembers its outward side for the glass cutaway.
  function addWalls(d, outline, mode, top, slab, mat) {
    const solid = mat({ color: '#EFEBE5', roughness: 0.95 }, 0.6);
    let area = 0;
    outline.forEach(([x1, z1], i) => { const [x2, z2] = outline[(i + 1) % outline.length]; area += x1 * z2 - x2 * z1; });
    const edges = outline.map(([x1, z1], i) => {
      const [x2, z2] = outline[(i + 1) % outline.length], dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz) || 1;
      const n = area > 0 ? { x: -dz / len, z: dx / len } : { x: dz / len, z: -dx / len };
      return { x1, z1, x2, z2, len, n, mx: (x1 + x2) / 2, mz: (z1 + z2) / 2 };
    }).filter((e) => e.len > 0.05);
    // make sure the normals point out of the space (the polygon's winding decides; check against the centre)
    for (const e of edges) if (e.n.x * e.mx + e.n.z * e.mz < 0 && !d.circle && (e.mx * e.mx + e.mz * e.mz) > 0.01) { /* concave edges legitimately face in */ }
    let pick = edges;
    const minZ = Math.min(...edges.map((e) => e.mz)), maxZ = Math.max(...edges.map((e) => e.mz)), minX = Math.min(...edges.map((e) => e.mx));
    if (mode === 'two') pick = d.circle ? edges.filter((e) => -0.6 * e.n.x - 0.8 * e.n.z > 0.45)
      : edges.filter((e) => (e.n.z < -0.7 && e.mz < minZ + 0.5) || (e.n.x < -0.7 && e.mx < minX + 0.5));
    if (mode === 'mount') pick = edges.filter((e) => Math.abs(e.n.z) > 0.7 && (e.mz < minZ + 0.5 || e.mz > maxZ - 0.5));
    const front = mode === 'closed' ? pick.filter((e) => e.n.z > 0.7).sort((a, b) => b.len - a.len)[0] : null;
    const t = 0.45, H = top - slab;
    for (const e of pick) {
      const g = new THREE.Group();
      const ox = e.n.x * t / 2, oz = e.n.z * t / 2, ang = -Math.atan2(e.z2 - e.z1, e.x2 - e.x1);
      const seg = (a, b, y0, y1) => {           // a piece of this wall from a to b along it (0..len), y0..y1 above the slab
        const L = b - a; if (L <= 0.02 || y1 - y0 <= 0.02) return;
        const c = (a + b) / 2 / e.len;
        const m = new THREE.Mesh(new THREE.BoxGeometry(L + (a === 0 ? t / 2 : 0) + (b === e.len ? t / 2 : 0), y1 - y0, t), solid);
        m.userData.solid = solid; m.castShadow = true; m.receiveShadow = true;
        m.position.set(e.x1 + (e.x2 - e.x1) * c + ox, slab + (y0 + y1) / 2, e.z1 + (e.z2 - e.z1) * c + oz); m.rotation.y = ang;
        g.add(m);
      };
      if (mode === 'open') { seg(0, e.len, 0, Math.min(3, H)); seg(0, e.len, Math.max(3, H - 1.3), H); }
      else if (e === front && e.len > 7) { const a = e.len / 2 - 2.5, b = e.len / 2 + 2.5; seg(0, a, 0, H); seg(b, e.len, 0, H); seg(a, b, Math.min(7.2, H - 0.5), H); }
      else seg(0, e.len, 0, H);
      const lines = [];
      g.children.forEach((m) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: evening ? '#8C8590' : '#9A948E', transparent: true, opacity: 0.6 })); l.position.copy(m.position); l.rotation.copy(m.rotation); lines.push(l); });
      const edgesG = new THREE.Group(); lines.forEach((l) => edgesG.add(l));
      world.add(g, edgesG);
      walls.push({ n: e.n, meshes: g.children.slice(), edges: edgesG });
    }
  }

  function update(d, animate = true) {
    last = d;
    build(d);
    fade = animate && !opts.reducedMotion ? 0 : 1;
    applyLook();
    if (fade < 1) {
      const t0 = performance.now();
      const step = (t) => { fade = Math.min(1, (t - t0) / 650); fade = 1 - Math.pow(1 - fade, 3); applyLook(); xray(); renderer.render(scene, camera); if (fade < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    render();
  }

  // keyboard: arrows turn, +/- zoom, 0 resets
  canvas.addEventListener('keydown', (e) => {
    const off = new THREE.Vector3().subVectors(camera.position, controls.target);
    const s = new THREE.Spherical().setFromVector3(off);
    if (e.key === 'ArrowLeft') s.theta -= 8 * DEG; else if (e.key === 'ArrowRight') s.theta += 8 * DEG;
    else if (e.key === 'ArrowUp') s.phi = Math.max(controls.minPolarAngle, s.phi - 5 * DEG);
    else if (e.key === 'ArrowDown') s.phi = Math.min(controls.maxPolarAngle, s.phi + 5 * DEG);
    else if (e.key === '+' || e.key === '=') s.radius = Math.max(controls.minDistance, s.radius * 0.88);
    else if (e.key === '-' || e.key === '_') s.radius = Math.min(controls.maxDistance, s.radius / 0.88);
    else if (e.key === '0' || e.key === 'Home') { api.reset(); e.preventDefault(); return; }
    else return;
    e.preventDefault(); moved = true; hint.style.opacity = '0';
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
    controls.update(); render();
  });

  const api = {
    update: (d) => update(d, true),
    setEvening: (b) => { evening = !!b; if (!moved && fit) frame(fit); applyLook(); render(); },
    reset: () => { moved = false; if (fit) frame(fit); render(); },
    dispose: () => { ro.disconnect(); controls.dispose(); renderer.dispose(); },
  };
  resize();
  update(data, true);
  return api;
}

// ---- geometry helpers ---------------------------------------------------------------------------------------------------
function outlineOf(d) {
  if (d.circle) return ringPts(d.circle, 96);
  const [a, b, c] = d.rects;
  if (d.shape === 'l') return [[0, 0], [a.w, 0], [a.w, a.h], [b.w, a.h], [b.w, a.h + b.h], [0, a.h + b.h]];
  if (d.shape === 'u') return [[0, 0], [a.w, 0], [a.w, a.h + c.h], [c.x, a.h + c.h], [c.x, a.h], [b.w, a.h], [b.w, a.h + b.h], [0, a.h + b.h]];
  return [[0, 0], [a.w, 0], [a.w, a.h], [0, a.h]];
}
function ringPts(c, n) { return Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n; return [c.cx + c.r * Math.cos(t), c.cy + c.r * Math.sin(t)]; }); }
// A THREE.Shape in the x / (sign × z) plane; a floor uses -1 (it is turned face up), a ceiling +1 (turned face down).
function shapeOf(pts, sign) {
  const s = new THREE.Shape();
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, sign * z) : s.moveTo(x, sign * z)));
  s.closePath();
  return s;
}
function addBox(parent, m, w, h, d, x, y, z, shadow) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.castShadow = shadow; b.receiveShadow = true; parent.add(b); return b;
}
function addCyl(parent, m, r, h, x, y, z) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), m);
  c.position.set(x, y, z); c.castShadow = true; parent.add(c); return c;
}
function perimeterBeams(parent, pts, m, y, depth) {
  for (let i = 0; i < pts.length; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, z2 - z1); if (len < 0.01) continue;
    const b = addBox(parent, m, len + 0.42, depth, 0.42, (x1 + x2) / 2, y + depth / 2, (z1 + z2) / 2, true);
    b.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  }
}
// Pergola louvres across the short side of each part, instanced (one draw call however large the space).
function louvres(parent, d, P, m, y) {
  const spacing = 0.9, list = [];
  if (d.circle) {
    const { cx, cy, r } = d.circle;
    for (let x = cx - r + spacing / 2; x < cx + r; x += spacing) { const half = Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)) - 0.25; if (half > 0.3) list.push({ x, y: cy, len: half * 2, rot: 0 }); }
  } else for (const q of d.rects) {
    const across = q.w >= q.h;
    const run = across ? q.w : q.h, len = (across ? q.h : q.w) - 0.3;
    for (let t = spacing / 2; t < run; t += spacing) list.push(across ? { x: q.x + t, y: q.y + q.h / 2, len, rot: 0 } : { x: q.x + q.w / 2, y: q.y + t, len, rot: 1 });
  }
  if (!list.length) return;
  const geo = new THREE.BoxGeometry(0.28, 0.62, 1);
  const inst = new THREE.InstancedMesh(geo, m, list.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  list.forEach((l, i) => {
    const [x, z] = P(l.x, l.y);
    e.set(0, l.rot ? Math.PI / 2 : 0, 0); q.setFromEuler(e);
    s.set(1, 1, l.len); p.set(x, y + 0.42, z); M.compose(p, q, s); inst.setMatrixAt(i, M);
  });
  inst.castShadow = true; inst.receiveShadow = true;
  parent.add(inst);
}

function furniture(parent, items, P, slab, mat) {
  if (!items || !items.length) return;
  const tableMat = mat({ color: '#F4F1EC', roughness: 0.55 }, 0.8);
  const frameMat = mat({ color: '#3A3637', roughness: 0.5, metalness: 0.3 });
  const seatMat = mat({ color: '#DDD5C9', roughness: 0.95 }, 0.5);
  const backMat = mat({ color: '#CFC6B8', roughness: 0.95 }, 0.5);
  const parts = { top: [], round: [], small: [], ped: [], seat: [], back: [] };
  const M = (x, y, z, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, 1, 1));
  const chair = (fx, fz, a, ox, oz) => {
    // plan rotation a (degrees, SVG) → a turn of −a about the vertical; the chair's back is on its local +z
    const ry = -a * DEG, cs = Math.cos(ry), sn = Math.sin(ry);
    const rot = (lx, lz) => [fx + ox + lx * cs + lz * sn, fz + oz - lx * sn + lz * cs];
    const [sx, sz] = rot(0, 0), [bx, bz] = rot(0, 0.66);
    parts.seat.push(M(sx, slab + 0.75, sz, ry)); parts.back.push(M(bx, slab + 2.1, bz, ry));
  };
  for (const f of items) {
    const [x, z] = P(f.x, f.y);
    const rr = (f.rot || 0) * DEG, cs = Math.cos(-rr), sn = Math.sin(-rr);
    const off = (lx, lz) => [lx * cs + lz * sn, -lx * sn + lz * cs];
    if (f.kind === 'round4') { parts.round.push(M(x, slab + 2.45, z)); parts.ped.push(M(x, slab + 1.2, z)); [0, 90, 180, 270].forEach((a) => { const t = a * DEG; chair(x, z, a + 180, Math.sin(t) * 2.55, -Math.cos(t) * 2.55); }); }
    else if (f.kind === 'table2') { parts.small.push(M(x, slab + 2.45, z, -rr)); parts.ped.push(M(x, slab + 1.2, z)); const [a1, b1] = off(0, -2), [a2, b2] = off(0, 2); chair(x, z, 180 + (f.rot || 0), a1, b1); chair(x, z, f.rot || 0, a2, b2); }
    else { parts.top.push(M(x, slab + 2.45, z)); parts.ped.push(M(x, slab + 1.2, z)); chair(x, z, 180, 0, -2.3); chair(x, z, 0, 0, 2.3); chair(x, z, 90, -2.3, 0); chair(x, z, 270, 2.3, 0); }
  }
  const add = (geo, m, list) => {
    if (!list.length) return;
    const inst = new THREE.InstancedMesh(geo, m, list.length);
    list.forEach((mm, i) => inst.setMatrixAt(i, mm));
    inst.castShadow = true; inst.receiveShadow = true; parent.add(inst);
  };
  add(new THREE.BoxGeometry(3, 0.1, 3), tableMat, parts.top);
  add(new THREE.CylinderGeometry(1.75, 1.75, 0.1, 40), tableMat, parts.round);
  add(new THREE.BoxGeometry(2.5, 0.1, 2.5), tableMat, parts.small);
  add(new THREE.CylinderGeometry(0.09, 0.3, 2.4, 14), tableMat, parts.ped);
  add(new THREE.BoxGeometry(1.45, 1.5, 1.35), seatMat, parts.seat);
  add(new THREE.BoxGeometry(1.45, 1.2, 0.18), backMat, parts.back);
}


// which way a linear heater runs: along the longer side of the part it sits in (as the plan draws it)
function alongX(d, p) {
  if (p.wall) return true;
  if (d.circle) return true;
  const c = d.rects.find((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
  return !c || c.w >= c.h;
}

// ---- heater models: the closest real shape of each family, in its finish -------------------------------------------------
function heaterModel(f, mat, fx) {
  const g = new THREE.Group();
  const finish = f.finish === 'silver' ? { color: '#B9BDC1', metalness: 0.85, roughness: 0.32 } : f.finish === 'steel' ? { color: '#9EA3A8', metalness: 0.8, roughness: 0.38 } : { color: '#1D1B1D', metalness: 0.45, roughness: 0.42 };
  const body = mat(finish, 1.2);
  const glow = (k = 1, color = '#FF5A1F') => { const m = new THREE.MeshStandardMaterial({ color: '#2A1209', emissive: color, emissiveIntensity: 1, roughness: 0.6 }); m.userData.k = k; fx.emissive.push(m); return m; };
  const box = (m, w, h, d, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  const halo = (size, y) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: '#FF7A3A', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(size, size, 1); s.position.y = y; g.add(s); fx.halos.push(s); };
  if (f.kind === 'bar' || f.kind === 'panel' || f.kind === 'gas') {
    const L = f.L, W = f.W, D = f.D;
    box(body, L, D, W);
    if (f.kind === 'bar') {
      // end covers: stainless on Classic, black on Select and Coastal
      const endM = f.ends === 'steel' ? mat({ color: '#B8BCC0', metalness: 0.85, roughness: 0.3 }) : mat({ color: '#121112', metalness: 0.5, roughness: 0.5 });
      box(endM, 0.07, D * 1.02, W * 1.02, -L / 2 + 0.035, 0, 0);
      box(endM, 0.07, D * 1.02, W * 1.02, L / 2 - 0.035, 0, 0);
      box(glow(1), L * 0.86, 0.02, W * 0.5, 0, -D / 2 - 0.006, 0);
      const gm = mat({ color: '#2A2829', metalness: 0.6, roughness: 0.4 });
      if (f.grille === 'diamond') {
        // the Signature Diamond Pattern: a lattice of fine diagonals across the face
        const n = Math.round(L / 0.12), step = (L * 0.88) / n, span = W * 0.62, len = Math.hypot(span, step);
        for (let i = 0; i < n; i++) for (const sg of [-1, 1]) {
          const b = box(gm, len, 0.01, 0.01, -L * 0.44 + step * (i + 0.5), -D / 2 - 0.02, 0); b.rotation.y = sg * Math.atan2(span, step);
        }
      } else for (let i = -2; i <= 2; i++) box(gm, L * 0.88, 0.012, 0.012, 0, -D / 2 - 0.02, (i / 2) * W * 0.26);   // Classic's wireframe
    } else if (f.kind === 'panel') {
      const glass = new THREE.MeshStandardMaterial({ color: '#0A0A0B', metalness: 0.2, roughness: 0.12, emissive: '#FF3A12', emissiveIntensity: 1 });
      glass.userData.k = 0.45; fx.emissive.push(glass);
      box(glass, L * 0.96, 0.02, W * 0.84, 0, -D / 2 - 0.006, 0);
    } else {
      box(glow(1.2, '#FF4E14'), L * 0.84, 0.03, W * 0.66, 0, -D / 2 - 0.01, 0);
      box(body, L * 0.95, D * 0.25, 0.04, 0, -D / 2, W / 2);
      box(body, L * 0.95, D * 0.25, 0.04, 0, -D / 2, -W / 2);
    }
    g.userData.faceY = -D / 2 - 0.05;
    halo(Math.max(L, 1.4) * 1.5, -D / 2 - 0.15);
  } else if (f.kind === 'disc' || f.kind === 'arch') {
    const R = f.L / 2;
    const head = new THREE.Group();
    const hd = f.D || 0.24;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.96, hd, 64), body); c.castShadow = true; head.add(c);
    const ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.38, R * 0.86, 64), glow(1)); ring.rotation.x = Math.PI / 2; ring.position.y = -hd / 2 - 0.005; head.add(ring);
    const led = new THREE.MeshStandardMaterial({ color: '#33261A', emissive: '#FFD7A6', emissiveIntensity: 1 }); led.userData.k = 0.5; fx.emissive.push(led);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(R * 0.3, 40), led); lamp.rotation.x = Math.PI / 2; lamp.position.y = -hd / 2 - 0.006; head.add(lamp);
    if (f.kind === 'arch') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.12, 48), body); base.position.y = 0.06; base.castShadow = true; g.add(base);
      const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 6.4, 0), new THREE.Vector3(0.2, 7.7, 0), new THREE.Vector3(1.9, 7.55, 0));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.07, 10), body); tube.castShadow = true; g.add(tube);
      head.position.set(1.9, 7.3, 0); g.add(head);
      g.userData.faceY = 7.1;
      halo(R * 3.2, 7.1); fx.halos[fx.halos.length - 1].position.x = 1.9;
    } else { g.add(head); g.userData.faceY = -hd / 2 - 0.05; halo(R * 3.2, -hd / 2 - 0.05); }
  } else if (f.kind === 'post') {
    // Tungsten Portable: a slim tapered column on a square base, the burner head under its hood
    box(body, f.L, 0.22, f.L, 0, 0.11, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 5.6, 4, 1), body); col.rotation.y = Math.PI / 4; col.position.y = 0.22 + 2.8; col.castShadow = true; g.add(col);
    box(body, 1.25, 0.9, 1.25, 0, 6.3, 0);
    box(glow(1.2, '#FF4E14'), 1.1, 0.5, 1.1, 0, 6.05, 0).scale.set(1.02, 1, 1.02);
    box(body, 1.7, 0.16, 1.7, 0, 6.85, 0);
    g.userData.faceY = 6.0;
    halo(2.6, 6.0);
  }
  return g;
}

// ---- textures (drawn once, in code) ---------------------------------------------------------------------------------------
let _deck, _paver, _halo; const _sky = {};
function deckTexture() {
  if (_deck) return _deck.clone();
  // 8 ft × 4 ft of deck: boards 5.5 in wide running the length, staggered butt joints, a fine grain
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d'); const px = 128, board = 0.4583 * px;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#5E4B3B'; x.fillRect(0, 0, 1024, 512);
  for (let r = 0; r * board < 512; r++) {
    const y = r * board, joint = rnd() * 1024;
    for (const [a, b] of [[0, joint], [joint, 1024]]) {
      const l = 168 + rnd() * 22, tone = `rgb(${l + 18},${l - 4},${l - 30})`;
      x.fillStyle = tone; x.fillRect(a + 1.5, y + 1.5, b - a - 3, board - 3);
      x.globalAlpha = 0.08;
      for (let k = 0; k < 9; k++) { x.fillStyle = rnd() > 0.5 ? '#FFF6E8' : '#6B5643'; x.fillRect(a + 2, y + 3 + rnd() * (board - 6), b - a - 4, 1 + rnd() * 1.5); }
      x.globalAlpha = 1;
    }
  }
  _deck = new THREE.CanvasTexture(c); _deck.colorSpace = THREE.SRGBColorSpace;
  _deck.wrapS = _deck.wrapT = THREE.RepeatWrapping; _deck.repeat.set(1 / 8, 1 / 4);
  return _deck.clone();
}
function paverTexture() {
  if (_paver) return _paver.clone();
  // 4 ft × 4 ft of limestone pavers, 2 ft square, half-bond
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'); const s = 256;
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#B8AFA3'; x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 2; r++) for (let k = -1; k < 3; k++) {
    const ox = k * s + (r % 2) * s / 2, l = 214 + rnd() * 14;
    x.fillStyle = `rgb(${l},${l - 6},${l - 16})`; x.fillRect(ox + 2, r * s + 2, s - 4, s - 4);
    x.globalAlpha = 0.05; for (let i = 0; i < 40; i++) { x.fillStyle = rnd() > 0.5 ? '#fff' : '#7a7064'; x.beginPath(); x.arc(ox + rnd() * s, r * s + rnd() * s, 1 + rnd() * 6, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  _paver = new THREE.CanvasTexture(c); _paver.colorSpace = THREE.SRGBColorSpace;
  _paver.wrapS = _paver.wrapT = THREE.RepeatWrapping; _paver.repeat.set(1 / 4, 1 / 4);
  return _paver.clone();
}
function haloTexture() {
  if (_halo) return _halo;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,190,140,.9)'); g.addColorStop(0.25, 'rgba(255,120,60,.35)'); g.addColorStop(1, 'rgba(255,90,30,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  _halo = new THREE.CanvasTexture(c); _halo.colorSpace = THREE.SRGBColorSpace; return _halo;
}
function skyTexture([top, bottom]) {
  const k = top + bottom; if (_sky[k]) return _sky[k];
  const c = document.createElement('canvas'); c.width = 2; c.height = 256;
  const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; _sky[k] = t; return t;
}
// One warm pool per heater, sized to its coverage, clipped to the space (as the plan draws it).
function poolTexture(d) {
  const W = d.bbox.w, H = d.bbox.h, k = Math.min(1024 / Math.max(W, H), 40);
  const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(W * k)); c.height = Math.max(8, Math.round(H * k));
  const x = c.getContext('2d');
  x.beginPath();
  outlineOf(d).forEach(([px, py], i) => (i ? x.lineTo(px * k, py * k) : x.moveTo(px * k, py * k)));
  x.closePath(); x.clip();
  x.globalCompositeOperation = 'lighter';
  for (const p of d.heaters) {
    const cy = p.wall ? p.y + (p.y < H / 2 ? 1 : -1) * d.radius * 0.45 : p.y;
    const g = x.createRadialGradient(p.x * k, cy * k, 0, p.x * k, cy * k, d.radius * k);
    g.addColorStop(0, 'rgba(255,104,44,.55)'); g.addColorStop(0.45, 'rgba(255,96,40,.28)'); g.addColorStop(1, 'rgba(255,90,36,0)');
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function disposeTree(o) {
  o.traverse((n) => {
    if (n.geometry) n.geometry.dispose();
    const ms = Array.isArray(n.material) ? n.material : n.material ? [n.material] : [];
    for (const m of ms) { if (m.map && m.map !== _halo) m.map.dispose(); m.dispose(); }
  });
}

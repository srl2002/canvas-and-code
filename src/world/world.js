// The scene behind the page: northern lights over a lake, a travel journal, and the paper globe it opens into.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import countries from 'world-atlas/countries-110m.json';
import { createSky, mountains } from './sky.js';
import { north, jodhpur, kerala, lineMats } from './places.js';
import { journal, worldTex, LAST } from './book.js';
import { paperGlobe, lonlat } from './globe.js';

const M = THREE.MathUtils,
  ss = M.smoothstep,
  sr = M.smootherstep,
  FOV = 46;
const ORDER = [null, 'jodhpur', 'kerala', 'north', null];
// One stop per chapter: where the camera is, what it looks at, and which side the words are on.
const STOPS = [
  { p: [0, 3.35, 8.9], t: [0, 3.05, 0], side: -1 },
  { p: [2.3, 3.35, 6.3], t: [0.7, 2.55, 0], side: -1 },
  { p: [-1.1, 3.25, 6.4], t: [0.75, 2.6, 0], side: 1 },
  { p: [2.0, 3.3, 6.6], t: [0.65, 2.6, 0], side: -1 },
  { p: [0, 3.35, 8.9], t: [0, 3.05, 0], side: -1 },
];

// Country names as they read in "Flying to ..."
const FULL = {
  'United States of America': 'the United States',
  'United Kingdom': 'the United Kingdom',
  Netherlands: 'the Netherlands',
  Philippines: 'the Philippines',
  'W. Sahara': 'Western Sahara',
  'Dem. Rep. Congo': 'the DR Congo',
  Congo: 'the Congo',
  'Central African Rep.': 'the Central African Republic',
  'Dominican Rep.': 'the Dominican Republic',
  'S. Sudan': 'South Sudan',
  'Eq. Guinea': 'Equatorial Guinea',
  'Bosnia and Herz.': 'Bosnia and Herzegovina',
  'Solomon Is.': 'the Solomon Islands',
  'Falkland Is.': 'the Falkland Islands',
};
let shapes = null;
function nameAt(lon, lat) {
  shapes ??= feature(countries, countries.objects.countries).features;
  const name = shapes.find((f) => geoContains(f, [lon, lat]))?.properties.name;
  if (!name) return null;
  return name === 'France' && lon < -40 ? 'French Guiana' : FULL[name] || name;
}

export function createWorld(canvas, { still = false, onVisit = () => {}, onOpen = () => {} } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping;
  r.autoClear = false;
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(FOV, 1, 0.02, 400),
    root = new THREE.Group();
  scene.add(root);
  scene.fog = new THREE.Fog('#14232c', 60, 230);
  const room = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const sky = createSky(r);
  scene.add(sky.dome, sky.stars);
  const lake = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshBasicMaterial({ color: '#04101a', transparent: true, opacity: 0.3, depthWrite: false, depthTest: false, fog: false }),
  );
  lake.rotation.x = -Math.PI / 2;
  lake.renderOrder = 20;
  scene.add(lake);

  // The mountains and the journal are lit and drawn separately.
  const far = new THREE.Group(),
    moon = new THREE.DirectionalLight('#b4e6d0', 0.75);
  moon.position.set(6, 10, 3);
  far.add(mountains(), new THREE.HemisphereLight('#aebccd', '#141c2e', 0.4), moon);
  root.add(far);
  const near = new THREE.Group(),
    DIR = new THREE.Vector3(-3.5, 8, 6).normalize(),
    key = new THREE.DirectionalLight('#fff0dc', 1.95),
    rim = new THREE.DirectionalLight('#7dffb8', 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  rim.position.set(3, 4, -8);
  near.add(new THREE.HemisphereLight('#e4f6ee', '#3a4274', 1.2), key, key.target, rim);
  root.add(near);

  // The journal, with a model of each place standing on its page.
  const models = { jodhpur: jodhpur(), kerala: kerala(), north: north() },
    marks = ORDER.map((k) => k && models[k]),
    B = journal(models, room),
    book = new THREE.Group();
  book.add(B.g);
  near.add(book);
  marks.forEach((m) => {
    if (m) {
      m.position.set(1.27, 0.36, 0);
      m.scale.setScalar(1.12);
      book.add(m);
    }
  });
  marks.filter(Boolean).forEach((m) => {
    m.children.find((o) => o.material?.isLineMaterial).material.linewidth = 1.7;
  });

  const pencil = new THREE.Group(),
    pen = new THREE.Group();
  const stick = (top, bottom, h, y, color, n = 6) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, n), new THREE.MeshLambertMaterial({ color, flatShading: true }));
    m.position.y = y + h / 2;
    m.castShadow = true;
    pen.add(m);
  };
  stick(0.018, 0.001, 0.05, 0, '#1b2350');
  stick(0.055, 0.018, 0.13, 0.05, '#e9c79a');
  stick(0.055, 0.055, 1.0, 0.18, '#18a999');
  stick(0.057, 0.057, 0.09, 1.18, '#d9dde8', 12);
  stick(0.052, 0.055, 0.1, 1.27, '#ff9fc0', 12);
  pen.rotation.set(0.35, 0, -0.6);
  pencil.add(pen);
  book.add(pencil);

  const G = paperGlobe(worldTex(), B.map, DIR);
  near.add(G.g);

  let W = 1,
    H = 1,
    prog = 0,
    shown = 0,
    past = 0,
    clock = still ? 40 : 0,
    since = 0,
    mx = 0,
    my = 0,
    sx = 0,
    sy = 0,
    raf = 0,
    last = 0,
    down = null,
    open = 1;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    focus = new THREE.Vector3(),
    tip = new THREE.Vector3(),
    penAt = new THREE.Vector3(2.05, 0.62, 1.7),
    ray = new THREE.Raycaster();

  // Pencil lines first, then colour, as each chapter arrives.
  function sketching(i, f, dt, t, side) {
    let busy = null;
    marks.forEach((m, k) => {
      if (!m) return;
      let line = 0,
        wash = 0,
        fold = 1;
      if (k === i) {
        line = wash = 1;
        fold = 1 - ss(f, 0, 0.2);
      }
      if (k === i + 1) {
        line = M.clamp((f - 0.54) / 0.32, 0, 1);
        wash = ss(f, 0.76, 0.97);
        if (line > 0 && line < 1) busy = [m, line];
      }
      m.userData.set(fold < 0.02 ? 0 : line, fold < 0.02 ? 0 : wash);
      m.scale.y = 1.12 * Math.max(0.001, fold);
    });
    if (busy) {
      busy[0].userData.tip(busy[1], tip).multiplyScalar(1.12).add(busy[0].position);
      tip.x += Math.sin(t * 31) * 0.012;
    } else tip.set(side < 0 ? 2.1 : -1.5, 0.66 + Math.sin(t * 1.1) * 0.05, side < 0 ? 1.75 : 0.9);
    if (dt) penAt.lerp(tip, 1 - Math.exp(-dt * (busy ? 26 : 4)));
    else penAt.copy(tip);
    pencil.position.copy(penAt);
  }

  function light(at, size) {
    key.target.position.copy(at);
    key.position.copy(at).addScaledVector(DIR, size * 2.4);
    const q = key.shadow.camera;
    q.left = q.bottom = -size;
    q.right = q.top = size;
    q.near = size * 0.2;
    q.far = size * 5;
    q.updateProjectionMatrix();
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.004 * size;
  }

  // Chapter i, a fraction f of the way to the next one. Returns the side the words are on.
  function pose(i, f, t, dt, phone) {
    const s0 = STOPS[i],
      s1 = STOPS[i + 1],
      e = sr(f, 0, 1),
      side = M.lerp(s0.side, s1.side, e),
      rise = still ? 1 : sr(since, 0.5, 3.6);
    a.fromArray(s0.p).lerp(b.fromArray(s1.p), e);
    b.fromArray(s0.t).lerp(c.fromArray(s1.t), e);
    a.y += Math.sin(e * Math.PI) * 0.6;
    // how far the book has opened into the globe
    open = M.clamp(i === 0 ? Math.min(rise, 1 - f / 0.5) : i === LAST - 1 ? (f - 0.3) / 0.55 : 0, 0, 1);
    const lift = sr(open, 0, 0.75),
      folded = open < 0.004;
    book.visible = folded;
    G.g.visible = !folded;
    book.position.set(0, 1.05 + Math.sin(t * 0.8) * 0.04 * (1 - lift), 0);
    book.rotation.set(0.3, sx * 0.06, Math.sin(t * 0.6) * 0.006);
    if (i === 0) B.turn(f > 0.02 ? 1 : 0, 0);
    else if (i === LAST - 1) B.turn(LAST - 1, 0);
    else B.turn(i, M.clamp((f - 0.18) / 0.38, 0, 1));
    const art = i === 0 ? (f > 0.02 ? 1 : 0) : LAST - 1;
    if (art || since < 5) {
      G.u.tL.value = B.L[art];
      G.u.tR.value = B.R[art];
    }
    sketching(i, f, dt, t, side);
    if (!folded) {
      G.g.position.set(0, M.lerp(book.position.y, 3.3 + Math.sin(t * 0.7) * 0.04, lift), M.lerp(0, -0.1, lift));
      G.g.scale.setScalar(M.lerp(1, 1.12, lift));
      G.update(dt, t, still, open, cam);
    }
    const inside = Math.min(1, shown, LAST - shown);
    if (phone) b.x = M.lerp(b.x, 0.9, inside);
    a.sub(b)
      .multiplyScalar(phone ? 1.62 * M.lerp(1, 0.93, inside) : Math.max(1, 1.5 / (W / H)))
      .add(b);
    // past the last chapter the globe scrolls away with the page
    if (past > 0) G.g.position.y += past * 2 * a.distanceTo(b) * Math.tan(M.degToRad(FOV / 2));
    light(focus.set(0, 2.2, 0), 4.6);
    return side;
  }

  function frame(dt = 0) {
    const phone = W < 860,
      t = clock,
      i = Math.min(Math.floor(shown), LAST - 1),
      f = shown - i,
      gone = past > 1.15;
    near.updateMatrixWorld();
    const side = pose(i, f, t, dt, phone);
    a.x += sx * 0.25;
    a.y -= sy * 0.12;
    cam.position.copy(a);
    cam.lookAt(b);
    cam.aspect = W / H;
    if (phone) cam.setViewOffset(W, H, 0, H * 0.16, W, H);
    else cam.setViewOffset(W, H, side * W * 0.185, 0, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    if (dt) sky.update(t + 60);
    else sky.whole(t + 60);
    for (const m of lineMats) m.resolution.set(W, H);
    r.clear();
    sky.dome.position.copy(cam.position).setY(0);
    sky.stars.position.set(cam.position.x, 0, cam.position.z);
    // Everything is drawn twice: upside down for the lake, then the right way up.
    const labels = G.tags.map((o) => o.visible);
    const pass = (flip) => {
      root.scale.y = flip;
      sky.dome.visible = sky.stars.visible = lake.visible = flip < 0;
      G.tags.forEach((o, n) => {
        o.visible = flip > 0 && labels[n];
      });
      far.visible = true;
      near.visible = false;
      r.render(scene, cam);
      if (gone) return;
      sky.dome.visible = sky.stars.visible = false;
      far.visible = false;
      near.visible = true;
      r.render(scene, cam);
    };
    pass(-1);
    r.clearDepth();
    pass(1);
    far.visible = near.visible = true;
  }

  let slow = 0,
    seen = 0,
    eased = false,
    skip = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    // Behind the written pages only the sky is left, and it moves slowly enough to draw every third frame.
    if (past > 1.15 && ++skip % 3) return;
    if (past < 1.15 && seen++ > 20 && !eased) {
      slow = Math.max(0, slow + (now - last > 30 ? 1 : -1));
      if (slow > 45) {
        eased = true;
        r.setPixelRatio(1);
        r.setSize(W, H, false);
        sky.px.value = 1;
      }
    }
    const dt = M.clamp((now - last) / 1000, 0, 0.05), // the first frame can be stamped just before start()
      k = 1 - Math.exp(-dt * 4.5);
    last = now;
    clock += dt;
    since += dt;
    const pace = dt * (1 + 2.5 * Math.max(0, Math.abs(prog - shown) - 1)); // hurry when the page has jumped several chapters
    shown += M.clamp((prog - shown) * k, -pace, pace);
    if (Math.abs(prog - shown) < 0.0005) shown = prog;
    sx += (mx - sx) * k;
    sy += (my - sy) * k;
    if (at && !(++tick % 10)) hover(); // the globe may have turned under a still pointer
    frame(Math.max(dt, 0.0001));
  }

  // What is under the pointer: a label or marked place (id), or a point on the globe (n).
  function hit(x, y) {
    if (open < 0.9 || past > 0.6) return null;
    ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, cam);
    const label = ray.intersectObjects(G.tags.filter((o) => o.visible))[0];
    if (label) return { id: label.object.userData.id };
    const h = ray.intersectObject(G.sphere)[0],
      mark = ray.intersectObjects(G.marks.map((m) => m.userData.solid))[0];
    if (mark && (!h || mark.distance < h.distance + 0.05)) return { id: G.idOf(mark.object) };
    if (!h) return null;
    const n = G.ball.worldToLocal(h.point.clone()).normalize();
    return { n, id: G.near(n) };
  }

  // Bring up the name of the place under the pointer.
  let at = null,
    hot = null,
    tick = 0;
  function name(id = null) {
    if (id === hot) return;
    G.name((hot = id));
    if (still) frame();
  }
  function hover() {
    const h = at && hit(...at);
    name(h?.id);
    return !h ? '' : h.id ? 'place' : 'globe';
  }

  return {
    resize() {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      const px = eased ? 1 : Math.min(devicePixelRatio, W < 860 ? 1.6 : 1.75);
      r.setPixelRatio(px);
      r.setSize(W, H, false);
      sky.px.value = px;
      frame(still ? 0 : 0.0001);
    },
    // v runs from 0 to LAST through the chapters; beyond is how many screens the page has scrolled past them.
    scroll(v, beyond = 0) {
      const settled = past > 1.15 && beyond > 1.15;
      prog = v;
      past = beyond;
      if (past > 1.15) shown = v;
      if (still && !settled) {
        shown = v;
        frame();
      }
    },
    pointer(x, y) {
      mx = x;
      my = y;
    },
    // The pointer is at x, y on the scene, or has left it. Says whether it is on a place, the globe or neither.
    over(x, y) {
      at = x === undefined ? null : [x, y];
      return hover();
    },
    down(x, y) {
      const h = hit(x, y);
      if (!h) return false;
      name(h.id);
      down = { x, y, moved: 0 };
      return true;
    },
    move(x, y) {
      if (!down) return;
      const dx = x - down.x,
        dy = y - down.y;
      down = { x, y, moved: down.moved + Math.abs(dx) + Math.abs(dy) };
      if (down.moved > 5) G.drag(dx, dy);
      if (still) frame();
    },
    up(x, y) {
      if (!down) return;
      const { moved } = down;
      down = null;
      if (moved > 6 || x < 0) return;
      const h = hit(x, y);
      if (!h) return;
      if (h.id) return onOpen(h.id);
      const [lon, lat] = lonlat(h.n);
      G.go(lon, lat, true);
      if (still) frame();
      onVisit(nameAt(lon, lat));
    },
    start() {
      if (still) return frame();
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
    // Jump to an exact moment, for screenshots.
    seek(t, v) {
      cancelAnimationFrame(raf);
      clock = t;
      since = 9;
      shown = prog = Math.max(0, v - 0.004);
      frame(0.001);
      shown = prog = v;
      penAt.copy(tip);
      frame(0.03);
      frame();
    },
  };
}

globalThis.createWorld = createWorld;

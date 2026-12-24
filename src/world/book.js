// The travel journal: a stitched leather cover, worn paper, a ribbon, and pages painted like a real sketchbook.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { geoNaturalEarth1, geoEquirectangular, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-110m.json';

export const PW = 2.5,
  PD = 3.1;
export const PLACES = { north: [20, 69.5], jodhpur: [73, 26.3], kerala: [76.6, 9.2] };
export const HAND = '"Reenie Beanie", cursive';
export const hump = (u) => 0.1 + 0.16 * Math.sin(Math.PI * Math.pow(u, 0.55));
const M = THREE.MathUtils,
  INK = '#1b2350',
  LAND = feature(land, land.objects.land);
const seeded = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
export const canvasTex = (w, h, draw, srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  draw(x);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData = { x };
  return t;
};

// ---- page painting (1000 x 1240) ----
function paper(x, side, seed) {
  const rnd = seeded(seed);
  x.globalAlpha = 1;
  x.fillStyle = '#f7eeda';
  x.fillRect(0, 0, 1000, 1240);
  for (let i = 0; i < 5200; i++) {
    x.fillStyle = rnd() > 0.5 ? `rgba(255,252,240,${0.1 + rnd() * 0.25})` : `rgba(126,92,48,${0.02 + rnd() * 0.05})`;
    const r = 1 + rnd() * 2.6;
    x.fillRect(rnd() * 1000, rnd() * 1240, r * (1 + rnd() * 2), r);
  }
  const g = x.createLinearGradient(side < 0 ? 1000 : 0, 0, side < 0 ? 0 : 1000, 0);
  g.addColorStop(0, 'rgba(92,58,24,.42)');
  g.addColorStop(0.05, 'rgba(110,74,34,.17)');
  g.addColorStop(0.17, 'rgba(120,84,40,0)');
  g.addColorStop(0.9, 'rgba(140,96,44,0)');
  g.addColorStop(1, 'rgba(140,92,40,.24)');
  x.fillStyle = g;
  x.fillRect(0, 0, 1000, 1240);
  for (const [y0, y1] of [
    [0, 60],
    [1240, 1170],
  ]) {
    const e = x.createLinearGradient(0, y0, 0, y1);
    e.addColorStop(0, 'rgba(140,92,40,.22)');
    e.addColorStop(1, 'rgba(140,92,40,0)');
    x.fillStyle = e;
    x.fillRect(0, Math.min(y0, y1), 1000, 70);
  }
}
function blot(x, cx, cy, r, color, rnd, a = 0.3, squash = 0.86) {
  x.fillStyle = color;
  for (let k = 0; k < 4; k++) {
    x.globalAlpha = a * (k === 3 ? 0.55 : 1) * 0.62;
    x.beginPath();
    const p = rnd() * 6,
      q = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * 6.2832,
        w = r * (1 - k * 0.05) * (1 + 0.09 * Math.sin(t * q + p) + 0.05 * Math.sin(t * (q + 4) + p * 2) + (rnd() - 0.5) * 0.03);
      x.lineTo(cx + Math.cos(t) * w, cy + Math.sin(t) * w * squash);
    }
    x.fill();
  }
  x.globalAlpha = a * 0.75;
  x.strokeStyle = color;
  x.lineWidth = Math.max(2, r * 0.03);
  x.stroke();
  x.globalAlpha = 1;
}
function tape(x, cx, cy, w, h, ang, color = '#e9c46a') {
  x.save();
  x.translate(cx, cy);
  x.rotate(ang);
  x.globalAlpha = 0.62;
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(-w / 2, -h / 2);
  x.lineTo(w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) x.lineTo(w / 2 + (i % 2 ? 7 : 0), -h / 2 + (h * i) / 6);
  x.lineTo(-w / 2, h / 2);
  for (let i = 6; i >= 0; i--) x.lineTo(-w / 2 - (i % 2 ? 7 : 0), -h / 2 + (h * i) / 6);
  x.fill();
  x.globalAlpha = 0.22;
  x.fillStyle = '#fff';
  for (let i = -3; i < 4; i++) x.fillRect((i * w) / 7, -h / 2, 6, h);
  x.restore();
}
function card(x, cx, cy, w, h, ang, draw) {
  x.save();
  x.translate(cx, cy);
  x.rotate(ang);
  x.shadowColor = 'rgba(60,34,10,.42)';
  x.shadowBlur = 26;
  x.shadowOffsetY = 10;
  x.fillStyle = '#fffaf0';
  x.fillRect(-w / 2, -h / 2, w, h);
  x.shadowColor = 'transparent';
  x.beginPath();
  x.rect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44);
  x.clip();
  x.translate(-w / 2 + 22, -h / 2 + 22);
  draw(w - 44, h - 44);
  x.restore();
}
function postmark(x, cx, cy, r, word, ang) {
  x.save();
  x.translate(cx, cy);
  x.rotate(ang);
  x.globalAlpha = 0.55;
  x.strokeStyle = x.fillStyle = '#3a3f7a';
  x.lineWidth = 5;
  for (const q of [r, r * 0.66]) {
    x.beginPath();
    x.arc(0, 0, q, 0, 6.3);
    x.stroke();
  }
  for (let j = -2; j <= 2; j++) {
    x.beginPath();
    for (let i = 0; i <= 30; i++) x.lineTo(r + 8 + i * 6, j * r * 0.27 + Math.sin(i * 0.6) * 7);
    x.stroke();
  }
  x.font = `600 ${r * 0.27}px Figtree, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const s = word.toUpperCase(),
    st = Math.min(0.42, 5.4 / s.length);
  [...s].forEach((c, i) => {
    x.save();
    x.rotate((i - (s.length - 1) / 2) * st);
    x.fillText(c, 0, -r * 0.83);
    x.restore();
  });
  x.beginPath();
  x.moveTo(0, -r * 0.4);
  x.lineTo(r * 0.12, -r * 0.1);
  x.lineTo(r * 0.42, 0);
  x.lineTo(r * 0.12, r * 0.1);
  x.lineTo(0, r * 0.4);
  x.lineTo(-r * 0.12, r * 0.1);
  x.lineTo(-r * 0.42, 0);
  x.lineTo(-r * 0.12, -r * 0.1);
  x.closePath();
  x.stroke();
  x.restore();
  x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
}
// An ink and watercolour study of a place, painted from its own model, far shapes first.
function study(x, w, h, model, sky, seed) {
  const rnd = seeded(seed);
  {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sky[0]);
    g.addColorStop(0.75, sky[1]);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) blot(x, rnd() * w, rnd() * h * 0.7, 60 + rnd() * 120, rnd() > 0.5 ? '#ffffff' : sky[0], rnd, 0.12, 0.5);
  }
  const ca = Math.cos(0.35),
    sa = Math.sin(0.35),
    cb = Math.cos(0.42),
    sb = Math.sin(0.42),
    S = w / 2.75,
    P = (X, Y, Z) => {
      const p = X * ca + Z * sa,
        q = -X * sa + Z * ca;
      return [w / 2 + p * S, h * 0.8 - (Y * cb - q * sb) * S, q * cb + Y * sb];
    },
    L = [];
  for (const o of model.userData.raw.solid) {
    const p = o.attributes.position,
      c = o.attributes.color,
      k = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const v = [0, 1, 2].map((j) => P(p.getX(i + j), p.getY(i + j), p.getZ(i + j)));
      k.setRGB(c.getX(i), c.getX(i) === undefined ? 0 : c.getY(i), c.getZ(i));
      const lit = 1 + 0.22 * Math.sign((v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[2][0] - v[0][0]) * (v[1][1] - v[0][1])) * 0.4;
      L.push([(v[0][2] + v[1][2] + v[2][2]) / 3, v, '#' + k.clone().multiplyScalar(lit).getHexString()]);
    }
  }
  for (const s of model.userData.raw.seg) {
    const a = P(s[0], s[1], s[2]),
      b = P(s[3], s[4], s[5]);
    L.push([(a[2] + b[2]) / 2 + 0.03, [a, b], null]);
  }
  L.sort((a, b) => a[0] - b[0]);
  x.lineCap = x.lineJoin = 'round';
  for (const [, v, c] of L) {
    x.beginPath();
    v.forEach((p) => x.lineTo(p[0], p[1]));
    if (c) {
      x.closePath();
      x.fillStyle = x.strokeStyle = c;
      x.lineWidth = 1;
      x.fill();
      x.stroke();
    } else {
      x.strokeStyle = 'rgba(24,30,66,.82)';
      x.lineWidth = 2.1;
      x.stroke();
    }
  }
  for (let i = 0; i < 70; i++) {
    x.globalAlpha = 0.07 + rnd() * 0.08;
    x.fillStyle = rnd() > 0.5 ? '#fff' : '#7a5a30';
    const r = 8 + rnd() * 46;
    x.beginPath();
    x.ellipse(rnd() * w, rnd() * h, r, r * 0.6, rnd() * 3, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
}
function placePage(x, { title, sw, sky, seed }, model) {
  paper(x, -1, seed);
  const rnd = seeded(seed + 4);
  x.fillStyle = INK;
  const ws = title.split('|');
  x.font = `${ws.length > 1 ? 150 : 200}px ${HAND}`;
  ws.forEach((l, i) => x.fillText(l, 86, ws.length > 1 ? 150 + i * 112 : 205));
  x.strokeStyle = sw[0][0];
  x.lineWidth = 9;
  x.lineCap = 'round';
  x.globalAlpha = 0.75;
  x.beginPath();
  for (let i = 0; i <= 20; i++) x.lineTo(90 + i * 18, (ws.length > 1 ? 292 : 240) + Math.sin(i * 0.9) * 5 - i * 0.4);
  x.stroke();
  x.globalAlpha = 1;
  card(x, 470, 600, 760, 600, -0.035, (w, h) => study(x, w, h, model, sky, seed + 9));
  tape(x, 150, 330, 190, 56, -0.62, sw[2][0]);
  tape(x, 800, 858, 190, 56, -0.55, sw[2][0]);
  postmark(x, 775, 170, 92, ws[0], -0.16);
  sw.forEach(([c, n], i) => {
    const cx = 150 + i * 225;
    blot(x, cx, 1010, 72, c, rnd, 0.62);
    x.fillStyle = '#39406e';
    x.font = `62px ${HAND}`;
    x.textAlign = 'center';
    n.split(' ').forEach((l, j) => x.fillText(l, cx, 1128 + j * 48));
    x.textAlign = 'left';
  });
}
function washPage(x, { sw, seed }) {
  paper(x, 1, seed + 31);
  const rnd = seeded(seed + 77);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283;
    blot(x, 500 + Math.cos(a) * 300, 610 + Math.sin(a) * 380, 120 + rnd() * 90, sw[i % 4][0], rnd, 0.2);
  }
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 6.283,
      d = 420 + rnd() * 120;
    x.globalAlpha = 0.5;
    x.fillStyle = sw[i % 4][0];
    x.beginPath();
    x.arc(500 + Math.cos(a) * d * 0.9, 620 + Math.sin(a) * d * 1.1, 2 + rnd() * rnd() * 13, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
}

function mapPage(x, side) {
  paper(x, side, side < 0 ? 51 : 63);
  const rnd = seeded(8),
    p = geoPath(
      geoNaturalEarth1()
        .scale(372)
        .translate([side < 0 ? 1000 : 0, 640])
        .rotate([-40, 0]),
      x,
    );
  for (const [w, a] of [
    [46, 0.06],
    [26, 0.09],
    [12, 0.13],
  ]) {
    x.strokeStyle = `rgba(43,150,190,${a})`;
    x.lineWidth = w;
    x.beginPath();
    p(LAND);
    x.stroke();
  }
  x.save();
  x.beginPath();
  p(LAND);
  x.clip();
  x.fillStyle = '#9ccfa2';
  x.fillRect(0, 0, 1000, 1240);
  ['#3aa77d', '#f2c46b', '#2f9a92', '#f0a06a'].forEach((c, i) => {
    for (let k = 0; k < 9; k++) blot(x, rnd() * 1000, 200 + rnd() * 800, 60 + rnd() * 110, c, rnd, 0.18);
  });
  x.restore();
  x.strokeStyle = INK;
  x.lineWidth = 3.4;
  x.beginPath();
  p(LAND);
  x.stroke();
  if (side < 0) {
    x.fillStyle = INK;
    x.font = `170px ${HAND}`;
    x.fillText('Places', 86, 190);
  }
}

const PAGES = {
  jodhpur: {
    title: 'Jodhpur',
    seed: 11,
    sky: ['#ffd9a8', '#fff1d6'],
    sw: [
      ['#3c6fe0', 'house blue'],
      ['#e0a56c', 'sandstone'],
      ['#b8744a', 'hill'],
      ['#f2c04e', 'window light'],
    ],
  },
  kerala: {
    title: 'Kerala',
    seed: 23,
    sky: ['#a9e0e6', '#f3f8e4'],
    sw: [
      ['#2f9e5f', 'palm'],
      ['#2ba6a0', 'backwater'],
      ['#dcae62', 'thatch'],
      ['#c4553a', 'roof tile'],
    ],
  },
  north: {
    title: 'Northern|lights',
    seed: 37,
    sky: ['#1c3d5e', '#4fae93'],
    sw: [
      ['#3fbf86', 'aurora green'],
      ['#8a63d8', 'violet'],
      ['#ff8a3d', 'tent orange'],
      ['#7fa9d6', 'snow shadow'],
    ],
  },
};

export function leatherTex() {
  const rnd = seeded(5);
  return canvasTex(1024, 1024, (x) => {
    x.fillStyle = '#8a4526';
    x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      x.globalAlpha = 0.07;
      x.fillStyle = rnd() > 0.5 ? '#b9683a' : '#4e2110';
      x.beginPath();
      x.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 140, 20 + rnd() * 80, rnd() * 3, 0, 7);
      x.fill();
    }
    for (let i = 0; i < 15000; i++) {
      x.globalAlpha = 0.08 + rnd() * 0.2;
      x.fillStyle = rnd() > 0.45 ? '#4a1f0e' : '#c67a48';
      const r = 1 + rnd() * 2.4;
      x.beginPath();
      x.arc(rnd() * 1024, rnd() * 1024, r, 0, 7);
      x.fill();
    }
    for (let i = 0; i < 40; i++) {
      x.globalAlpha = 0.16;
      x.strokeStyle = '#d99a68';
      x.lineWidth = 1 + rnd() * 1.5;
      const a = rnd() * 1024,
        b = rnd() * 1024;
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(a + rnd() * 60, b + rnd() * 40, a + (rnd() - 0.3) * 160, b + (rnd() - 0.5) * 90);
      x.stroke();
    }
    x.globalAlpha = 1;
  });
}

export function journal(models, room) {
  const g = new THREE.Group(),
    leather = leatherTex(),
    std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, envMap: room, envMapIntensity: 0.32, ...o });
  leather.wrapS = leather.wrapT = THREE.RepeatWrapping;
  const hide = std('#ffffff', { map: leather, bumpMap: leather, bumpScale: 1.6, roughness: 0.52 }),
    brass = std('#d9a648', { metalness: 0.85, roughness: 0.3 }),
    thread = std('#f0cf94', { roughness: 0.9 }),
    add = (geo, m, x = 0, y = 0, z = 0, p = g) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      p.add(o);
      return o;
    };
  const CW = PW + 0.21,
    CD = PD + 0.4;
  for (const s of [-1, 1]) {
    const b = new RoundedBoxGeometry(CW, 0.11, CD, 5, 0.05),
      uv = b.attributes.uv,
      q = b.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (q.getX(i) * s + q.getY(i)) * 0.34, q.getZ(i) * 0.34);
    add(b, hide, s * (CW / 2 + 0.03), 0.05, 0);
    // saddle stitching round the border
    const st = [],
      n = (a, b, k) => {
        for (let i = 0; i < k; i++) st.push([M.lerp(a[0], b[0], (i + 0.5) / k), M.lerp(a[1], b[1], (i + 0.5) / k), Math.abs(b[0] - a[0]) > 0.1]);
      };
    const X0 = 0.16,
      X1 = CW - 0.055,
      Z = CD / 2 - 0.06;
    n([X0, -Z], [X1, -Z], 22);
    n([X0, Z], [X1, Z], 22);
    n([X1, -Z], [X1, Z], 28);
    const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0125, 0.062, 3, 6), thread, st.length),
      d = new THREE.Object3D();
    st.forEach(([x, z, h], i) => {
      d.position.set(s * x, 0.108, z);
      d.rotation.set(h ? 0 : Math.PI / 2, h ? 0.12 : 0, h ? Math.PI / 2 : 0.12);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    });
    g.add(im);
    for (const z of [-1, 1]) {
      const c = new THREE.Shape();
      c.moveTo(0, 0);
      c.lineTo(-0.36, 0);
      c.quadraticCurveTo(-0.17, -0.17, 0, -0.36);
      c.closePath();
      const e = new THREE.ExtrudeGeometry(c, { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 });
      e.rotateX(Math.PI / 2);
      const o = add(e, brass, s * (CW + 0.035), 0.118, z * (CD / 2 + 0.004));
      o.scale.set(s, 1, z);
      o.material = brass;
    }
  }
  add(new THREE.CylinderGeometry(0.13, 0.13, CD, 18, 1, false), hide, 0, 0.03, 0).rotation.x = Math.PI / 2;
  // strap with a brass stud, lying open past the right edge
  const strap = new THREE.CatmullRomCurve3(
      [
        [2.55, 0.02, 0.25],
        [2.95, 0.05, 0.27],
        [3.2, -0.06, 0.34],
        [3.36, -0.3, 0.42],
      ].map((p) => new THREE.Vector3(...p)),
    ),
    sg = new THREE.PlaneGeometry(1, 1, 24, 1),
    sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const u = sp.getX(i) + 0.5,
      p = strap.getPoint(u);
    sp.setXYZ(i, p.x, p.y + 0.02, p.z + sp.getY(i) * -0.22 * (u > 0.9 ? 1 - (u - 0.9) * 7 : 1));
  }
  sg.computeVertexNormals();
  add(sg, std('#7a3a1f', { map: leather, side: THREE.DoubleSide }));
  add(new THREE.SphereGeometry(0.05, 14, 8), brass, 2.98, 0.075, 0.275).scale.y = 0.5;

  const kinds = [null, 'jodhpur', 'kerala', 'north'],
    map = [canvasTex(1000, 1240, (x) => mapPage(x, -1)), canvasTex(1000, 1240, (x) => mapPage(x, 1))];
  const L = kinds.map((k, i) => (k ? canvasTex(1000, 1240, (x) => placePage(x, PAGES[k], models[k])) : map[0])),
    R = kinds.map((k) => (k ? canvasTex(1000, 1240, (x) => washPage(x, PAGES[k])) : map[1]));
  const grain = canvasTex(
    512,
    512,
    (x) => {
      const r = seeded(3);
      x.fillStyle = '#808080';
      x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const v = 90 + r() * 90;
        x.fillStyle = `rgba(${v},${v},${v},.5)`;
        x.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
      }
    },
    false,
  );
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(3, 3.7);
  const page = (t, o = {}) => std('#ffffff', { map: t, bumpMap: grain, bumpScale: 0.5, roughness: 0.95, ...o });
  const sheet = (s, w = PW, d = PD, lift = 0) => {
    const geo = new THREE.PlaneGeometry(w, d, 36, 6);
    geo.rotateX(-Math.PI / 2);
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i) + (s * w) / 2,
        u = Math.abs(x) / PW,
        z = a.getZ(i) / PD;
      a.setX(i, x);
      a.setY(i, 0.106 + lift + hump(Math.min(1, u)) + 0.035 * u * u * u * (0.5 + z) * (0.8 + z));
    }
    geo.computeVertexNormals();
    return geo;
  };
  const edge = std('#efe3c8', { side: THREE.DoubleSide, roughness: 1 });
  edge.onBeforeCompile = (q) => {
    q.vertexShader = 'varying vec3 vL;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
    q.fragmentShader =
      'varying vec3 vL;\n' +
      q.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat ly=vL.y/(.12+.13*sin(3.14*pow(min(1.,abs(vL.x)/2.5),.55)));float e=fract(sin(floor(ly*34.)*91.7)*4375.5);diffuseColor.rgb*=.66+.4*e;diffuseColor.rgb*=mix(1.,.86,step(.86,fract(ly*34.)));',
      );
  };
  let left, right;
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.1);
    for (let i = 0; i <= 36; i++) sh.lineTo((s * PW * i) / 36, 0.1 + hump(i / 36));
    sh.lineTo(s * PW, 0.1);
    sh.closePath();
    const b = new THREE.ExtrudeGeometry(sh, { depth: PD, bevelEnabled: false });
    add(b, edge, 0, 0, -PD / 2);
    // a few loose sheets poke out unevenly, like a well used book
    [
      [0.045, 0.02, -0.018],
      [0.02, -0.045, 0.013],
      [0.06, 0.03, 0.008],
    ].forEach(([a, z, r], i) => {
      const o = add(
        sheet(s, PW + a - 0.1, PD - 0.02, -0.018 - i * 0.02),
        std(['#f3e8cf', '#eaddc0', '#f6edd8'][i], { side: THREE.DoubleSide, roughness: 1 }),
        s * 0.1,
        0,
        z,
      );
      o.rotation.y = r * s;
    });
    const top = add(sheet(s), page(s < 0 ? L[0] : R[0]));
    if (s < 0) left = top;
    else right = top;
  }
  // ribbon marker down the gutter and over the bottom edge
  const rb = new THREE.CatmullRomCurve3(
      [
        [0.1, 0.33, -PD / 2 - 0.03],
        [0.17, 0.335, -1.0],
        [0.24, 0.365, 0],
        [0.19, 0.345, 1.1],
        [0.24, 0.36, 1.53],
        [0.26, 0.12, 1.72],
        [0.27, -0.22, 1.78],
        [0.36, -0.5, 1.86],
      ].map((p) => new THREE.Vector3(...p)),
    ),
    rg = new THREE.PlaneGeometry(1, 1, 60, 1),
    rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const u = rp.getX(i) + 0.5,
      p = rb.getPoint(u);
    rp.setXYZ(i, p.x + rp.getY(i) * 0.11, p.y + 0.008, p.z + (u > 0.985 ? rp.getY(i) * 0.12 : 0));
  }
  rg.computeVertexNormals();
  const ribbon = add(rg, std('#d8423a', { side: THREE.DoubleSide, roughness: 0.45 }));

  const N = 24,
    geo = new THREE.PlaneGeometry(PW, PD - 0.04, N, 1),
    front = new THREE.Mesh(geo, page(R[0])),
    bg = geo.clone(),
    back = new THREE.Mesh(bg, page(L[1], { side: THREE.BackSide })),
    uv = geo.attributes.uv.clone();
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  bg.setAttribute('uv', uv);
  front.frustumCulled = back.frustumCulled = false;
  front.castShadow = true;
  front.receiveShadow = back.receiveShadow = true;
  g.add(front, back);
  return {
    g,
    L,
    R,
    map,
    // Show spread i, or turn from it to spread j by a fraction f.
    turn(i, j = i, f = 0) {
      const on = f > 0.001 && f < 0.999;
      front.visible = back.visible = on;
      ribbon.visible = !on;
      left.material.map = L[f >= 0.999 ? j : i];
      right.material.map = R[f > 0.001 ? j : i];
      if (!on) return;
      front.material.map = R[i];
      back.material.map = L[j];
      const th = 0.06 + M.smootherstep(f, 0, 1) * 3.02,
        ds = PW / N;
      let x = 0,
        y = 0.22;
      const pts = [[x, y]];
      for (let k = 0; k < N; k++) {
        const s = k / N,
          a = th + Math.sin(th) * (0.9 - 1.8 * s) * Math.cos(th * 0.5 + 0.2);
        x += Math.cos(a) * ds;
        y = Math.max(0.14 + hump(Math.abs(x) / PW), y + Math.sin(a) * ds);
        pts.push([x, y]);
      }
      for (const q of [geo, bg]) {
        const a = q.attributes.position;
        for (let r = 0; r < 2; r++) for (let k = 0; k <= N; k++) a.setXYZ(r * (N + 1) + k, pts[k][0], pts[k][1], ((r ? 1 : -1) * (PD - 0.04)) / 2);
        a.needsUpdate = true;
        q.computeVertexNormals();
      }
    },
  };
}

// The painted map that goes round the globe.
export const worldTex = () =>
  canvasTex(4096, 2048, (x) => {
    const p = geoPath(
        geoEquirectangular()
          .scale(4096 / (2 * Math.PI))
          .translate([2048, 1024])
          .precision(0.2),
        x,
      ),
      rnd = seeded(17);
    x.fillStyle = '#f6eddb';
    x.fillRect(0, 0, 4096, 2048);
    x.lineWidth = 2;
    x.strokeStyle = 'rgba(60,80,150,.17)';
    x.beginPath();
    p(geoGraticule10());
    x.stroke();
    for (const [w, a] of [
      [70, 0.06],
      [44, 0.08],
      [22, 0.13],
    ]) {
      x.strokeStyle = `rgba(43,150,190,${a})`;
      x.lineWidth = w;
      x.lineJoin = 'round';
      x.beginPath();
      p(LAND);
      x.stroke();
    }
    x.save();
    x.beginPath();
    p(LAND);
    x.clip();
    x.fillStyle = '#7cc79a';
    x.fillRect(0, 0, 4096, 2048);
    const cs = ['#3aa77d', '#a8d487', '#f2c46b', '#2f9a92', '#f0a06a', '#8fd0a8'];
    for (let i = 0; i < 520; i++) {
      x.globalAlpha = 0.1 + rnd() * 0.12;
      x.fillStyle = cs[i % 6];
      const cx = rnd() * 4096,
        cy = rnd() * 2048,
        r = 40 + rnd() * 190;
      x.beginPath();
      for (let k = 0; k <= 14; k++) {
        const a = (k / 14) * 6.283,
          d = r * (0.8 + rnd() * 0.35);
        x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7);
      }
      x.fill();
    }
    x.globalAlpha = 0.85;
    x.fillStyle = '#f7fbff';
    x.fillRect(0, 0, 4096, 175);
    x.fillRect(0, 1790, 4096, 260);
    x.restore();
    x.globalAlpha = 1;
    x.strokeStyle = INK;
    x.lineWidth = 4.5;
    x.beginPath();
    p(LAND);
    x.stroke();
  });

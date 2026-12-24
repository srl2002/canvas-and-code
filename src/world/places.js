// Places that draw themselves: every shape gives pencil lines first, then a wash of colour.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

export const lineMats = [];
const PENCIL = new THREE.Color('#25d3a0'),
  INK = new THREE.Color('#182048');
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function sketch(build, { width = 1.7, wobble = 0.006, seed = 5 } = {}) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const solid = [],
    glow = [],
    seg = [];
  const add = (geo, color, { p = [0, 0, 0], r = [0, 0, 0], k = [1, 1, 1], lit = false, angle = 24, lines = true, fill = true } = {}) => {
    const m = new THREE.Matrix4().compose(
      V(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      Array.isArray(k) ? V(...k) : V(k, k, k),
    );
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position') g.deleteAttribute(a);
    g.applyMatrix4(m);
    g.computeVertexNormals();
    if (fill) {
      const c = new THREE.Color(color),
        n = g.attributes.position.count,
        a = new Float32Array(n * 3);
      for (let i = 0; i < n; i += 3) {
        const v = lit ? 1 : 0.92 + rnd() * 0.16;
        for (let j = 0; j < 3; j++) a.set([c.r * v, c.g * v, c.b * v], (i + j) * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      (lit ? glow : solid).push(g);
    }
    if (lines) {
      const e = new THREE.EdgesGeometry(g, angle).attributes.position;
      const list = [];
      for (let i = 0; i < e.count; i += 2) {
        const a = V(0, 0, 0).fromBufferAttribute(e, i),
          b = V(0, 0, 0).fromBufferAttribute(e, i + 1),
          d = b.clone().sub(a),
          j = () => (rnd() - 0.5) * 2 * wobble;
        const o = Math.min(0.02, d.length() * 0.06) / Math.max(d.length(), 1e-5);
        list.push([a.x - d.x * o + j(), a.y - d.y * o + j(), a.z - d.z * o + j(), b.x + d.x * o + j(), b.y + d.y * o + j(), b.z + d.z * o + j()]);
      }
      list.sort((a, b) => a[1] - b[1]);
      for (const l of list) seg.push(l);
    }
  };
  const rod = (a, b, r, color, o = {}) => {
    const A = V(...a),
      B = V(...b),
      d = B.clone().sub(A),
      q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()),
      e = new THREE.Euler().setFromQuaternion(q),
      m = A.add(B).multiplyScalar(0.5);
    add(new THREE.CylinderGeometry(o.r2 ?? r, r, d.length(), o.n || 6), color, { p: m.toArray(), r: [e.x, e.y, e.z], ...o });
  };
  const box = (w, h, d, color, o = {}) => add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, o);
  build({ add, rod, box, rnd });

  const g = new THREE.Group(),
    u = { uFill: { value: 1 }, uTop: { value: 1 }, uPx: { value: 1 } };
  const wash = (m) => {
    m.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, u);
      q.vertexShader = 'varying vec3 vL;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
      q.fragmentShader =
        `varying vec3 vL;uniform float uFill,uTop;
      float wh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float wn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      ` +
        q.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
      {float w=wn(vL*5.)*.6+wn(vL*14.)*.4; float lim=uFill*(1.45); if(vL.y/uTop*.75+w*.6>lim) discard; diffuseColor.rgb*=.82+.34*w;}`,
        );
    };
    return m;
  };
  if (solid.length) {
    const m = new THREE.Mesh(mergeGeometries(solid), wash(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    m.geometry.computeBoundingBox();
    u.uTop.value = m.geometry.boundingBox.max.y;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    g.userData.solid = m;
  }
  if (glow.length)
    g.add(
      new THREE.Mesh(mergeGeometries(glow), wash(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }))),
    );
  const lg = new LineSegmentsGeometry();
  lg.setPositions(new Float32Array(seg.flat()));
  const lm = new LineMaterial({
    color: INK,
    linewidth: width,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  lineMats.push(lm);
  const lines = new LineSegments2(lg, lm);
  lines.frustumCulled = false;
  g.add(lines);
  g.userData.raw = { seg, solid };
  g.userData.set = (draw, fill) => {
    const n = Math.floor(seg.length * Math.min(1, Math.max(0, draw)));
    lg.instanceCount = n;
    lines.visible = n > 0;
    u.uFill.value = fill;
    if (g.userData.solid) {
      g.userData.solid.castShadow = fill > 0.6;
      g.userData.solid.visible = fill > 0.01;
    }
    lm.color.copy(PENCIL).lerp(INK, Math.min(1, fill * 1.2));
    g.visible = n > 0 || fill > 0.01;
  };
  g.userData.tip = (draw, out) => {
    const q = seg[Math.min(seg.length - 1, Math.max(0, Math.floor(seg.length * draw)))];
    return out.set(q[3], q[4], q[5]);
  };
  return g;
}

const SOFT = (r, n = 1) => new THREE.IcosahedronGeometry(r, n);
export function person({ add, rod }, x, y, z, k = 1, ry = 0) {
  const c = Math.cos(ry),
    s = Math.sin(ry),
    P = (a, b, d) => [x + (a * c + d * s) * k, y + b * k, z + (-a * s + d * c) * k],
    R = (a, b, r, col, o = {}) => rod(P(...a), P(...b), r * k, col, { ...o, r2: o.r2 && o.r2 * k });
  R([0, 0, 0], [0, 0.3, 0], 0.17, '#8a5a3b', { n: 9 });
  for (const q of [-0.1, 0.1]) {
    R([q, 0.36, 0], [q * 1.3, 0.36, -0.34], 0.085, '#26356f');
    R([q * 1.3, 0.36, -0.34], [q * 1.3, 0.06, -0.4], 0.07, '#26356f');
    add(SOFT(0.09 * k), '#4a2f25', { p: P(q * 1.3, 0.06, -0.45), k: [1, 0.7, 1.4] });
  }
  R([0, 0.28, 0], [0, 0.76, -0.02], 0.25, '#ff6a4d', { r2: 0.16, n: 9 });
  R([0.15, 0.68, -0.03], [0.3, 0.52, -0.2], 0.07, '#ff6a4d');
  R([0.3, 0.52, -0.2], [0.27, 0.66, -0.46], 0.055, '#ff6a4d');
  add(SOFT(0.05 * k), '#c98a63', { p: P(0.27, 0.67, -0.49) });
  R([0.27, 0.67, -0.5], [0.24, 0.78, -0.68], 0.013, '#ffd27a');
  R([-0.15, 0.68, -0.03], [-0.25, 0.5, -0.16], 0.07, '#ff6a4d');
  R([-0.25, 0.5, -0.16], [-0.1, 0.44, -0.34], 0.055, '#ff6a4d');
  add(SOFT(0.145 * k), '#c98a63', { p: P(0, 0.95, -0.02) });
  add(SOFT(0.16 * k), '#2a1a1c', { p: P(0, 0.92, 0.035) });
  R([0, 0.92, 0.09], [0, 0.6, 0.17], 0.13, '#2a1a1c', { r2: 0.12, n: 7 });
  add(new THREE.TorusGeometry(0.14 * k, 0.05 * k, 5, 10), '#18a999', { p: P(0, 0.77, -0.01), r: [Math.PI / 2, 0, 0] });
  add(new THREE.SphereGeometry(0.175 * k, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#ffb72b', { p: P(0, 0.98, 0) });
  add(SOFT(0.055 * k), '#fff3d8', { p: P(0, 1.18, 0) });
}
export function easel({ rod, box, add }, x, y, z, k = 1) {
  const P = (a, b, d) => [x + a * k, y + b * k, z + d * k],
    w = '#a56b3f';
  rod(P(-0.4, 0, 0.08), P(-0.06, 1.5, -0.08), 0.022 * k, w);
  rod(P(0.4, 0, 0.08), P(0.06, 1.5, -0.08), 0.022 * k, w);
  rod(P(0, 0, -0.5), P(0, 1.45, -0.1), 0.022 * k, w);
  rod(P(-0.5, 0.52, 0.06), P(0.5, 0.52, 0.06), 0.028 * k, w);
  add(new THREE.BoxGeometry(1.02 * k, 0.76 * k, 0.045 * k), '#f6efe0', { p: P(0, 0.94, 0.03) });
}
export function tent({ add }, x, y, z, k = 1, ry = 0) {
  const tri = new THREE.Shape();
  tri.moveTo(-0.62, 0);
  tri.lineTo(0, 0.82);
  tri.lineTo(0.62, 0);
  tri.closePath();
  add(new THREE.ExtrudeGeometry(tri, { depth: 1.3, bevelEnabled: false }).translate(0, 0, -1.3), '#ff8a3d', { p: [x, y, z], r: [0, ry, 0], k });
  const door = new THREE.Shape();
  door.moveTo(-0.34, 0);
  door.lineTo(0, 0.62);
  door.lineTo(0.34, 0);
  door.closePath();
  add(new THREE.ShapeGeometry(door).translate(0, 0.01, 0.012), '#ffe3a0', { p: [x, y, z], r: [0, ry, 0], k, lit: true });
}
export function pine({ add, rod }, x, y, z, h = 1) {
  rod([x, y, z], [x, y + h * 0.25, z], h * 0.05, '#5b3b2c');
  [
    [0.32, 0.42, 0.18],
    [0.25, 0.38, 0.42],
    [0.17, 0.34, 0.66],
  ].forEach(([r, q, b], i) => {
    add(new THREE.ConeGeometry(r * h, q * h, 8, 1), ['#1f6a5c', '#27806b', '#3f9c82'][i], { p: [x, y + (b + q / 2) * h, z], r: [0, i, 0] });
    add(new THREE.ConeGeometry(r * h * 0.55, q * h * 0.5, 8, 1), '#eaf6ff', { p: [x, y + (b + q * 0.76) * h, z], r: [0, i, 0], lines: false });
  });
}
const lantern = ({ add, rod }, x, y, z, k = 1) => {
  rod([x, y, z], [x, y + 0.05 * k, z], 0.09 * k, '#3a3f63', { n: 8 });
  rod([x, y + 0.05 * k, z], [x, y + 0.24 * k, z], 0.07 * k, '#ffd98a', { n: 8, lit: true });
  rod([x, y + 0.24 * k, z], [x, y + 0.29 * k, z], 0.09 * k, '#3a3f63', { n: 8, r2: 0.03 * k });
};

export const north = () =>
  sketch((b) => {
    const { add } = b;
    add(new THREE.CylinderGeometry(0.98, 1.12, 0.12, 11), '#e6f0fb', { p: [0, 0.02, 0], k: [1, 1, 1.2] });
    for (const [x, z, r] of [
      [-0.6, -0.8, 0.42],
      [0.4, -0.95, 0.5],
      [0.8, 0.2, 0.24],
    ])
      add(new THREE.SphereGeometry(r, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f9ff', { p: [x, 0.05, z], k: [1, 0.42, 1] });
    pine(b, -0.72, 0.12, -0.72, 1.25);
    pine(b, -0.25, 0.12, -1, 1.6);
    pine(b, 0.5, 0.16, -1, 1.35);
    pine(b, 0.86, 0.1, -0.62, 0.95);
    tent(b, 0.5, 0.08, 0.12, 0.72, -0.5);
    person(b, -0.52, 0.08, 0.62, 0.72, -0.25);
    easel(b, -0.42, 0.08, 0.0, 0.74);
    lantern(b, 0.05, 0.08, 0.75, 0.8);
  });

export const jodhpur = () =>
  sketch((b) => {
    const { add, box, rnd } = b;
    add(new THREE.CylinderGeometry(1.05, 1.12, 0.08, 12), '#dcb07c', { p: [0, 0.02, 0], k: [1, 1, 1.2] });
    const hill = new THREE.CylinderGeometry(0.62, 1.02, 0.72, 11, 3),
      a = hill.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const q = Math.sin(a.getX(i) * 9 + a.getY(i) * 7) * 0.06;
      a.setX(i, a.getX(i) * (1 + q));
      a.setZ(i, a.getZ(i) * (1 - q));
    }
    add(hill, '#b8744a', { p: [0, 0.4, -0.62], k: [1, 1, 0.6] });
    const S = '#e0a56c',
      S2 = '#cf8f59';
    box(1.02, 0.3, 0.42, S, { p: [0, 0.74, -0.64] });
    box(0.46, 0.24, 0.3, S2, { p: [-0.12, 1.02, -0.66] });
    box(0.24, 0.16, 0.24, S, { p: [-0.18, 1.25, -0.66] });
    for (const x of [-0.52, -0.18, 0.2, 0.52]) {
      b.rod([x, 0.7, -0.42], [x, 1.1, -0.42], 0.1, S2, { n: 9, r2: 0.085 });
      for (let i = 0; i < 6; i++)
        box(0.028, 0.05, 0.028, S, { p: [x + Math.cos(i * 1.047) * 0.075, 1.1, -0.42 + Math.sin(i * 1.047) * 0.075], lines: false });
    }
    for (let i = 0; i < 11; i++) box(0.05, 0.05, 0.04, S2, { p: [-0.45 + i * 0.09, 1.04, -0.44] });
    for (const [x, y, z, k] of [
      [-0.18, 1.41, -0.66, 1],
      [0.3, 1.04, -0.62, 0.85],
      [0.05, 1.26, -0.6, 0.7],
    ]) {
      b.rod([x, y, z], [x, y + 0.09 * k, z], 0.075 * k, S2, { n: 8 });
      add(new THREE.SphereGeometry(0.09 * k, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#f0c48e', { p: [x, y + 0.09 * k, z] });
      b.rod([x, y + 0.17 * k, z], [x, y + 0.25 * k, z], 0.008, S);
    }
    for (let i = 0; i < 9; i++) box(0.045, 0.07, 0.01, '#7d4a30', { p: [-0.42 + i * 0.105, 0.86, -0.428], lines: false });
    const blues = ['#3c6fe0', '#5a92f2', '#86b8ff', '#2d57c4', '#4a80ea', '#efe6d3'];
    for (let r = 0; r < 6; r++)
      for (let q = 0; q < 8; q++) {
        const x = -0.92 + q * 0.262 + (r % 2) * 0.07 + (rnd() - 0.5) * 0.05,
          z = -0.16 + r * 0.235 + (rnd() - 0.5) * 0.04;
        if ((x / 1) ** 2 + (z / 1.2) ** 2 > 0.92) continue;
        const w = 0.17 + rnd() * 0.07,
          d = 0.16 + rnd() * 0.05,
          h = (0.42 - r * 0.045) * (0.65 + rnd() * 0.7),
          c = blues[Math.floor(rnd() * blues.length * 0.999)];
        box(w, h, d, c, { p: [x, 0.05, z] });
        if (rnd() > 0.45) box(w * 0.5, 0.07 + rnd() * 0.05, d * 0.55, blues[(r + q) % 5], { p: [x - w * 0.18, 0.05 + h, z] });
        else box(w * 1.06, 0.022, d * 1.06, '#f4ecdc', { p: [x, 0.05 + h, z], lines: false });
        box(0.04, 0.065, 0.01, rnd() > 0.5 ? '#ffd98a' : '#1d3273', { p: [x - 0.035, 0.05 + h * 0.5, z + d / 2 + 0.003], lit: true, lines: false });
        if (rnd() > 0.4) box(0.035, 0.05, 0.01, '#1d3273', { p: [x + 0.045, 0.05 + h * 0.55, z + d / 2 + 0.003], lit: true, lines: false });
      }
  });

function palm({ add, rod, rnd }, x, y, z, h, lean) {
  let p = [x, y, z];
  for (let i = 1; i <= 6; i++) {
    const f = i / 6,
      q = [x + lean * f * f, y + h * f, z + lean * 0.2 * f];
    rod(p, q, 0.04 * (1.15 - f * 0.5), i % 2 ? '#9a7350' : '#85603f', { n: 6, r2: 0.04 * (1.05 - f * 0.5) });
    p = q;
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + rnd() * 0.4,
      L = 0.42 + rnd() * 0.12,
      v = [];
    const at = (f, w) => {
      const o = L * f,
        dy = 0.16 * Math.sin(f * 2.2) - 0.34 * f * f,
        r = w * Math.sin(Math.PI * Math.min(1, f * 0.92 + 0.08));
      return [
        [-r, dy - Math.abs(w) * 0.5, o],
        [0, dy, o],
        [r, dy - Math.abs(w) * 0.5, o],
      ];
    };
    for (let j = 0; j < 5; j++) {
      const A = at(j / 5, 0.075),
        B = at((j + 1) / 5, 0.075);
      for (const k of [0, 1]) v.push(...A[k], ...B[k], ...A[k + 1], ...A[k + 1], ...B[k], ...B[k + 1]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
    add(g, ['#2f9e5f', '#4bb86a', '#227f55'][i % 3], { p, r: [0, a, 0], angle: 30 });
  }
  for (let i = 0; i < 3; i++)
    add(new THREE.IcosahedronGeometry(0.035, 0), '#b98a3c', { p: [p[0] + Math.cos(i * 2) * 0.045, p[1] - 0.05, p[2] + Math.sin(i * 2) * 0.045] });
}
export const kerala = () =>
  sketch(
    (b) => {
      const { add, box, rod } = b;
      add(new THREE.CylinderGeometry(1.05, 1.05, 0.07, 14), '#2ba6a0', { p: [0, 0.02, 0], k: [1, 1, 1.2] });
      add(new THREE.CylinderGeometry(0.5, 0.62, 0.13, 10), '#5bb35c', { p: [-0.12, 0.08, -0.82], k: [1.45, 1, 0.5] });
      add(new THREE.CylinderGeometry(0.2, 0.28, 0.1, 8), '#79c267', { p: [0.72, 0.07, 0.72], k: [1, 1, 1.1] });
      palm(b, -0.62, 0.12, -0.82, 1.25, -0.22);
      palm(b, -0.26, 0.12, -0.95, 1.6, 0.16);
      palm(b, 0.16, 0.12, -0.84, 1.15, 0.3);
      palm(b, 0.44, 0.12, -0.9, 1.42, 0.34);
      palm(b, 0.76, 0.1, 0.74, 0.85, -0.16);
      box(0.3, 0.2, 0.2, '#f3e3c4', { p: [-0.05, 0.13, -0.68] });
      add(new THREE.ConeGeometry(0.26, 0.16, 4), '#c4553a', { p: [-0.05, 0.41, -0.68], r: [0, Math.PI / 4, 0], k: [1.1, 1, 0.8] });
      const W = '#6d3f2b',
        T = '#dcae62'; // the houseboat
      const hull = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        a = hull.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i);
        a.setY(i, Math.max(a.getY(i), -0.62) + 0.62 + Math.pow(Math.abs(x), 4) * 0.9);
      }
      const at = [-0.08, 0.05, 0.18],
        ry = 0.22;
      add(hull, W, { p: at, r: [0, ry, 0], k: [0.86, 0.2, 0.25] });
      const L = (geo, c, o = {}) => add(geo.translate(0, 0, 0).rotateY(ry), c, { p: at, ...o });
      L(new THREE.BoxGeometry(1.1, 0.03, 0.36).translate(0, 0.16, 0), '#a8744a');
      L(new THREE.BoxGeometry(0.78, 0.15, 0.3).translate(0.08, 0.24, 0), '#e9cf98');
      for (let i = 0; i < 4; i++)
        L(new THREE.BoxGeometry(0.09, 0.08, 0.01).translate(-0.2 + i * 0.18, 0.25, 0.156), '#ffd98a', { lit: true, lines: false });
      for (let i = 0; i < 7; i++)
        L(
          new THREE.CylinderGeometry(0.235 - (i % 2) * 0.012, 0.235 - (i % 2) * 0.012, 0.135, 12, 1, true, 0, Math.PI)
            .rotateZ(Math.PI / 2)
            .rotateX(0)
            .translate(-0.33 + i * 0.135, 0.29, 0),
          i % 2 ? '#c9974d' : T,
          { angle: 28 },
        );
      L(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).translate(-0.58, 0.25, 0), T, { angle: 28 });
      for (const q of [-0.14, 0.14]) for (const x of [-0.68, -0.48]) L(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 5).translate(x, 0.2, q), W);
      for (const [x, z, r] of [
        [0.45, 0.62, 0.2],
        [-0.6, 0.72, 0.16],
        [0.05, 0.86, 0.13],
        [0.72, 0.12, 0.12],
      ])
        add(new THREE.TorusGeometry(r, 0.006, 3, 12, 2.4), '#d9fff4', { p: [x, 0.062, z], r: [Math.PI / 2, 0, 0.4], lines: false });
    },
    { seed: 9 },
  );

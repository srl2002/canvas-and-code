// The book that opens all the way round: every page swings about the spine until the pages make a paper globe, lit from inside.
import * as THREE from 'three';
import { PW, PD, PLACES, HAND, canvasTex, leatherTex } from './book.js';
import { north, jodhpur, kerala } from './places.js';
const M = THREE.MathUtils,
  N = 84,
  LYING = -Math.PI / 2 + 0.3;
export const R = 1.75;
export const ll = (lon, lat, r) => {
  const a = M.degToRad(lon + 180),
    b = M.degToRad(lat);
  return new THREE.Vector3(-Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r);
};
export const lonlat = (p) => {
  const lat = M.radToDeg(Math.asin(p.y));
  let lon = M.radToDeg(Math.atan2(p.z, -p.x)) - 180;
  if (lon < -180) lon += 360;
  return [lon, lat];
};

function makeTags(ball) {
  return [
    ['north', 'Northern lights', 0.5, -0.35],
    ['jodhpur', 'Jodhpur', 1.22, 0.5],
    ['kerala', 'Kerala', -0.24, 0.5],
  ].map(([id, name, cx, cy]) => {
    const map = canvasTex(620, 150, (x) => {
      x.font = `112px ${HAND}`;
      const w = x.measureText(name).width + 70,
        l = (620 - w) * (cx > 1 ? 1 : cx < 0 ? 0 : 0.5);
      x.fillStyle = '#f8f0df';
      x.beginPath();
      x.roundRect(l, 12, w, 126, 14);
      x.fill();
      x.fillStyle = '#1b2350';
      x.textBaseline = 'middle';
      x.fillText(name, l + 35, 80);
    });
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity: 0, depthTest: false, toneMapped: false }));
    o.scale.set(1.28, 0.31, 1);
    o.center.set(cx, cy);
    o.position.copy(ll(...PLACES[id], R * (id === 'north' ? 1.2 : 1.04)));
    o.renderOrder = 5;
    o.userData = { n: ll(...PLACES[id], 1), id };
    ball.add(o);
    return o;
  });
}

export function paperGlobe(world, art, sunDir) {
  const g = new THREE.Group(),
    ball = new THREE.Group(),
    fan = new THREE.Group();
  g.add(ball);
  ball.add(fan);
  fan.rotation.y = Math.PI / 2;
  const geo = new THREE.InstancedBufferGeometry(),
    base = new THREE.PlaneGeometry(1, 1, 22, 84);
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  geo.instanceCount = N + 2;
  geo.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array([...Array(N + 2)].map((_, i) => i - 1)), 1));
  const u = {
    uF: { value: 0 },
    uT: { value: 0 },
    tMap: { value: world },
    tL: { value: art[0] },
    tR: { value: art[1] },
    tH: { value: leatherTex() },
    uSun: { value: sunDir },
    uGlow: { value: 1 },
    uCam: { value: new THREE.Vector3() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.DoubleSide,
    vertexShader: `
    attribute float aK; uniform float uF; varying vec2 vU; varying float vA,vK,vO; varying vec3 vW,vL;
    const float PI=3.14159265,N=${N}.;
    void main(){ float u=uv.x, v=uv.y*2.-1., cover=(aK<0.||aK>N-.5)?1.:0., left=step(aK,N*.5-.5), k=clamp(aK,0.,N-1.);
      float rank=left>.5?(k+1.)/(N*.5):(N-k)/(N*.5); if(cover>.5) rank=0.;
      float f=smoothstep(0.,1.,clamp(uF*1.25-(1.-rank)*.25*(1.-cover),0.,1.)), s=smoothstep(.3,1.,uF);
      float flatA=left>.5?PI:0., full=cover>.5?(aK<0.?1.5*PI-.006:-.5*PI+.006):1.5*PI-(k+.5)/N*2.*PI;
      float zig=cover>.5?0.:(mod(k,2.)*2.-1.)*(PI/N)*cos(v*14.*PI)*smoothstep(.55,1.,uF);
      float a=mix(flatA,full,f)+zig; vO=zig;
      float lat=v*PI*.5, grow=1.+cover*.055; vec2 rect=vec2(u*${PW.toFixed(2)},v*${(PD / 2).toFixed(3)})*mix(1.,grow+.02,cover), semi=vec2(u*cos(lat),sin(lat))*${R.toFixed(2)}*grow, q=mix(rect,semi,s);
      float hump=.1+.16*sin(PI*pow(u,.55)); vec3 p=vec3(cos(a)*q.x,q.y,sin(a)*q.x); p.z+=(1.-f)*(cover>.5?.04:.106+hump*rank);
      vU=vec2(u,uv.y); vK=aK; vA=(k+.5)/N; vL=p; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
    varying vec2 vU; varying float vA,vK,vO; varying vec3 vW,vL; uniform vec3 uCam; uniform float uF,uT,uGlow; uniform sampler2D tMap,tL,tR,tH; uniform vec3 uSun; const float N=${N}.;
    void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(n,cameraPosition-vW)<0.) n=-n; bool cover=vK<-.5||vK>N-.5;
      float u=vU.x, sun=max(dot(n,uSun),0.)*.52+abs(dot(n,uSun))*.10; vec3 hemi=mix(vec3(.10,.13,.26),vec3(.44,.52,.52),n.y*.5+.5);
      if(cover){ vec3 h=texture2D(tH,vU*vec2(.9,1.2)).rgb; float st=step(.93,u)*step(u,.945)*step(.35,fract(vU.y*46.)); gl_FragColor=vec4(mix(h,vec3(.86,.63,.32),st)*(hemi+sun*1.6),1.); }
      else { vec3 paper=vec3(.86,.74,.56);
        // the map is painted across the page edges, so it reads from wherever you stand
        vec3 rd=normalize(vL-uCam); float b=dot(uCam,rd), h=b*b-dot(uCam,uCam)+${(R * R).toFixed(4)}; vec3 q=normalize(uCam+rd*(-b-sqrt(max(h,0.))));
        vec2 mu=vec2(fract(-atan(q.z,q.x)/6.2831853-.25),asin(clamp(q.y,-1.,1.))/3.14159265+.5); vec3 map=textureLod(tMap,mu,1.).rgb*vec3(.94,.92,.88);
        vec3 c=mix(paper,map,(.30+.70*smoothstep(.45,.90,u))*smoothstep(.45,.9,uF)); float face=0.;
        if(abs(vK-(N*.5-1.))<.5){ c=mix(texture2D(tL,vec2(1.-u,vU.y)).rgb,c,smoothstep(.5,.92,uF)); } else if(abs(vK-N*.5)<.5){ c=mix(texture2D(tR,vec2(u,vU.y)).rgb,c,smoothstep(.5,.92,uF)); }
        float open=smoothstep(.35,1.,uF), ao=mix(1.,mix(.10,1.,pow(u,3.2)),open); 
        vec3 light=(hemi+sun*vec3(1.75,1.55,1.3))*mix(1.45,1.,open)*ao; vec3 warm=vec3(1.,.55,.20)*open*uGlow*(exp(-u*2.2)*2.0+.30*smoothstep(1.,.45,u))*(.93+.07*sin(uT*1.7+vA*9.));
        gl_FragColor=vec4(c*light+warm*(c*.75+.12),1.); }
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const pages = new THREE.Mesh(geo, mat);
  pages.frustumCulled = false;
  fan.add(pages);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  sphere.castShadow = true;
  ball.add(sphere);
  const lamp = new THREE.PointLight('#ffb060', 0, 9, 1.4);
  g.add(lamp);

  const stand = (o, lon, lat, k) => {
    const n = ll(lon, lat, 1);
    o.position.copy(n).multiplyScalar(R - 0.012);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const south = new THREE.Vector3(0, -1, 0).projectOnPlane(n).normalize(),
      z = new THREE.Vector3(0, 0, 1).applyQuaternion(o.quaternion);
    o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(n, Math.atan2(new THREE.Vector3().crossVectors(z, south).dot(n), z.dot(south))));
    o.scale.setScalar(k);
    ball.add(o);
    return o;
  };
  const marks = [stand(north(), ...PLACES.north, 0.27), stand(jodhpur(), ...PLACES.jodhpur, 0.19), stand(kerala(), ...PLACES.kerala, 0.19)],
    K = [0.27, 0.19, 0.19];
  marks.forEach((m) =>
    m.traverse((o) => {
      if (o.material?.isLineMaterial) o.material.linewidth = 0.65;
    }),
  );
  const tags = makeTags(ball);
  let hot = null;
  const pg = new THREE.BufferGeometry();
  pg.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array([
        0, 0, 0.2, -0.13, 0.03, -0.12, -0.02, 0.02, -0.1, 0, 0, 0.2, 0.02, 0.02, -0.1, 0.13, 0.03, -0.12, 0, 0, 0.2, -0.02, 0.02, -0.1, 0, -0.06,
        -0.1, 0, 0, 0.2, 0, -0.06, -0.1, 0.02, 0.02, -0.1,
      ]),
      3,
    ),
  );
  pg.computeVertexNormals();
  const plane = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide, flatShading: true, emissive: '#5a6a86' }));
  plane.scale.setScalar(1.15);
  ball.add(plane);
  const D = 64,
    dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff5a3c' }), D);
  dots.frustumCulled = false;
  ball.add(dots);
  const flag = makeFlag();
  flag.visible = false;
  ball.add(flag);
  let from = ll(...PLACES.jodhpur, 1),
    to = ll(...PLACES.north, 1),
    k = 0.6,
    mine = false,
    yaw,
    pitch,
    ty = null,
    tp = 0,
    vy = 0,
    idle = 0,
    li = 0;
  const tmp = new THREE.Object3D(),
    A = new THREE.Vector3(),
    B = new THREE.Vector3(),
    list = [PLACES.north, PLACES.kerala, PLACES.jodhpur];
  const face = (v) => [-Math.atan2(v.x, v.z), M.clamp(Math.asin(v.y) * 0.9 - 0.42, -1.1, 1.1)];
  [yaw, pitch] = face(ll(62, 34, 1));
  const arc = (f, out) => {
    const w = Math.max(0.001, from.angleTo(to)),
      s = Math.sin(w);
    out
      .copy(from)
      .multiplyScalar(Math.sin((1 - f) * w) / s)
      .addScaledVector(to, Math.sin(f * w) / s);
    return out.normalize().multiplyScalar(R * (1 + 0.03 + Math.sin(f * Math.PI) * (0.12 + 0.13 * w)));
  };
  const near = (a, b) => {
    while (a - b > Math.PI) a -= 2 * Math.PI;
    while (a - b < -Math.PI) a += 2 * Math.PI;
    return a;
  };
  return {
    g,
    sphere,
    ball,
    marks,
    tags,
    u,
    lamp,
    go(lon, lat, own) {
      from = arc(k, A).clone().normalize();
      to = ll(lon, lat, 1);
      if (from.angleTo(to) < 0.02) from = ll(lon + 25, lat * 0.8, 1);
      k = 0;
      mine = own;
      flag.visible = false;
      if (own) {
        stand(flag, lon, lat, 1);
        flag.scale.setScalar(0.001);
      }
      const [a, b] = face(to);
      ty = near(a, yaw);
      tp = b;
      idle = 0;
    },
    drag(dx, dy) {
      yaw += dx * 0.0055;
      pitch = M.clamp(pitch + dy * 0.0045, -1.2, 1.2);
      vy = dx * 0.33;
      ty = null;
      idle = 0;
    },
    // the place whose name is showing, or null
    name(id) {
      hot = id;
    },
    idOf(solid) {
      return ['north', 'jodhpur', 'kerala'][marks.findIndex((m) => m.userData.solid === solid)];
    },
    near(p) {
      const n = p.clone().normalize();
      return tags
        .map((o) => [o.userData.id, o.userData.n.angleTo(n)])
        .filter((q) => q[1] < 0.15)
        .sort((a, b) => a[1] - b[1])[0]?.[0];
    },
    // F runs from 0, a book lying open, to 1, a finished globe.
    update(dt, t, still, F, cam) {
      const roam = F > 0.98;
      idle += dt;
      k = still ? 1 : Math.min(1, k + dt / 2.6);
      if (roam && k >= 1 && idle > 5 && !mine && !still) {
        from = to.clone();
        to = ll(...list[li++ % 3], 1);
        k = 0;
        idle = 0;
      }
      if (ty !== null) {
        const q = still ? 1 : 1 - Math.exp(-dt * 2.6);
        yaw += (ty - yaw) * q;
        pitch += (tp - pitch) * q;
      } else if (!still) {
        yaw += vy * dt;
        vy *= Math.exp(-dt * 2.5);
      }
      const e = M.smootherstep(F, 0, 1),
        turn = M.smootherstep(F, 0, 0.8),
        y0 = near(-Math.PI / 2, yaw);
      ball.rotation.set(M.lerp(LYING, pitch, turn), M.lerp(y0, yaw, e) + (1 - e) * e * 1.2, 0);
      ball.updateMatrixWorld(true);
      u.uF.value = F;
      fan.updateMatrixWorld(true);
      fan.worldToLocal(u.uCam.value.copy(cam.position));
      u.uT.value = t;
      lamp.intensity = 3.2 * M.smoothstep(F, 0.4, 1);
      sphere.scale.setScalar(M.lerp(0.6, 1, F));
      const on = M.smoothstep(F, 0.86, 1);
      marks.forEach((m, i) => {
        m.visible = on > 0.02;
        m.scale.setScalar(K[i] * Math.max(0.001, on));
        m.userData.set(on > 0.02 ? 1 : 0, on);
      });
      const p = M.smootherstep(k, 0, 1);
      arc(Math.min(p, 0.985), A);
      arc(Math.min(1, Math.min(p, 0.985) + 0.012), B);
      plane.position.copy(A);
      plane.up.copy(A).normalize();
      plane.lookAt(ball.localToWorld(B.clone()));
      plane.visible = dots.visible = F > 0.97;
      const n = Math.floor(p * D);
      for (let i = 0; i < n; i++) {
        tmp.position.copy(arc(i / D, B));
        tmp.updateMatrix();
        dots.setMatrixAt(i, tmp.matrix);
      }
      dots.count = n;
      dots.instanceMatrix.needsUpdate = true;
      // a name shows only while the pointer is on its place
      for (const o of tags) {
        const want = o.userData.id === hot && F > 0.95 ? 1 : 0;
        o.material.opacity = still
          ? want
          : M.clamp(o.material.opacity + Math.sign(want - o.material.opacity) * Math.min(dt * 7, Math.abs(want - o.material.opacity)), 0, 1);
        o.visible = o.material.opacity > 0.01;
      }
      if (mine) {
        flag.visible = k > 0.8 && F > 0.97;
        flag.scale.setScalar(Math.max(0.001, M.smootherstep(k, 0.8, 1) * 1.2));
      }
    },
  };
}
function makeFlag() {
  const f = new THREE.Group(),
    pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), new THREE.MeshLambertMaterial({ color: '#1b2350' }));
  pole.position.y = 0.15;
  const s = new THREE.Shape();
  s.moveTo(0, 0.3);
  s.lineTo(0.17, 0.245);
  s.lineTo(0, 0.19);
  f.add(pole, new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#ff5a3c', side: THREE.DoubleSide })));
  return f;
}

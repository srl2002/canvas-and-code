// The northern lights, worked out the way they really form: thin sheets of glowing air standing 100 km up,
// looked at from below. The result is stored by direction, so the sky and its reflection in the lake share it.
import * as THREE from 'three';

const AZ = 1.25,
  EL = 0.92; // half-width and height of the stored sky, in radians
const HASH = 'float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}';
const NOISE = `uniform sampler2D tN;float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(i+f+.5)/256.).r;}`;

export function createSky(renderer) {
  const small = innerWidth < 860 || globalThis.__lowSky,
    TW = small ? 768 : 1408,
    TH = small ? 320 : 560,
    STRIPS = 6;
  const nd = new Uint8Array(256 * 256 * 4);
  let sd = 77;
  for (let i = 0; i < nd.length; i++) {
    sd = (sd * 16807) % 2147483647;
    nd[i] = (sd >> 8) & 255;
  }
  const tN = new THREE.DataTexture(nd, 256, 256);
  tN.wrapS = tN.wrapT = THREE.RepeatWrapping;
  tN.magFilter = tN.minFilter = THREE.LinearFilter;
  tN.needsUpdate = true;
  const rts = [0, 1, 2].map(() => {
    const r = new THREE.WebGLRenderTarget(TW, TH, { type: THREE.HalfFloatType, depthBuffer: false });
    r.texture.wrapS = THREE.MirroredRepeatWrapping;
    return r;
  });
  const u = { uT: { value: 0 }, tN: { value: tN } };
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        HASH +
        NOISE +
        `
    #define STEPS ${small ? 44 : 72}
    varying vec2 vU; uniform float uT;
    // one sheet: how far away it is (d), where along it we are (a)
    vec3 sheet(float d,float dp,float a,float y,float id){
      float sig=.035+.03*N(vec2(a*1.3,id)), g=d-dp, body=abs(g)<.004?exp(-d*d/(2.*sig*sig)):abs(tanh(clamp(1.2*d/sig,-6.,6.))-tanh(clamp(1.2*dp/sig,-6.,6.)))/abs(g)*sig*1.04; // light gathered between this step and the last
      float veil=exp(-abs(d)*2.6)*.035;
      float big=N(vec2(a*.42+uT*.016,id+uT*.011)), mid=N(vec2(a*1.9-uT*.05,id+4.)); 
      float surge=(.16+.95*smoothstep(.25,.8,big))*(.4+.8*mid);
      float r1=N(vec2(a*7.+uT*.10,id+9.)), r2=N(vec2(a*19.-uT*.16,id+13.)), r3=N(vec2(a*47.+uT*.2,id+21.));
      float ray=.30+.42*r1+.38*r1*r2+.22*r2*r3;
      float len=mix(.10,.50,N(vec2(a*1.1+uT*.03,id+31.)))*(.65+.7*r1);
      float hem=smoothstep(0.,.045,y), fall=exp(-y/len), tall=exp(-y/(len*2.6))*.34;
      vec3 green=vec3(.24,1.,.40), teal=vec3(.13,.62,.50), red=vec3(.62,.16,.58), pink=vec3(1.,.36,.55);
      vec3 c=mix(green,teal,smoothstep(.12,.55,y))*fall + mix(teal,red,smoothstep(.18,.75,y))*tall;
      c+=pink*exp(-pow((y-.012)/.02,2.))*.45*smoothstep(.55,.95,surge);
      return c*hem*surge*(body*ray+veil*(.6+.4*r1));
    }
    void main(){
      float az=(vU.x-.5)*${(AZ * 2).toFixed(2)}, el=vU.y*${EL.toFixed(2)}+.004;
      vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)), c=vec3(0); float j=h2(gl_FragCoord.xy);
      float prev=0.; vec3 dp=vec3(0); bool first=true;
      for(int i=0;i<STEPS;i++){
        float s=(float(i)+j)/float(STEPS); s=s*(.45+.55*s); float y=s*1.35, dy=max(y-prev,.004); prev=y;
        vec2 p=d.xz/max(d.y,.05)*(1.+y); float far=length(p); if(far>14.) continue;
        vec2 q=p+(vec2(N(p*.36+vec2(uT*.012,3.)),N(p*.36+vec2(40.,-uT*.010)))-.5)*1.9; q+=(vec2(N(q*1.15+vec2(9.,uT*.03)),N(q*1.15+vec2(uT*.026,60.)))-.5)*1.05;
        vec3 e=vec3(0),D;
        float z0=2.55+.5*sin(q.x*.75+.5)-.16*q.x; 
        float z1=1.55+.78*q.x+.35*sin(q.x*1.1); 
        float z2=6.3+.34*q.x+.7*sin(q.x*.5+2.); D=vec3((q.y-z0)*.9,(q.y-z1)*.72,(q.y-z2)*.8); if(first){dp=D;first=false;}
        e=sheet(D.x,dp.x,q.x*1.05,y,2.)*1.25+sheet(D.y,dp.y,(q.x+q.y)*.74,y,55.)+sheet(D.z,dp.z,q.x*.9,y,101.)*.9; dp=D;
        c+=e*dy*min(1./max(d.y,.08),7.)*smoothstep(14.,7.,far);
      }
      c*=smoothstep(.0,.13,el)*8.5; float l=dot(c,vec3(.3,.6,.1)); c+=l*l*vec3(.16,.10,.13);
      gl_FragColor=vec4(1.-exp(-c),1.);
    }`,
    }),
  );
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    pass = new THREE.Scene();
  pass.add(quad);
  quad.frustumCulled = false;

  const du = { tA: { value: rts[0].texture }, tB: { value: rts[1].texture }, uMix: { value: 1 }, uT: { value: 0 }, tN: u.tN, uGain: { value: 1 } };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(180, 48, 32),
    new THREE.ShaderMaterial({
      uniforms: du,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vD=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:
        HASH +
        NOISE +
        `
    varying vec3 vD; uniform sampler2D tA,tB; uniform float uT,uGain,uMix;
    vec3 au(float az,float el){vec2 q=vec2(az/${(AZ * 2).toFixed(2)}+.5,clamp(el/${EL.toFixed(2)},0.,1.));return mix(texture2D(tA,q).rgb,texture2D(tB,q).rgb,uMix);}
    void main(){
      vec3 d=normalize(vD); float az=atan(d.x,-d.z), el=asin(clamp(d.y,-1.,1.)); vec3 c=vec3(0); float shade=1.;
      if(el<0.){ // still water: small ripples smear the light downward
        vec2 g=cameraPosition.xz+d.xz*(cameraPosition.y/max(-d.y,.004)); float dist=length(g-cameraPosition.xz), near=smoothstep(70.,5.,dist);
        float w=N(g*vec2(.45,2.2)+vec2(uT*.12,uT*.28))-.5, w2=N(g*vec2(1.7,7.5)-vec2(uT*.2,uT*.5))-.5;
        el=-el; el+=(w*.07+w2*.045)*(.3+near); az+=w2*.02*near; float spread=.010+.016*near;
        for(int i=0;i<7;i++) c+=au(az+w*.012*float(i-3),abs(el+float(i-3)*spread))/7.;
        c=max(mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.45),0.)*vec3(.58,.72,.70); shade=.62+.25*(w+w2)*near;
      } else c=au(az,el);
      float e=clamp(el/1.2,0.,1.);
      vec3 sky=mix(vec3(.050,.095,.125),vec3(.020,.038,.078),smoothstep(0.,.26,e)); sky=mix(sky,vec3(.010,.014,.036),smoothstep(.2,.95,e));
      sky+=vec3(.02,.075,.045)*exp(-e*9.);
      c=sky*shade+c*uGain*(1.-sky); c+=(h2(gl_FragCoord.xy+fract(uT))-.5)/110.;
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;

  const n = 2600,
    pos = new Float32Array(n * 3),
    size = new Float32Array(n),
    tint = new Float32Array(n);
  sd = 11;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const a = (rnd() - 0.5) * 4.4,
      y = 0.03 + 0.97 * Math.pow(rnd(), 0.9),
      q = Math.sqrt(1 - y * y);
    pos.set([Math.sin(a) * q * 170, y * 170 * (i % 5 ? 1 : -1), -Math.cos(a) * q * 170], i * 3);
    size[i] = 0.35 + Math.pow(rnd(), 9) * 2.4;
    tint[i] = rnd();
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('s', new THREE.BufferAttribute(size, 1));
  sg.setAttribute('k', new THREE.BufferAttribute(tint, 1));
  const stars = new THREE.Points(
    sg,
    new THREE.ShaderMaterial({
      uniforms: { uP: { value: 1 }, uT: du.uT },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'attribute float s,k;uniform float uP,uT;varying float vS,vK;void main(){vK=k;vS=clamp(.16+s*.42,.1,1.)*(position.y<0.?.22:1.)*(.82+.18*sin(uT*(1.+k*2.)+k*60.))*smoothstep(4.,40.,abs(position.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(s+1.25)*uP;}',
      fragmentShader:
        'varying float vS,vK;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.75,.86,1.),vec3(1.,.9,.76),vK)*smoothstep(.5,.05,d)*vS,1.);}',
    }),
  );
  stars.renderOrder = -9;
  stars.frustumCulled = false;

  // The sky moves slowly, so it is redrawn a strip at a time and faded between versions.
  let strip = 0,
    cur = 0,
    ready = false;
  const draw = (rt, x, w) => {
    const old = renderer.getRenderTarget();
    rt.scissorTest = true;
    rt.scissor.set(x, 0, w, TH);
    renderer.setRenderTarget(rt);
    renderer.render(pass, flat);
    renderer.setRenderTarget(old);
  };
  return {
    dome,
    stars,
    gain: du.uGain,
    px: stars.material.uniforms.uP,
    noise: tN,
    whole(t) {
      u.uT.value = du.uT.value = t;
      for (const r of rts.slice(0, 2)) draw(r, 0, TW);
      du.tA.value = rts[0].texture;
      du.tB.value = rts[1].texture;
      du.uMix.value = 1;
      cur = 2;
      strip = 0;
      ready = true;
    },
    update(t) {
      if (!ready) return this.whole(t);
      du.uT.value = t;
      if (!strip) u.uT.value = t;
      const w = Math.ceil(TW / STRIPS);
      draw(rts[cur], strip * w, w);
      strip++;
      du.uMix.value = strip / STRIPS;
      if (strip === STRIPS) {
        strip = 0;
        const a = du.tB.value;
        du.tA.value = a;
        du.tB.value = rts[cur].texture;
        du.uMix.value = 0;
        cur = rts.findIndex((r) => r.texture !== du.tA.value && r.texture !== du.tB.value);
      }
    },
  };
}

// Snowy ranges on the far shore, lit from above by the lights.
export function mountains() {
  const g = new THREE.Group(),
    m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      f = x - i,
      k = y - j,
      a = f * f * (3 - 2 * f),
      b = k * k * (3 - 2 * k);
    return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
  };
  const ridged = (x, y) => {
    let s = 0,
      a = 0.55,
      w = 1;
    for (let o = 0; o < 6; o++) {
      let n = 1 - Math.abs(noise(x, y) * 2 - 1);
      n *= n * w;
      w = Math.min(1, n * 1.9);
      s += n * a;
      a *= 0.5;
      const X = x * 1.63 + y * 1.21 + 5.2;
      y = y * 1.63 - x * 1.21 + 1.7;
      x = X;
    }
    return s;
  };
  for (const [z, h, seed, depth, f] of [
    [-108, 17, 3.3, 24, 0.034],
    [-66, 6.2, 21.7, 13, 0.06],
  ]) {
    const geo = new THREE.PlaneGeometry(270, depth * 2, 520, 44);
    geo.rotateX(-Math.PI / 2);
    const a = geo.attributes.position,
      col = new Float32Array(a.count * 3),
      rock = new THREE.Color('#0c1420'),
      snow = new THREE.Color('#aeb9c6');
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        q = a.getZ(i),
        cross = Math.max(0, 1 - Math.pow(Math.abs(q) / depth, 1.25));
      a.setY(
        i,
        Math.max(0, h * (cross * (0.12 + 1.25 * ridged(x * f + seed, q * f * 1.15 + seed * 2)) * (0.55 + 0.6 * noise(x * 0.018 + seed, 2)) - 0.05)),
      );
    }
    geo.computeVertexNormals();
    const n = geo.attributes.normal;
    for (let i = 0; i < a.count; i++) {
      const y = a.getY(i) / h,
        k =
          Math.max(0, Math.min(1, (n.getY(i) - 0.52) * 4.6 + (y - 0.3) * 0.8 + (noise(a.getX(i) * 0.7, a.getZ(i) * 0.7) - 0.5) * 0.5)) *
          Math.min(1, y * 7 + 0.15);
      const c = rock.clone().lerp(snow, k);
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.z = z;
    g.add(mesh);
  }
  return g;
}

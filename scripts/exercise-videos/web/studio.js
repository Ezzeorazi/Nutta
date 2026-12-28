import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GEAR } from "./equipo.js";
import { FLOATS, skinMaterial, skinGeometry } from "./skin.js";
const buf = async (u, C) => new C(await (await fetch(u)).arrayBuffer());
/** Elipsoide liso que tapa la cara. Atrás se afina, o asoma por la nuca al filmar de espaldas. */
function mascara() {
  const g = new THREE.SphereGeometry(1, 96, 64),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i),
      u = Math.min(1, Math.max(0, (0.25 - z) / 0.9)),
      f = 1 - 0.42 * u * u * (3 - 2 * u);
    p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, z < 0 ? z * 0.7 : z);
  }
  g.computeVertexNormals();
  return g;
}
export async function makeStudio(canvas, W, H, name, { aa = true } = {}) {
  const r = new THREE.WebGLRenderer({
    canvas,
    antialias: aa,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  r.setPixelRatio(1);
  r.setSize(W, H, false);
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene();
  s.environment = new THREE.PMREMGenerator(r).fromScene(
    new RoomEnvironment(),
    0.04,
  ).texture;
  s.environmentIntensity = 0.3;
  const bgM = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader:
      "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec3 p;void main(){float h=p.y;vec3 a=vec3(.0032,.0052,.0042),b=vec3(.0085,.0155,.0118);vec3 c=mix(b,a,smoothstep(-.05,.55,abs(h-.05)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}",
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), bgM);
  s.add(sky);
  const fl = new THREE.Mesh(
    new THREE.CircleGeometry(9, 96),
    new THREE.ShaderMaterial({
      lights: false,
      transparent: true,
      uniforms: { c: { value: new THREE.Vector3() } },
      vertexShader:
        "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
      fragmentShader:
        "varying vec3 w;uniform vec3 c;void main(){float d=length(w.xz-c.xz);float g=0.;vec2 q=abs(fract(w.xz/.5-.5)-.5)/fwidth(w.xz/.5);g=1.-min(min(q.x,q.y),1.);float pool=exp(-d*d*.42);vec3 col=mix(vec3(.0085,.0155,.0118),vec3(.040,.060,.049),pool)+g*.022*pool;gl_FragColor=vec4(col,1.-smoothstep(3.,8.5,d));\n#include <colorspace_fragment>\n}",
    }),
  );
  fl.rotation.x = -Math.PI / 2;
  fl.position.y = -0.002;
  s.add(fl);
  const sh = new THREE.Mesh(
    new THREE.CircleGeometry(6, 64),
    new THREE.ShadowMaterial({ opacity: 0.55 }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.receiveShadow = true;
  s.add(sh);
  const key = new THREE.DirectionalLight("#fff6ea", 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -1.7,
    right: 1.7,
    top: 1.9,
    bottom: -1.5,
    near: 0.5,
    far: 9,
  });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  s.add(key, key.target);
  const rim = new THREE.DirectionalLight("#b8ffd9", 1.7);
  s.add(rim, rim.target);
  const fill = new THREE.DirectionalLight("#cfe4ff", 0.55);
  s.add(fill, fill.target);
  const K = await (await fetch(name + ".json")).json(),
    cuerpo = K[0].cuerpo;
  const [vv, at, ix, fn] = [
    await buf(name + ".v", Float32Array),
    await buf(cuerpo + ".a", Float32Array),
    await buf(cuerpo + ".t", Uint32Array),
    await buf(cuerpo + ".n", Float32Array),
  ];
  const n = at.length / FLOATS,
    N = K.length,
    cur = new Float32Array(n * 3);
  const geo = skinGeometry(cur, at, ix),
    mat = skinMaterial(),
    body = new THREE.Mesh(geo, mat);
  mat.userData.u.uRuedo.value = K[0].ruedo;
  body.castShadow = body.receiveShadow = true;
  body.frustumCulled = false;
  s.add(body);
  const cap = new THREE.Mesh(
    mascara(),
    new THREE.MeshPhysicalMaterial({
      color: "#c3cbc6",
      roughness: 0.56,
      clearcoat: 0.12,
      clearcoatRoughness: 0.5,
    }),
  );
  cap.matrixAutoUpdate = false;
  cap.receiveShadow = true;
  s.add(cap);
  const gear = GEAR[name](K);
  s.add(gear.g);
  const cam = new THREE.PerspectiveCamera(28, W / H, 0.05, 60);
  const mixK = (a, b, t) => {
    const o = {};
    for (const k in a) {
      o[k] =
        typeof a[k] == "number"
          ? a[k] + (b[k] - a[k]) * t
          : Array.isArray(a[k])
            ? a[k].map((v, i) =>
                Array.isArray(v)
                  ? v.map((x, j) => x + (b[k][i][j] - x) * t)
                  : v + (b[k][i] - v) * t,
              )
            : a[k];
    }
    return o;
  };
  let last = -1,
    kk = null;
  const face = [];
  for (let i = 0; i < n; i++) if (fn[i * 4 + 3] > 0.01) face.push(i);
  function pose(p) {
    p = Math.min(1, Math.max(0, p));
    if (p === last) return kk;
    last = p;
    const f = p * (N - 1),
      i = Math.min(N - 2, Math.floor(f)),
      t = f - i,
      a = i * n * 3,
      b = a + n * 3;
    for (let j = 0; j < n * 3; j++)
      cur[j] = vv[a + j] + (vv[b + j] - vv[a + j]) * t;
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    kk = mixK(K[i], K[i + 1], t);
    const h = kk.headR,
      hc = kk.headC,
      sx = 0.079 * 0.9,
      sy = 0.122 * 0.93,
      sz = 0.112 * 0.982;
    cap.matrix.set(
      h[0] * sx,
      h[1] * sy,
      h[2] * sz,
      hc[0],
      h[3] * sx,
      h[4] * sy,
      h[5] * sz,
      hc[1],
      h[6] * sx,
      h[7] * sy,
      h[8] * sz,
      hc[2],
      0,
      0,
      0,
      1,
    );
    cap.matrixWorldNeedsUpdate = true;
    const no = geo.attributes.normal.array;
    for (const q of face) {
      const w = Math.min(1, fn[q * 4 + 3] * 1.6),
        x = fn[q * 4],
        y = fn[q * 4 + 1],
        z = fn[q * 4 + 2];
      for (let c = 0; c < 3; c++)
        no[q * 3 + c] =
          no[q * 3 + c] * (1 - w) +
          w * (h[c * 3] * x + h[c * 3 + 1] * y + h[c * 3 + 2] * z);
    }
    geo.attributes.normal.needsUpdate = true;
    gear.up(kk);
    return kk;
  }
  function light(c, yaw = 0) {
    const d = (o, a, h, r) =>
      o.position.set(
        c.x + Math.sin(a + yaw) * r,
        c.y + h,
        c.z + Math.cos(a + yaw) * r,
      );
    d(key, -0.75, 3.1, 2.6);
    d(rim, 2.6, 1.7, 3);
    d(fill, 1.1, 0.7, 3);
    for (const l of [key, rim, fill]) l.target.position.copy(c);
    fl.material.uniforms.c.value.copy(c);
  }
  return {
    r,
    s,
    cam,
    pose,
    light,
    mat,
    u: mat.userData.u,
    K,
    THREE,
    body,
    gear,
    geo,
    render: () => r.render(s, cam),
  };
}

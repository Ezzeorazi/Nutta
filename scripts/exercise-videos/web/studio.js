import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { skinMaterial, skinGeometry } from "./skin.js";
const buf = async (u, C) => new C(await (await fetch(u)).arrayBuffer());
const V3 = (a) => new THREE.Vector3(...a);
const steel = new THREE.MeshStandardMaterial({
    color: "#b9c2bf",
    metalness: 0.95,
    roughness: 0.28,
  }),
  dark = new THREE.MeshStandardMaterial({
    color: "#2b3430",
    metalness: 0.35,
    roughness: 0.5,
  }),
  frameM = new THREE.MeshStandardMaterial({
    color: "#46524c",
    metalness: 0.55,
    roughness: 0.42,
  }),
  pad = new THREE.MeshStandardMaterial({ color: "#1d2622", roughness: 0.72 }),
  rubber = new THREE.MeshStandardMaterial({
    color: "#151b18",
    roughness: 0.85,
  }),
  green = new THREE.MeshStandardMaterial({
    color: "#1fae57",
    roughness: 0.45,
    metalness: 0.1,
  }),
  lightM = new THREE.MeshStandardMaterial({ color: "#d8dfdb", roughness: 0.5 });
const mesh = (g, m, p) => {
  const o = new THREE.Mesh(g, m);
  if (p) o.position.set(...p);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const box = (w, h, d, m, p, r = 0.012) =>
  mesh(
    new RoundedBoxGeometry(
      w,
      h,
      d,
      4,
      Math.min(r, w / 2.01, h / 2.01, d / 2.01),
    ),
    m,
    p,
  );
const cyl = (r, h, m, p, ax = "y", r2 = r) => {
  const o = mesh(new THREE.CylinderGeometry(r, r2, h, 48), m, p);
  if (ax == "x") o.rotation.z = Math.PI / 2;
  if (ax == "z") o.rotation.x = Math.PI / 2;
  return o;
};
const tube = (a, b, r, m) => {
  const A = V3(a),
    B = V3(b),
    d = B.clone().sub(A),
    o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 32), m);
  o.position.copy(A.add(B).multiplyScalar(0.5));
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return o;
};
const beam = (a, b, w, t, m) => {
  const A = V3(a),
    B = V3(b),
    d = B.clone().sub(A),
    o = mesh(new RoundedBoxGeometry(w, d.length(), t, 3, 0.008), m);
  o.position.copy(A.add(B).multiplyScalar(0.5));
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return o;
};
const G = (...c) => {
  const g = new THREE.Group();
  c.forEach((x) => g.add(x));
  return g;
};
function plate(r, t, m) {
  const pts = [
    [0.026, -t / 2],
    [0.07, -t / 2],
    [0.078, -t * 0.28],
    [r * 0.8, -t * 0.28],
    [r * 0.86, -t / 2],
    [r * 0.985, -t / 2],
    [r, -t * 0.38],
    [r, t * 0.38],
    [r * 0.985, t / 2],
    [r * 0.86, t / 2],
    [r * 0.8, t * 0.28],
    [0.078, t * 0.28],
    [0.07, t / 2],
    [0.026, t / 2],
  ].map((p) => new THREE.Vector2(...p));
  const o = mesh(new THREE.LatheGeometry(pts, 72), m);
  o.rotation.z = Math.PI / 2;
  const ring = mesh(new THREE.TorusGeometry(r * 0.7, 0.0035, 8, 64), green);
  ring.rotation.y = Math.PI / 2;
  ring.position.x = t * 0.3;
  const r2 = ring.clone();
  r2.position.x = -t * 0.3;
  return G(o, ring, r2);
}
function barbell(big = true) {
  const g = G(cyl(0.014, 1.31, steel, [0, 0, 0], "x"));
  for (const s of [-1, 1]) {
    g.add(
      cyl(0.025, 0.42, steel, [s * 0.865, 0, 0], "x"),
      cyl(0.034, 0.022, steel, [s * 0.655, 0, 0], "x"),
    );
    const p = plate(0.225, 0.046, dark);
    p.position.x = s * 0.695;
    g.add(p);
    if (big) {
      const q = plate(0.185, 0.036, dark);
      q.position.x = s * 0.738;
      g.add(q);
    }
    g.add(cyl(0.036, 0.03, green, [s * (big ? 0.775 : 0.735), 0, 0], "x"));
  }
  return g;
}
function dumbbell() {
  const g = G(cyl(0.0145, 0.15, steel, [0, 0, 0], "z"));
  for (const s of [-1, 1]) {
    g.add(
      cyl(0.05, 0.052, dark, [0, 0, s * 0.098], "z"),
      cyl(0.054, 0.012, rubber, [0, 0, s * 0.098], "z"),
      cyl(0.034, 0.004, green, [0, 0, s * 0.1255], "z"),
    );
  }
  return g;
}
export const GEAR = {
  banca(K) {
    const y = K[0].backY,
      g = G(
        box(0.3, 0.075, 1.22, pad, [0, y - 0.0375, -0.36], 0.03),
        box(0.075, 0.06, 1.05, frameM, [0, y - 0.11, -0.36]),
        beam([0, 0.03, 0.12], [0, y - 0.1, 0.12], 0.07, 0.07, frameM),
        beam([0, 0.03, -0.86], [0, y - 0.1, -0.86], 0.07, 0.07, frameM),
        box(0.46, 0.05, 0.07, frameM, [0, 0.025, 0.12]),
        box(1.12, 0.05, 0.08, frameM, [0, 0.025, -0.86]),
      );
    const sx = 0.52,
      zr = K[0].bar[2] - 0.21;
    for (const s of [-1, 1]) {
      g.add(
        beam([s * sx, 0.03, zr], [s * sx, 1.18, zr], 0.065, 0.065, frameM),
        box(0.06, 0.05, 0.62, frameM, [s * sx, 0.025, zr + 0.05]),
        box(0.05, 0.016, 0.09, green, [s * sx, 1.03, zr + 0.07], 0.006),
        box(0.05, 0.05, 0.014, green, [s * sx, 1.055, zr + 0.112], 0.005),
      );
    }
    g.add(box(1.04, 0.05, 0.05, frameM, [0, 0.34, zr]));
    const b = barbell();
    g.add(b);
    return { g, up: (k) => b.position.set(...k.bar) };
  },
  maquina(K) {
    const z = K[0].backZ,
      sy = K[0].seatY,
      g = G(
        box(0.4, 0.075, 0.4, pad, [0, sy - 0.0375, 0.12], 0.03),
        box(0.075, sy - 0.09, 0.075, frameM, [0, (sy - 0.09) / 2, 0.14]),
      );
    const bp = box(0.34, 0.72, 0.075, pad, [0, sy + 0.44, z - 0.045], 0.03);
    bp.rotation.x = -0.07;
    g.add(
      bp,
      beam([0, 0.03, z - 0.14], [0, 1.78, z - 0.14], 0.08, 0.08, frameM),
      box(0.9, 0.05, 0.08, frameM, [0, 0.025, z - 0.14]),
      box(0.08, 0.05, 0.95, frameM, [0, 0.025, 0.05]),
      box(0.66, 0.05, 0.08, frameM, [0, 0.025, 0.46]),
      box(0.62, 0.06, 0.08, frameM, [0, 1.76, z - 0.14]),
    );
    const piv = [1.72, z - 0.1],
      arms = [];
    for (const s of [-1, 1]) {
      const a = new THREE.Group();
      g.add(a);
      arms.push([a, s]);
      g.add(cyl(0.045, 0.05, green, [s * 0.33, piv[0], piv[1]], "x"));
    }
    for (let i = 0; i < 9; i++)
      g.add(
        box(
          0.3,
          0.036,
          0.11,
          i == 3 ? green : dark,
          [0, 0.12 + i * 0.041, z - 0.32],
          0.005,
        ),
      );
    g.add(
      cyl(0.009, 1.5, steel, [-0.1, 0.82, z - 0.32]),
      cyl(0.009, 1.5, steel, [0.1, 0.82, z - 0.32]),
      box(0.36, 0.05, 0.16, frameM, [0, 1.58, z - 0.3]),
      box(0.36, 0.05, 0.16, frameM, [0, 0.05, z - 0.3]),
    );
    return {
      g,
      up: (k) => {
        for (const [a, s] of arms) {
          a.clear();
          const h = [s * k.handle[0], k.handle[1], k.handle[2]],
            o = [s * 0.33, piv[0], piv[1]];
          const d = new THREE.Vector3(0.94 * s * -1, 0.34, 0).normalize();
          const p = h.map((v, i) => v + [d.x, d.y, d.z][i] * 0.075),
            q = h.map((v, i) => v - [d.x, d.y, d.z][i] * 0.085);
          a.add(tube(p, q, 0.0165, rubber));
          const mid = [
            s * (k.handle[0] + 0.165),
            1.42,
            h[2] * 0.55 + piv[1] * 0.45 + 0.1,
          ];
          a.add(
            beam(o, mid, 0.045, 0.045, frameM),
            beam(mid, q, 0.04, 0.04, frameM),
            mesh(new THREE.SphereGeometry(0.03, 24, 16), frameM, mid),
            mesh(new THREE.SphereGeometry(0.026, 24, 16), green, q),
          );
        }
      },
    };
  },
  militar() {
    const b = barbell(false),
      g = G(b);
    return { g, up: (k) => b.position.set(...k.bar) };
  },
  fondos(K) {
    const y = K[0].barY,
      x = K[0].g,
      g = new THREE.Group();
    for (const s of [-1, 1]) {
      g.add(
        cyl(0.0195, 0.74, steel, [s * x, y, 0.02], "z"),
        cyl(0.026, 0.17, rubber, [s * x, y, 0], "z"),
        beam([s * x, y, -0.34], [s * x, 0.03, -0.5], 0.055, 0.055, frameM),
        beam([s * x, y, 0.38], [s * x, 0.03, 0.5], 0.055, 0.055, frameM),
        box(0.07, 0.05, 1.2, frameM, [s * x, 0.025, 0]),
        mesh(new THREE.SphereGeometry(0.028, 20, 16), green, [s * x, y, 0.39]),
        mesh(new THREE.SphereGeometry(0.028, 20, 16), green, [s * x, y, -0.35]),
      );
    }
    g.add(box(0.62, 0.05, 0.07, frameM, [0, 0.025, -0.52]));
    return { g, up() {} };
  },
  lateral() {
    const a = dumbbell(),
      b = dumbbell(),
      g = G(a, b);
    const set = (o, d) => {
      o.position.set(...d[0]);
      o.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        V3(d[1]).normalize(),
      );
    };
    return {
      g,
      up: (k) => {
        set(a, k.dbL);
        set(b, k.dbR);
      },
    };
  },
  rueda(K) {
    const w = G(
      cyl(0.012, 0.42, steel, [0, 0, 0], "x"),
      cyl(0.017, 0.115, green, [0.148, 0, 0], "x"),
      cyl(0.017, 0.115, green, [-0.148, 0, 0], "x"),
    );
    for (const s of [-1, 1]) {
      const t = mesh(new THREE.TorusGeometry(0.088, 0.017, 16, 64), rubber, [
        s * 0.022,
        0,
        0,
      ]);
      t.rotation.y = Math.PI / 2;
      w.add(t, cyl(0.08, 0.012, lightM, [s * 0.022, 0, 0], "x"));
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        w.add(
          cyl(
            0.012,
            0.0145,
            dark,
            [s * 0.022, Math.cos(a) * 0.05, Math.sin(a) * 0.05],
            "x",
          ),
        );
      }
    }
    const m = box(0.62, 0.016, 0.95, green, [0, 0.008, -0.12], 0.008);
    m.material = new THREE.MeshStandardMaterial({
      color: "#1b5a37",
      roughness: 0.9,
    });
    const z0 = K[0].wheel[2];
    return {
      g: G(w, m),
      up: (k) => {
        w.position.set(k.wheel[0], k.wheel[1], k.wheel[2]);
        w.rotation.x = (k.wheel[2] - z0) / k.wheel[1];
      },
    };
  },
};
export async function makeStudio(
  canvas,
  W,
  H,
  name,
  { aa = true } = {},
) {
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
  const [vv, at, ix, fn, K] = [
    await buf(name + ".v", Float32Array),
    await buf("rest.a", Float32Array),
    await buf("rest.t", Uint32Array),
    await buf("rest.n", Float32Array),
    await (await fetch(name + ".json")).json(),
  ];
  const n = at.length / 12,
    N = K.length,
    cur = new Float32Array(n * 3);
  const geo = skinGeometry(cur, at, ix),
    mat = skinMaterial(),
    body = new THREE.Mesh(geo, mat);
  body.castShadow = body.receiveShadow = true;
  body.frustumCulled = false;
  s.add(body);
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 48),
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

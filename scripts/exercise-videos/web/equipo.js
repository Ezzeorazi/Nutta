// Bancos, barras y máquinas: `GEAR[ejercicio](K)` arma los suyos, con `up` para moverlos.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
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
function barbell(big = true, r = 0.225) {
  const g = G(cyl(0.014, 1.31, steel, [0, 0, 0], "x"));
  for (const s of [-1, 1]) {
    g.add(
      cyl(0.025, 0.42, steel, [s * 0.865, 0, 0], "x"),
      cyl(0.034, 0.022, steel, [s * 0.655, 0, 0], "x"),
    );
    const p = plate(r, 0.046, dark);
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
/** Pesa rusa, con el origen en el centro de la manija y la bola colgando hacia -y. */
function pesaRusa() {
  const curva = new THREE.CatmullRomCurve3(
      [
        [-0.062, -0.108, 0],
        [-0.078, -0.055, 0],
        [-0.070, -0.012, 0],
        [-0.045, 0, 0],
        [0, 0, 0],
        [0.045, 0, 0],
        [0.070, -0.012, 0],
        [0.078, -0.055, 0],
        [0.062, -0.108, 0],
      ].map(V3),
    ),
    bola = mesh(new THREE.SphereGeometry(0.094, 48, 32), dark, [0, -0.154, 0]);
  bola.scale.y = 0.93;
  const g = G(
    mesh(new THREE.TubeGeometry(curva, 64, 0.0155, 16), steel),
    bola,
    cyl(0.062, 0.012, dark, [0, -0.234, 0]), // la base plana
  );
  for (const s of [-1, 1]) {
    const o = cyl(0.0185, 0.022, green, [s * 0.0715, -0.084, 0]);
    o.rotation.z = s * -0.36;
    const disco = mesh(new THREE.CircleGeometry(0.04, 40), green, [0, 0, 0]);
    disco.position.set(0, -0.154, s * 0.0945);
    if (s < 0) disco.rotation.y = Math.PI;
    g.add(o, disco);
  }
  g.poner = (k) => {
    const y = V3(k.baja).normalize().negate(),
      x = V3(k.eje);
    x.addScaledVector(y, -x.dot(y)).normalize();
    g.position.set(...k.pesa);
    g.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)),
    );
  };
  return g;
}
/** Colchoneta en el piso, centrada en `[x, z]`. */
function colchoneta(ancho, largo, [x, z]) {
  const m = box(ancho, 0.016, largo, green, [x, 0.008, z], 0.008);
  m.material = new THREE.MeshStandardMaterial({
    color: "#1b5a37",
    roughness: 0.9,
  });
  return m;
}
const bancoPlano = (y, ancho) => [
  box(0.3, 0.075, 1.22, pad, [0, y - 0.0375, -0.36], 0.03),
  box(0.075, 0.06, 1.05, frameM, [0, y - 0.11, -0.36]),
  beam([0, 0.03, 0.12], [0, y - 0.1, 0.12], 0.07, 0.07, frameM),
  beam([0, 0.03, -0.86], [0, y - 0.1, -0.86], 0.07, 0.07, frameM),
  box(0.46, 0.05, 0.07, frameM, [0, 0.025, 0.12]),
  box(ancho, 0.05, 0.08, frameM, [0, 0.025, -0.86]),
];
/** Banco regulable: el respaldo pasa por la espalda medida en la piel, con el ángulo de `sale`. */
function bancoRegulable(k) {
  const n = k.sale,
    t = [0, n[2], -n[1]], // de la cadera a la cabeza
    en = (a, b) => [0, t[1] * a + n[1] * b, t[2] * a + n[2] * b],
    base = k.hip[1] * t[1] + k.hip[2] * t[2],
    y = k.seatY,
    resp = box(0.3, 0.8, 0.07, pad, en(base + 0.4, k.espalda - 0.036), 0.03),
    zb = Math.min(-0.5, en(base + 0.78, k.espalda - 0.1)[2]);
  resp.rotation.x = Math.atan2(t[2], t[1]);
  return G(
    resp,
    box(0.32, 0.07, 0.36, pad, [0, y - 0.036, 0.13], 0.03),
    box(0.06, 0.05, 0.36, frameM, [0, y - 0.095, 0.1]),
    beam([0, 0.03, 0.2], [0, y - 0.09, 0.12], 0.07, 0.07, frameM),
    beam(
      en(base + 0.04, k.espalda - 0.09),
      en(base + 0.74, k.espalda - 0.09),
      0.07,
      0.045,
      frameM,
    ),
    beam(
      [0, 0.04, zb + 0.1],
      en(base + 0.5, k.espalda - 0.1),
      0.05,
      0.05,
      frameM,
    ),
    cyl(0.026, 0.1, green, en(base + 0.5, k.espalda - 0.1), "x"),
    box(0.075, 0.05, 0.25 - zb, frameM, [0, 0.03, (0.25 + zb) / 2]),
    box(0.38, 0.05, 0.075, frameM, [0, 0.025, 0.22]),
    box(0.5, 0.05, 0.075, frameM, [0, 0.025, zb]),
  );
}
/** Cilindro que se estira entre dos puntos: `poner(a, b)` en cada cuadro. */
function tensor(r, m) {
  const o = mesh(new THREE.CylinderGeometry(r, r, 1, 12), m),
    arriba = new THREE.Vector3(0, 1, 0);
  o.poner = (a, b) => {
    const A = V3(a),
      d = V3(b).sub(A),
      l = d.length();
    o.position.copy(A).addScaledVector(d, 0.5);
    o.scale.y = l;
    o.quaternion.setFromUnitVectors(arriba, d.divideScalar(l));
  };
  return o;
}
/**
 * Torre de polea. La rueda queda en `polea`, mirando hacia `giro` (radianes sobre
 * el eje vertical), y `tirar(m)` levanta las pesas lo que se estiró el cable. Con
 * `vuelo`, la torre se corre hacia atrás y la rueda cuelga de un brazo.
 */
function torre(polea, giro, alto = 2.2, vuelo = 0) {
  const y = polea[1],
    pesas = new THREE.Group(),
    cae = tensor(0.0055, frameM),
    g = G(
      box(0.075, alto, 0.075, frameM, [0, alto / 2, -0.1]),
      box(0.09, 0.06, 0.36, frameM, [0, alto, -0.22]),
      box(0.42, 0.05, 0.08, frameM, [0, 0.025, -0.1]),
      box(0.42, 0.05, 0.08, frameM, [0, 0.025, -0.36]),
      box(0.08, 0.05, 0.3, frameM, [0, 0.025, -0.23]),
      cyl(0.009, alto - 0.05, frameM, [-0.1, alto / 2, -0.3]),
      cyl(0.009, alto - 0.05, frameM, [0.1, alto / 2, -0.3]),
      box(0.26, 0.05, 0.1, frameM, [0, alto - 0.03, -0.3]),
      cyl(0.013, 0.05, green, [0.075, vuelo ? 1.2 : y, -0.1], "x"),
      pesas,
      cae,
    ),
    rueda = G(
      // el carro que sube y baja, o el brazo del que cuelga
      vuelo
        ? box(0.075, 0.08, vuelo + 0.24, frameM, [0, y + 0.085, -vuelo / 2])
        : box(0.105, 0.17, 0.105, dark, [0, y, -0.1], 0.02),
      box(0.012, 0.075, 0.1, steel, [0.022, y, -0.015], 0.004),
      box(0.012, 0.075, 0.1, steel, [-0.022, y, -0.015], 0.004),
      cyl(0.046, 0.02, rubber, [0, y, 0], "x"),
      cyl(0.014, 0.062, green, [0, y, 0], "x"),
    );
  for (let i = 0; i < 12; i++) {
    const p = box(
      0.28,
      0.036,
      0.1,
      i == 7 ? green : dark,
      [0, 0.1 + i * 0.041, -0.3],
      0.005,
    );
    (i < 7 ? g : pesas).add(p);
  }
  g.position.z = -vuelo;
  const todo = G(g, rueda);
  todo.position.set(polea[0], 0, polea[2]);
  todo.rotation.y = giro;
  return {
    g: todo,
    tirar(m) {
      pesas.position.y = 0.004 + m / 2;
      cae.poner([0, 0.57 + m / 2, -0.3], [0, alto - 0.05, -0.3]);
    },
  };
}
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
/** Manija de polea: el agarre, las dos correas y el cable hasta la rueda. */
function manija(polea) {
  const ag = tensor(0.0155, rubber),
    [t1, t2, c1, c2] = [0, 1, 2, 3].map((i) =>
      i < 2 ? tensor(0.019, green) : tensor(0.0065, dark),
    ),
    cable = tensor(0.0055, steel),
    aro = tensor(0.012, steel);
  return {
    g: G(ag, t1, t2, c1, c2, cable, aro),
    up([m, eje]) {
      const en = (l) => m.map((v, i) => v + eje[i] * l),
        l = dist(m, polea),
        hacia = (d) => m.map((v, i) => v + ((polea[i] - v) * d) / l);
      ag.poner(en(-0.066), en(0.066));
      t1.poner(en(0.062), en(0.074));
      t2.poner(en(-0.074), en(-0.062));
      c1.poner(en(0.068), hacia(0.145));
      c2.poner(en(-0.068), hacia(0.145));
      aro.poner(hacia(0.135), hacia(0.19));
      cable.poner(hacia(0.18), hacia(l - 0.045));
      return l;
    },
  };
}
/**
 * Cuerda en la polea. `lado` dice por dónde entra al puño: 1, por el pulgar;
 * -1, por el meñique (con los pulgares mirando para atrás). El tope va del otro.
 */
function conCuerda(K, lado) {
  const polea = K[0].polea,
    t = torre(polea, Math.PI),
    cable = tensor(0.0055, steel),
    aro = tensor(0.013, steel),
    topes = [tensor(0.024, green), tensor(0.024, green)],
    soga = G(),
    l0 = dist(K[0].nudo, polea);
  return {
    g: G(t.g, cable, aro, soga, ...topes),
    up: (k) => {
      const l = dist(k.nudo, polea),
        hacia = (d) => k.nudo.map((v, i) => v + ((polea[i] - v) * d) / l);
      cable.poner(hacia(0.05), hacia(l - 0.045));
      aro.poner(hacia(-0.012), hacia(0.06));
      t.tirar(0.05 + Math.max(0, l0 - l, l - l0));
      soga.children.forEach((c) => c.geometry.dispose());
      soga.clear();
      [k.manL, k.manR].forEach(([m, eje], i) => {
        const en = (d) => m.map((v, j) => v + eje[j] * d * lado);
        // la cuerda pasa derecha por el puño y recién después dobla hacia el cable
        const c = new THREE.CatmullRomCurve3(
          [en(-0.09), en(-0.03), en(0.045), k.nudo].map(V3),
          false,
          "centripetal",
        );
        soga.add(mesh(new THREE.TubeGeometry(c, 40, 0.0125, 12), lightM));
        topes[i].poner(en(-0.098), en(-0.07));
      });
    },
  };
}
/** Asiento con respaldo y las pesas atrás. `frente` es hasta dónde llega el asiento. */
function asientoConPesas(k, frente = 0.22) {
  const sy = k.seatY,
    n = k.sale,
    t = [0, n[2], -n[1]], // de la cadera a la cabeza
    en = (a, b) => [0, t[1] * a + n[1] * b, t[2] * a + n[2] * b],
    base = k.hip[1] * t[1] + k.hip[2] * t[2],
    bp = box(0.36, 0.72, 0.07, pad, en(base + 0.42, k.espalda - 0.036), 0.03),
    zb = en(base + 0.4, k.espalda - 0.036)[2] - 0.22;
  bp.rotation.x = Math.atan2(t[2], t[1]);
  const g = G(
    bp,
    box(
      0.42,
      0.075,
      0.18 + frente,
      pad,
      [0, sy - 0.0375, frente / 2 - 0.09],
      0.03,
    ),
    box(0.1, sy - 0.09, 0.1, frameM, [0, (sy - 0.09) / 2, 0.0]),
    box(0.09, 0.05, 0.62 - zb, frameM, [0, 0.025, (0.42 + zb) / 2]),
    box(0.6, 0.05, 0.08, frameM, [0, 0.025, 0.36]),
    box(0.6, 0.05, 0.08, frameM, [0, 0.025, zb]),
    beam(
      [0, sy + 0.45, zb],
      en(base + 0.42, k.espalda - 0.08),
      0.06,
      0.06,
      frameM,
    ),
    box(0.32, 0.05, 0.14, frameM, [0, 1.5, zb]),
    cyl(0.009, 1.46, steel, [-0.1, 0.77, zb]),
    cyl(0.009, 1.46, steel, [0.1, 0.77, zb]),
    beam([-0.18, 0.03, zb], [-0.18, 1.52, zb], 0.05, 0.05, frameM),
    beam([0.18, 0.03, zb], [0.18, 1.52, zb], 0.05, 0.05, frameM),
  );
  for (let i = 0; i < 9; i++)
    g.add(
      box(
        0.28,
        0.036,
        0.1,
        i == 5 ? green : dark,
        [0, 0.1 + i * 0.041, zb],
        0.005,
      ),
    );
  return g;
}
export const GEAR = {
  banca(K) {
    const g = G(...bancoPlano(K[0].backY, 1.12));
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
    const z0 = K[0].wheel[2];
    return {
      g: G(w, colchoneta(0.62, 0.95, [0, -0.12])),
      up: (k) => {
        w.position.set(k.wheel[0], k.wheel[1], k.wheel[2]);
        w.rotation.x = (k.wheel[2] - z0) / k.wheel[1];
      },
    };
  },
  pendlay() {
    const b = barbell(false),
      g = G(b);
    return { g, up: (k) => b.position.set(...k.bar) };
  },
  dominadas(K) {
    const y = K[0].barY,
      x = K[0].g,
      z = 0.14,
      g = G(
        cyl(0.017, 1.3, steel, [0, y, z], "x"),
        box(1.42, 0.07, 0.07, frameM, [0, y + 0.16, z + 0.16]),
        box(1.42, 0.05, 0.07, frameM, [0, 0.025, z + 0.16]),
      );
    for (const s of [-1, 1]) {
      g.add(
        beam(
          [s * 0.68, 0.03, z + 0.16],
          [s * 0.68, y + 0.19, z + 0.16],
          0.075,
          0.075,
          frameM,
        ),
        beam(
          [s * 0.62, y, z],
          [s * 0.68, y + 0.14, z + 0.16],
          0.04,
          0.04,
          frameM,
        ),
        box(0.075, 0.05, 1.0, frameM, [s * 0.68, 0.025, z]),
        // agarres neutros: paralelos entre sí, salen de la barra hacia atrás
        cyl(0.0165, 0.25, steel, [s * x, y, z - 0.115], "z"),
        cyl(0.0185, 0.15, rubber, [s * x, y, 0], "z"),
        mesh(new THREE.SphereGeometry(0.024, 20, 16), green, [
          s * x,
          y,
          z - 0.24,
        ]),
        mesh(new THREE.SphereGeometry(0.024, 20, 16), green, [s * x, y, z]),
      );
    }
    return { g, up() {} };
  },
  remot(K) {
    const { piv, mano } = K[0],
      largo = Math.hypot(mano[1] - piv[1], mano[2] - piv[2]);
    // la barra se arma acostada sobre z y gira en la base
    const b = G(
      cyl(0.014, largo + 0.2, steel, [0, 0, (largo + 0.2) / 2], "z"),
      cyl(0.034, 0.022, steel, [0, 0, largo + 0.2], "z"),
      cyl(0.025, 0.36, steel, [0, 0, largo + 0.38], "z"),
      cyl(0.036, 0.03, green, [0, 0, largo + 0.355], "z"),
      box(0.156, 0.028, 0.03, frameM, [0, 0, largo + 0.085], 0.01),
      box(0.156, 0.028, 0.03, frameM, [0, 0, largo - 0.085], 0.01),
    );
    for (const s of [-1, 1])
      b.add(cyl(0.0165, 0.2, rubber, [s * 0.078, 0, largo], "z"));
    for (const [r, d] of [
      [0.14, 0.27],
      [0.14, 0.32],
    ]) {
      const p = plate(r, 0.046, dark);
      p.rotation.y = Math.PI / 2;
      p.position.z = largo + d;
      b.add(p);
    }
    b.position.set(...piv);
    const g = G(
      b,
      box(0.34, 0.022, 0.34, frameM, [0, 0.011, piv[2]]),
      cyl(0.036, 0.11, green, piv, "x"),
      box(0.03, 0.09, 0.09, frameM, [0.065, 0.05, piv[2]]),
      box(0.03, 0.09, 0.09, frameM, [-0.065, 0.05, piv[2]]),
    );
    return {
      g,
      up: (k) => {
        b.rotation.x = -Math.atan2(k.mano[1] - piv[1], k.mano[2] - piv[2]);
      },
    };
  },
  pajaro(K) {
    return GEAR.lateral(K);
  },
  predicador(K) {
    const k = K[0],
      b = barbell(false, 0.125),
      sy = k.seatY,
      a = k.baja,
      e = [0, k.elL[1], k.elL[2]],
      baja = [0, -Math.sin(a), Math.cos(a)],
      sale = [0, Math.cos(a), Math.sin(a)],
      en = (t, n) => e.map((v, i) => v + baja[i] * t + sale[i] * n);
    // el apoyo pasa apenas por debajo del brazo y termina después del codo
    const ap = box(0.62, 0.26, 0.055, pad, en(-0.045, -0.078), 0.022);
    ap.rotation.x = -(Math.PI / 2 - a);
    const g = G(
      b,
      ap,
      beam(en(-0.03, -0.11), [0, 0.03, e[2] - 0.06], 0.07, 0.07, frameM),
      box(0.36, 0.07, 0.34, pad, [0, sy - 0.035, k.hip[2] - 0.0], 0.03),
      beam([0, sy - 0.07, k.hip[2]], [0, 0.03, k.hip[2]], 0.07, 0.07, frameM),
      box(0.08, 0.05, 0.95, frameM, [0, 0.025, k.hip[2] + 0.2]),
      box(0.62, 0.05, 0.08, frameM, [0, 0.025, k.hip[2] - 0.24]),
      box(0.42, 0.05, 0.08, frameM, [0, 0.025, k.hip[2] + 0.62]),
      cyl(0.022, 0.09, green, [0, 0.34, e[2] - 0.05], "x"),
    );
    return { g, up: (q) => b.position.set(...q.bar) };
  },
  silla(K) {
    const k = K[0],
      z = k.backZ,
      g = G(box(0.32, 0.62, 0.07, pad, [0, 1.42, z - 0.037], 0.03));
    for (const s of [-1, 1]) {
      const c = s > 0 ? k.codoL : k.codoR,
        m = s > 0 ? k.manoL : k.manoR,
        y = c[1] - 0.052; // la piel del antebrazo queda 28 mm debajo del codo
      g.add(
        box(0.115, 0.05, 0.36, pad, [c[0], y, c[2] + 0.09], 0.02),
        beam(
          [c[0], y - 0.04, z - 0.1],
          [m[0], y - 0.04, m[2] + 0.02],
          0.045,
          0.045,
          frameM,
        ),
        cyl(0.0165, 0.17, rubber, [m[0], m[1] + 0.005, m[2]], "y"),
        cyl(0.0125, m[1] - y + 0.03, steel, [
          m[0],
          (m[1] + y) / 2 - 0.02,
          m[2],
        ]),
        mesh(new THREE.SphereGeometry(0.021, 20, 16), green, [
          m[0],
          m[1] + 0.095,
          m[2],
        ]),
        beam(
          [s * 0.31, 0.03, z - 0.12],
          [s * 0.27, 1.62, z - 0.12],
          0.065,
          0.065,
          frameM,
        ),
        box(0.07, 0.05, 1.05, frameM, [s * 0.31, 0.025, z + 0.16]),
      );
    }
    g.add(
      box(0.56, 0.05, 0.05, frameM, [0, 1.6, z - 0.12]),
      box(0.58, 0.05, 0.05, frameM, [0, 1.18, z - 0.12]),
      box(0.62, 0.05, 0.05, frameM, [0, 0.3, z - 0.12]),
    );
    return { g, up() {} };
  },
  hack(K) {
    const k = K[0],
      e = k.espalda,
      sube = new THREE.Vector3(...k.sube),
      sale = new THREE.Vector3(...k.sale),
      // carro: y va a lo largo del respaldo y z sale hacia el pecho
      carro = G(
        box(0.4, 0.84, 0.07, pad, [0, -0.24, e - 0.036], 0.03),
        box(0.24, 0.2, 0.06, pad, [0, 0.285, e + 0.012], 0.028),
        box(0.5, 0.96, 0.03, frameM, [0, -0.16, e - 0.09]),
        cyl(0.02, 1.0, steel, [0, 0.06, e - 0.2], "x"),
      );
    for (const s of [-1, 1]) {
      const m = [s * k.manoL[0], -0.01, 0.215];
      carro.add(
        box(0.115, 0.075, 0.27, pad, [s * 0.15, 0.122, 0.005], 0.03),
        beam(
          [s * 0.15, 0.165, e - 0.08],
          [s * 0.15, 0.165, 0.14],
          0.05,
          0.03,
          frameM,
        ),
        beam(
          [s * 0.15, 0.165, 0.12],
          [m[0], m[1] + 0.115, m[2]],
          0.035,
          0.03,
          frameM,
        ),
        cyl(0.0165, 0.2, rubber, [m[0], m[1] + 0.02, m[2]], "y"),
        mesh(new THREE.SphereGeometry(0.022, 20, 16), green, [
          m[0],
          m[1] - 0.085,
          m[2],
        ]),
        cyl(0.036, 0.05, green, [s * 0.34, 0.16, e - 0.1], "x"),
        cyl(0.036, 0.05, green, [s * 0.34, -0.5, e - 0.1], "x"),
        cyl(0.034, 0.02, green, [s * 0.49, 0.06, e - 0.2], "x"),
      );
      const d = plate(0.17, 0.046, dark);
      d.position.set(s * 0.45, 0.06, e - 0.2);
      carro.add(d);
    }
    carro.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), sube, sale),
    );
    // la plataforma va debajo del pie entero o, si hay `apoyo`, desde la punta
    const a = (k.plat * Math.PI) / 180,
      [o, baja, corre] = k.apoyo
        ? [k.apoyo, 0.015, 0.185]
        : [k.tob, 0.092, 0.06],
      pl = box(0.74, 0.03, 0.44, dark, [
        0,
        o[1] - Math.cos(a) * baja + Math.sin(a) * corre,
        o[2] + Math.sin(a) * baja + Math.cos(a) * corre,
      ]);
    pl.rotation.x = -a;
    // las guías pasan por detrás del respaldo y llegan al piso
    const g = G(carro),
      q = new THREE.Vector3(...k.hombro).addScaledVector(sale, e - 0.15),
      en = (t, x) => q.clone().addScaledVector(sube, t).setX(x).toArray(),
      piso = -(q.y - 0.04) / sube.y,
      alto = en(0.42, 0),
      [, py, pz] = pl.position.toArray();
    for (const s of [-1, 1])
      g.add(
        beam(en(piso, s * 0.34), en(0.42, s * 0.34), 0.06, 0.06, frameM),
        beam(
          [s * 0.34, 0.03, alto[2]],
          [s * 0.34, alto[1], alto[2]],
          0.06,
          0.06,
          frameM,
        ),
        box(0.07, 0.05, pz + 0.11 - alto[2], frameM, [
          s * 0.34,
          0.025,
          (pz + 0.11 + alto[2]) / 2,
        ]),
        beam(
          [s * 0.3, 0.03, pz + 0.03],
          [s * 0.3, py, pz + 0.03],
          0.05,
          0.05,
          frameM,
        ),
      );
    g.add(
      pl,
      box(0.72, 0.05, 0.06, frameM, [0, 0.025, pz + 0.08]),
      box(0.72, 0.05, 0.06, frameM, [0, 0.025, alto[2]]),
      box(0.72, 0.06, 0.06, frameM, [0, alto[1], alto[2]]),
    );
    return { g, up: (q) => carro.position.set(...q.hombro) };
  },
  zancada(K) {
    return GEAR.lateral(K);
  },
  rumano() {
    // discos chicos: los grandes tapan las piernas, que son lo que hay que mirar
    const b = barbell(false, 0.155),
      g = G(b);
    return { g, up: (k) => b.position.set(...k.bar) };
  },
  curlpierna(K) {
    const k = K[0],
      // el banco baja hacia los dos lados desde la cadera
      cae = (k.cae * Math.PI) / 180,
      n = k.panza,
      t = [0, n[2], -n[1]], // de la cadera a la cabeza
      y0 = (d, v) => v.map((x) => x * d),
      c = k.hipL,
      dt = k.pecho - (c[1] * n[1] + c[2] * n[2]),
      nm = [0, -Math.cos(cae), Math.sin(cae)],
      tm = [0, -Math.sin(cae), -Math.cos(cae)],
      dm = k.muslo - (c[1] * nm[1] + c[2] * nm[2]),
      en = (a, u, b, w) =>
        [0, 1, 2].map((i) => (i ? c[i] : 0) + y0(a, u)[i] + y0(b, w)[i]),
      pt = box(0.36, 0.07, 0.56, pad, en(0.235, t, dt + 0.036, n), 0.03),
      pm = box(0.4, 0.07, 0.4, pad, en(0.2, tm, dm + 0.036, nm), 0.03),
      z1 = k.elL[2] + 0.02,
      ye = k.elL[1] - 0.052;
    pt.rotation.x = Math.atan2(-t[1], t[2]);
    pm.rotation.x = -cae;
    const g = G(
      pt,
      pm,
      beam(
        en(0.44, t, dt + 0.1, n),
        en(-0.02, t, dt + 0.1, n),
        0.07,
        0.05,
        frameM,
      ),
      beam(
        en(0.0, tm, dm + 0.1, nm),
        en(0.4, tm, dm + 0.1, nm),
        0.07,
        0.05,
        frameM,
      ),
      beam([0, 0.03, 0.3], en(0.3, t, dt + 0.1, n), 0.07, 0.07, frameM),
      beam([0, 0.03, -0.3], en(0.3, tm, dm + 0.1, nm), 0.07, 0.07, frameM),
      box(0.08, 0.05, 1.0, frameM, [0, 0.025, -0.02]),
      box(0.56, 0.05, 0.08, frameM, [0, 0.025, 0.46]),
      box(0.62, 0.05, 0.08, frameM, [0, 0.025, -0.5]),
      box(0.64, 0.045, 0.05, frameM, [0, ye - 0.047, z1]),
      beam([0, 0.03, z1], [0, ye - 0.05, z1], 0.06, 0.06, frameM),
      beam(
        [-0.33, 0.03, -0.5],
        [-0.33, k.eje[1], k.eje[2]],
        0.06,
        0.06,
        frameM,
      ),
      box(0.36, 0.05, 0.06, frameM, [-0.17, 0.025, -0.5]),
      cyl(0.045, 0.1, green, [-0.33, k.eje[1], k.eje[2]], "x"),
    );
    for (const s of [-1, 1]) {
      const m = s > 0 ? k.manoL : k.manoR,
        x = s * k.elL[0];
      g.add(
        box(0.115, 0.05, 0.2, pad, [x, ye, k.elL[2] + 0.03], 0.02),
        beam(
          [x, ye - 0.045, z1],
          [m[0], ye - 0.045, m[2]],
          0.04,
          0.035,
          frameM,
        ),
        cyl(0.0165, 0.15, rubber, m, "y"),
        cyl(0.0125, m[1] - ye + 0.05, steel, [
          m[0],
          (m[1] + ye) / 2 - 0.03,
          m[2],
        ]),
        mesh(new THREE.SphereGeometry(0.021, 20, 16), green, [
          m[0],
          m[1] + 0.085,
          m[2],
        ]),
      );
    }
    // brazo de la máquina: gira en el eje de la rodilla y empuja con el rodillo.
    // Va del lado que no trabaja, para que no tape la pierna.
    const largo = Math.hypot(k.rodillo[1] - k.eje[1], k.rodillo[2] - k.eje[2]),
      d = plate(0.13, 0.04, dark),
      brazo = G(
        beam([-0.33, 0, -0.16], [-0.33, 0, largo], 0.035, 0.05, frameM),
        cyl(0.014, 0.6, steel, [-0.05, 0, largo], "x"),
        cyl(0.046, 0.46, rubber, [0, 0, largo], "x"),
        cyl(0.038, 0.012, green, [0.236, 0, largo], "x"),
        cyl(0.02, 0.13, steel, [-0.4, 0, -0.13], "x"),
        d,
      );
    d.position.set(-0.41, 0, -0.13);
    brazo.position.set(0, k.eje[1], k.eje[2]);
    g.add(brazo);
    return {
      g,
      up: (q) => {
        brazo.rotation.x = -Math.atan2(
          q.rodillo[1] - q.eje[1],
          q.rodillo[2] - q.eje[2],
        );
      },
    };
  },
  aduccion(K, lado = -1) {
    // lado: de qué costado del muslo va la almohadilla (-1 adentro, 1 afuera)
    const k = K[0],
      sy = k.seatY,
      g = asientoConPesas(k);
    const brazos = [];
    for (const s of [-1, 1]) {
      const m = s > 0 ? k.manoL : k.manoR,
        c = s > 0 ? k.hipL : k.hipR,
        r = s > 0 ? k.kneeL : k.kneeR,
        a = s > 0 ? k.ankL : k.ankR,
        largo = Math.hypot(r[0] - c[0], r[2] - c[2]),
        pie = Math.hypot(a[0] - c[0], a[2] - c[2]),
        // en el brazo, z va por el muslo; el origen es la cadera, que es donde gira
        x = s * lado * (lado < 0 ? 0.103 : 0.094),
        y = a[1] - c[1] - 0.0885,
        b = G(
          box(0.05, 0.17, 0.2, pad, [x, 0.0, largo - 0.075], 0.022),
          box(0.022, 0.12, 0.15, frameM, [
            x + s * lado * 0.034,
            -0.01,
            largo - 0.075,
          ]),
          beam(
            [x + s * lado * 0.034, 0.02, largo - 0.11],
            [x + s * lado * 0.034, -0.21, largo - 0.11],
            0.03,
            0.045,
            frameM,
          ),
          beam(
            [0, -0.21, 0.02],
            [x + s * lado * 0.034, -0.21, largo - 0.1],
            0.045,
            0.045,
            frameM,
          ),
          beam(
            [0, -0.21, largo - 0.12],
            [0, y - 0.005, pie - 0.092],
            0.04,
            0.03,
            frameM,
          ),
          box(0.12, 0.022, 0.29, dark, [0, y, pie + 0.075]),
          box(0.12, 0.012, 0.02, green, [0, y + 0.012, pie + 0.21], 0.004),
        );
      b.position.set(c[0], c[1], c[2]);
      brazos.push([b, s]);
      g.add(
        b,
        cyl(0.04, 0.06, green, [c[0], c[1] - 0.21, c[2]]),
        cyl(0.0165, 0.17, rubber, m, "z"),
        mesh(new THREE.SphereGeometry(0.021, 20, 16), green, [
          m[0],
          m[1],
          m[2] + 0.095,
        ]),
        beam(
          [m[0], m[1], m[2] - 0.085],
          [m[0], sy - 0.1, m[2] - 0.1],
          0.03,
          0.03,
          frameM,
        ),
        beam(
          [m[0], sy - 0.1, m[2] - 0.1],
          [0, sy - 0.1, m[2] - 0.1],
          0.035,
          0.035,
          frameM,
        ),
      );
    }
    return {
      g,
      up: (q) => {
        for (const [b, s] of brazos)
          b.rotation.y = (s * q.abre * Math.PI) / 180;
      },
    };
  },
  abduccion(K) {
    return GEAR.aduccion(K, 1);
  },
  talones(K) {
    const k = K[0],
      sy = k.seatY,
      [, ya, za] = k.apoyo,
      piv = [0, 0.4, za + 0.36],
      g = G(
        box(0.38, 0.075, 0.36, pad, [0, sy - 0.0375, 0.02], 0.03),
        beam([0, sy - 0.07, 0.0], [0, 0.03, 0.0], 0.075, 0.075, frameM),
        box(0.08, 0.05, piv[2] + 0.2, frameM, [0, 0.025, piv[2] / 2]),
        box(0.56, 0.05, 0.08, frameM, [0, 0.025, -0.12]),
        box(0.56, 0.05, 0.08, frameM, [0, 0.025, piv[2]]),
        // apoyo redondo: el pie gira encima sin despegarse
        cyl(0.045, 0.5, rubber, [0, ya - 0.045, za], "x"),
        cyl(0.036, 0.52, green, [0, ya - 0.045, za], "x"),
        beam([0, 0.03, piv[2]], piv, 0.06, 0.06, frameM),
        cyl(0.04, 0.12, green, piv, "x"),
      );
    for (const s of [-1, 1])
      g.add(
        beam(
          [s * 0.17, 0.03, za],
          [s * 0.17, ya - 0.06, za],
          0.045,
          0.045,
          frameM,
        ),
      );
    g.add(box(0.4, 0.05, 0.06, frameM, [0, 0.025, za]));
    // la palanca sale de la almohadilla, pasa entre las rodillas y gira adelante
    const tapa = G(
        cyl(0.052, 0.5, pad, [0, 0, 0], "x"),
        cyl(0.04, 0.515, green, [0, 0, 0], "x"),
        cyl(0.0165, 0.4, rubber, [0, 0.06, 0.125], "x"),
        beam([0, 0, 0], [0, 0.06, 0.125], 0.04, 0.035, frameM),
      ),
      palanca = new THREE.Group();
    g.add(tapa, palanca);
    const d = [-1, 1].map((s) => {
      const p = plate(0.15, 0.046, dark);
      p.userData.x = s * 0.085;
      return p;
    });
    const eje = cyl(0.02, 0.32, steel, [0, 0, 0], "x");
    g.add(...d, eje);
    return {
      g,
      up: (q) => {
        const a = q.alm;
        tapa.position.set(...a);
        const codo = [0, a[1] + 0.02, a[2] + 0.3],
          m = codo.map((v, i) => v * 0.45 + piv[i] * 0.55);
        palanca.clear();
        palanca.add(
          beam(a, codo, 0.045, 0.05, frameM),
          beam(codo, piv, 0.045, 0.05, frameM),
          mesh(new THREE.SphereGeometry(0.031, 20, 16), frameM, codo),
        );
        eje.position.set(...m);
        for (const p of d) p.position.set(p.userData.x, m[1], m[2]);
      },
    };
  },
  inclinado(K) {
    const m = GEAR.lateral(K);
    return { g: G(bancoRegulable(K[0]), m.g), up: m.up };
  },
  arnold(K) {
    return GEAR.inclinado(K);
  },
  aperturas(K) {
    const lados = [1, -1].map((s) => {
        const [x, y, z] = K[0].polea,
          polea = [s * x, y, z];
        return {
          c: s > 0 ? "manL" : "manR",
          t: torre(polea, (-s * Math.PI) / 2),
          m: manija(polea),
          l0: dist(K[0][s > 0 ? "manL" : "manR"][0], polea),
        };
      }),
      g = G(...lados.flatMap(({ t, m }) => [t.g, m.g]));
    return {
      g,
      up: (k) => {
        for (const { c, t, m, l0 } of lados)
          t.tirar(0.05 + Math.max(0, m.up(k[c]) - l0));
      },
    };
  },
  latpolea(K) {
    const polea = K[0].polea,
      t = torre(polea, -Math.PI / 2),
      m = manija(polea),
      h = [0.55, 1.16, 0.2],
      l0 = dist(K[0].man[0], polea);
    const g = G(
      t.g,
      m.g,
      cyl(0.016, 0.22, rubber, h),
      ...[-1, 1].map((s) =>
        beam(
          [h[0], h[1] + s * 0.115, h[2]],
          [0.72, h[1] + s * 0.115, 0.25],
          0.03,
          0.03,
          frameM,
        ),
      ),
    );
    return { g, up: (k) => t.tirar(0.05 + Math.max(0, m.up(k.man) - l0)) };
  },
  frances(K) {
    // Barra Z: donde van las manos (x = 15 cm) quiebra 24°, igual que en jueves.py
    const medio = [
        [0, -0.004],
        [0.05, -0.003],
        [0.104, 0.0205],
        [0.15, 0],
        [0.196, -0.0205],
        [0.25, 0.003],
        [0.3, 0],
        [0.36, 0],
      ],
      eje = new THREE.CatmullRomCurve3(
        [
          ...medio
            .slice(1)
            .reverse()
            .map(([x, u]) => [-x, u]),
          ...medio,
        ].map(([x, u]) => new THREE.Vector3(x, 0, -u)),
      ),
      b = G(mesh(new THREE.TubeGeometry(eje, 160, 0.0135, 16), steel));
    for (const s of [-1, 1]) {
      const d = plate(0.13, 0.036, dark);
      d.position.x = s * 0.4;
      b.add(
        d,
        cyl(0.028, 0.02, steel, [s * 0.365, 0, 0], "x"),
        cyl(0.0235, 0.18, steel, [s * 0.45, 0, 0], "x"),
        cyl(0.034, 0.028, green, [s * 0.438, 0, 0], "x"),
      );
    }
    return {
      g: G(...bancoPlano(K[0].backY, 0.46), b),
      up: (k) => {
        b.position.set(...k.bar);
        b.rotation.x = -k.giro;
      },
    };
  },
  jalontri(K) {
    return conCuerda(K, 1);
  },
  jalonv(K) {
    const { polea, seatY: sy, muslo } = K[0],
      zp = 0.9, // dónde está parada la torre: las rodillas quedan antes
      t = torre(polea, Math.PI, polea[1] + 0.12, zp - polea[2] - 0.1),
      cable = tensor(0.0055, steel),
      l0 = dist(K[0].man, polea),
      // el agarre en V: dos puños paralelos que se juntan arriba, en el gancho
      b = G(
        cyl(0.019, 0.045, green, [0, 0.148, 0]),
        box(0.05, 0.022, 0.05, steel, [0, 0.122, 0], 0.006),
      );
    for (const s of [-1, 1]) {
      b.add(
        cyl(0.0165, 0.128, rubber, [s * 0.072, 0, 0], "z"),
        cyl(0.0125, 0.17, steel, [s * 0.072, 0, 0], "z"),
      );
      for (const z of [-0.078, 0.078])
        b.add(tube([s * 0.072, 0, z], [s * 0.012, 0.122, 0], 0.0075, steel));
    }
    const ya = muslo + 0.05;
    return {
      g: G(
        t.g,
        cable,
        b,
        box(0.36, 0.075, 0.38, pad, [0, sy - 0.0375, -0.02], 0.03),
        beam([0, sy - 0.07, 0], [0, 0.03, 0], 0.075, 0.075, frameM),
        box(0.08, 0.05, zp + 0.1, frameM, [0, 0.025, zp / 2 - 0.05]),
        box(0.5, 0.05, 0.08, frameM, [0, 0.025, -0.1]),
        // las almohadillas que traban los muslos
        cyl(0.05, 0.5, pad, [0, ya, 0.27], "x"),
        cyl(0.036, 0.515, green, [0, ya, 0.27], "x"),
        beam([0, ya, 0.27], [0, ya, zp], 0.045, 0.05, frameM),
      ),
      up: (k) => {
        const l = dist(k.man, polea),
          hacia = (d) => k.man.map((v, i) => v + k.sube[i] * d);
        b.position.set(...k.man);
        b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(k.sube));
        cable.poner(hacia(0.16), hacia(l - 0.045));
        t.tirar(0.05 + Math.max(0, l - l0));
      },
    };
  },
  remopecho(K) {
    const k = K[0],
      a = (k.cae * Math.PI) / 180,
      t = [0, Math.cos(a), Math.sin(a)], // de la cadera a la cabeza
      c = [0, -Math.sin(a), Math.cos(a)], // hacia donde mira el pecho
      m = k.hip[1] * t[1] + k.hip[2] * t[2],
      // el cuerpo respira un poco con el tirón: manda la pose en que más se acerca
      pecho = Math.max(...K.map((q) => q.pecho)) + 0.008,
      en = (l, n) => t.map((v, i) => v * (m + l) + c[i] * (pecho + n)),
      ap = box(0.27, 0.62, 0.07, pad, en(0.27, 0.034), 0.03),
      arriba = en(0.4, 0.1),
      abajo = en(0.0, 0.1),
      b = GEAR.lateral(K);
    ap.rotation.x = a;
    return {
      g: G(
        b.g,
        ap,
        beam(en(-0.06, 0.09), en(0.5, 0.09), 0.07, 0.045, frameM),
        beam(arriba, [0, 0.04, arriba[2] + 0.12], 0.065, 0.065, frameM),
        beam(abajo, [0, 0.04, abajo[2] - 0.02], 0.055, 0.055, frameM),
        cyl(0.024, 0.1, green, en(0.3, 0.1), "x"),
        box(0.075, 0.05, arriba[2] - abajo[2] + 0.2, frameM, [
          0,
          0.03,
          (arriba[2] + abajo[2]) / 2 + 0.05,
        ]),
        box(0.5, 0.05, 0.075, frameM, [0, 0.025, arriba[2] + 0.12]),
        box(0.4, 0.05, 0.075, frameM, [0, 0.025, abajo[2] - 0.02]),
      ),
      up: b.up,
    };
  },
  pullover(K) {
    // las palmas empujan el disco de arriba desde abajo; el mango pasa entre los pulgares
    const b = G(cyl(0.0155, 0.18, steel, [0, -0.057, 0]));
    for (const y of [0.05, -0.164])
      b.add(
        cyl(0.078, 0.08, dark, [0, y, 0]),
        cyl(0.083, 0.026, rubber, [0, y, 0]),
        cyl(0.05, 0.086, green, [0, y, 0]),
        cyl(0.045, 0.088, dark, [0, y, 0]),
      );
    return {
      g: G(...bancoPlano(K[0].backY, 0.46), b),
      up: (k) => {
        b.position.set(...k.man);
        b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(k.pesa));
      },
    };
  },
  facepull(K) {
    return conCuerda(K, -1);
  },
  curlcable(K) {
    const polea = K[0].polea,
      t = torre(polea, Math.PI),
      cable = tensor(0.0055, steel),
      gancho = tensor(0.012, steel),
      l0 = dist(K[0].bar, polea),
      b = G(
        cyl(0.0135, 0.62, steel, [0, 0, 0], "x"),
        cyl(0.021, 0.05, frameM, [0, 0, 0], "x"),
      );
    for (const s of [-1, 1])
      b.add(cyl(0.021, 0.022, green, [s * 0.315, 0, 0], "x"));
    return {
      g: G(t.g, cable, gancho, b),
      up: (k) => {
        const l = dist(k.bar, polea),
          hacia = (d) => k.bar.map((v, i) => v + ((polea[i] - v) * d) / l);
        b.position.set(...k.bar);
        gancho.poner(k.bar, hacia(0.075));
        cable.poner(hacia(0.07), hacia(l - 0.045));
        t.tirar(0.05 + Math.max(0, l - l0));
      },
    };
  },
  cruzado(K) {
    return GEAR.lateral(K);
  },
  puente(K) {
    const b = G(
      // discos chicos: los grandes tapan la cadera, que es lo que hay que mirar
      barbell(false, 0.155),
      cyl(0.043, 0.36, rubber, [0, 0, 0], "x"),
      cyl(0.044, 0.02, green, [0.174, 0, 0], "x"),
      cyl(0.044, 0.02, green, [-0.174, 0, 0], "x"),
    );
    return {
      g: G(b, colchoneta(0.66, 1.2, [0, -0.38])),
      up: (k) => b.position.set(...k.bar),
    };
  },
  stepup(K) {
    const y = K[0].cajon,
      m = GEAR.lateral(K);
    return {
      g: G(
        m.g,
        box(0.62, y - 0.02, 0.42, dark, [0, (y - 0.02) / 2, 0.44], 0.01),
        box(0.64, 0.02, 0.44, rubber, [0, y - 0.01, 0.44], 0.008),
        box(0.625, 0.022, 0.425, green, [0, y - 0.05, 0.44], 0.004),
      ),
      up: m.up,
    };
  },
  curlsentado(K) {
    const k = K[0],
      sy = k.seatY,
      [, ey, ez] = k.eje,
      x = -0.33, // el brazo va del lado que no se ve
      my = k.muslo + 0.05,
      mz = 0.335,
      g = asientoConPesas(k, 0.2);
    g.add(
      // rodillo de arriba: traba los muslos contra el asiento
      cyl(0.052, 0.44, pad, [0, my, mz], "x"),
      cyl(0.04, 0.455, green, [0, my, mz], "x"),
      cyl(0.014, 0.62, steel, [-0.06, my, mz], "x"),
      beam(
        [x - 0.03, my, mz],
        [x - 0.03, sy - 0.1, mz - 0.1],
        0.045,
        0.045,
        frameM,
      ),
      beam(
        [x - 0.03, sy - 0.1, 0.02],
        [x - 0.03, ey, ez],
        0.055,
        0.055,
        frameM,
      ),
      box(0.4, 0.05, 0.055, frameM, [x / 2 - 0.02, sy - 0.1, 0.02]),
      beam([x - 0.03, 0.03, ez], [x - 0.03, ey, ez], 0.055, 0.055, frameM),
      box(0.4, 0.05, 0.06, frameM, [x / 2 - 0.02, 0.025, ez - 0.1]),
      cyl(0.045, 0.1, green, [x - 0.03, ey, ez], "x"),
    );
    for (const s of [-1, 1]) {
      const m = s > 0 ? k.manoL : k.manoR;
      g.add(
        cyl(0.0165, 0.17, rubber, m, "z"),
        mesh(new THREE.SphereGeometry(0.021, 20, 16), green, [
          m[0],
          m[1],
          m[2] + 0.095,
        ]),
        beam(
          [m[0], m[1], m[2] - 0.085],
          [m[0], sy - 0.1, m[2] - 0.1],
          0.03,
          0.03,
          frameM,
        ),
        beam(
          [m[0], sy - 0.1, m[2] - 0.1],
          [0, sy - 0.1, m[2] - 0.1],
          0.035,
          0.035,
          frameM,
        ),
      );
    }
    // el brazo gira en el eje de la rodilla y lleva el rodillo por detrás del tobillo
    const largo = Math.hypot(k.rodillo[1] - ey, k.rodillo[2] - ez),
      brazo = G(
        beam([x, 0, -0.06], [x, 0, largo], 0.03, 0.05, frameM),
        cyl(0.014, 0.6, steel, [-0.05, 0, largo], "x"),
        cyl(0.046, 0.46, rubber, [0, 0, largo], "x"),
        cyl(0.038, 0.012, green, [0.236, 0, largo], "x"),
      );
    brazo.position.set(0, ey, ez);
    g.add(brazo);
    return {
      g,
      up: (q) => {
        brazo.rotation.x = -Math.atan2(
          q.rodillo[1] - q.eje[1],
          q.rodillo[2] - q.eje[2],
        );
      },
    };
  },
  talonhack(K) {
    return GEAR.hack(K);
  },
  plancha() {
    return { g: colchoneta(0.8, 1.95, [0.12, 0.78]), up() {} };
  },
  hiperlateral(K) {
    const k = K[0],
      n = k.sale,
      t = k.sube,
      s = k.planta,
      punto = (v) => v[1] * n[1] + v[2] * n[2],
      largo = (v) => v[1] * t[1] + v[2] * t[2],
      // a: metros desde la plataforma hacia la cabeza; b: altura sobre la línea de los pies
      en = (a, b, x = 0) => [
        x,
        s[1] + t[1] * a + n[1] * b,
        s[2] + t[2] * a + n[2] * b,
      ],
      gira = Math.atan2(-t[1], t[2]),
      pieza = (o) => ((o.rotation.x = gira), o),
      ac = largo(k.apoyo) - largo(s), // la almohadilla, a la altura de la cadera
      bc = k.cadera - punto(s),
      bt = k.tobillos - punto(s) + 0.05,
      viga = -0.27, // el caño largo, por debajo de las piernas
      db = dumbbell(),
      a = en(ac + 0.02, viga),
      b = en(0.02, viga),
      zf = a[2] + 0.13,
      zb = b[2] - 0.02,
      g = G(
        db,
        pieza(box(0.4, 0.13, 0.27, pad, en(ac - 0.035, bc - 0.065), 0.045)),
        pieza(box(0.3, 0.02, 0.2, frameM, en(ac - 0.035, bc - 0.14))),
        beam(en(ac - 0.035, viga), en(ac - 0.035, bc - 0.13), 0.06, 0.06, frameM),
        beam(b, a, 0.07, 0.06, frameM),
        // plataforma: las suelas apoyan de lleno, perpendicular a las piernas
        pieza(box(0.56, 0.36, 0.022, dark, en(-0.012, -0.02, 0.01), 0.008)),
        pieza(box(0.565, 0.012, 0.024, green, en(-0.012, 0.155, 0.01), 0.004)),
        beam(en(-0.03, -0.18), en(-0.03, viga), 0.06, 0.05, frameM),
        // rodillos que traban los tobillos, colgados de un brazo que sale por el costado
        cyl(0.05, 0.46, pad, en(0.235, bt, -0.02), "x"),
        cyl(0.051, 0.012, green, en(0.235, bt, 0.205), "x"),
        cyl(0.014, 0.56, steel, en(0.235, bt, -0.07), "x"),
        beam(en(0.235, bt, -0.33), en(0.235, viga, -0.33), 0.045, 0.045, frameM),
        box(0.33, 0.05, 0.05, frameM, en(0.235, viga, -0.17)),
        cyl(0.022, 0.09, green, en(0.33, viga), "x"),
        // patas
        beam([0, 0.03, zf], a, 0.065, 0.065, frameM),
        beam([0, 0.03, zb], b, 0.065, 0.065, frameM),
        box(0.075, 0.05, zf - zb, frameM, [0, 0.025, (zf + zb) / 2]),
        box(0.56, 0.05, 0.075, frameM, [0, 0.025, zf]),
        box(0.66, 0.05, 0.075, frameM, [0, 0.025, zb]),
      );
    return {
      g,
      up: (q) => {
        db.position.set(...q.dbR[0]);
        db.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          V3(q.dbR[1]).normalize(),
        );
      },
    };
  },
  arrastre() {
    // sin colchoneta: la pesa tiene que deslizar sobre el piso
    const p = pesaRusa();
    return { g: G(p), up: p.poner };
  },
  lenador() {
    const p = pesaRusa();
    return { g: G(p, colchoneta(0.62, 0.8, [-0.06, -0.2])), up: p.poner };
  },
  deadbug() {
    return { g: colchoneta(0.66, 1.85, [0, -0.02]), up() {} };
  },
  vuelta() {
    const p = pesaRusa();
    return { g: G(p, colchoneta(0.66, 0.8, [0, -0.2])), up: p.poner };
  },
  plancha_frente() {
    return { g: colchoneta(0.66, 1.95, [0, -0.22]), up() {} };
  },
};

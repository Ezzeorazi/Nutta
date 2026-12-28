// Guías que se dibujan encima del 3D: ángulos, líneas y etiquetas.
const V = "#4ade80",
  R = "#ff5d5d",
  W = "#ffffff";
const add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s),
  sub = (a, b) => a.map((x, i) => x - b[i]),
  len = (a) => Math.hypot(...a),
  nz = (a) => {
    const l = len(a) || 1;
    return a.map((x) => x / l);
  },
  mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
const cl = (x) => Math.min(1, Math.max(0, x));
const ln = (p, a, b, c, w = 1, d = "", g = 7) => {
  const A = p(a),
    B = p(b),
    e = [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w];
  return `<line x1="${A[0]}" y1="${A[1]}" x2="${e[0]}" y2="${e[1]}" stroke="#04140a" stroke-opacity=".55" stroke-width="${g + 6}" stroke-linecap="round" ${d && `stroke-dasharray="${d}"`}/><line x1="${A[0]}" y1="${A[1]}" x2="${e[0]}" y2="${e[1]}" stroke="${c}" stroke-width="${g}" stroke-linecap="round" ${d && `stroke-dasharray="${d}"`}/>`;
};
const dot = (p, a, c, w = 1, r = 13) => {
  const A = p(a);
  return `<circle cx="${A[0]}" cy="${A[1]}" r="${r * w}" fill="${c}" stroke="#04140a" stroke-opacity=".6" stroke-width="4"/>`;
};
const tag = (
  xy,
  t,
  c,
  w,
  { dx = 0, dy = 0, an = "middle", lead = true } = {},
) => {
  const n = t.length,
    wd = n * 25.5 + 52,
    x = Math.min(
      1080 - 36 - wd,
      Math.max(
        36,
        xy[0] + dx - (an == "middle" ? wd / 2 : an == "end" ? wd : 0),
      ),
    ),
    y = xy[1] + dy - 38,
    o = cl(w * 1.6 - 0.5);
  return `<g opacity="${o}">${lead && (dx || dy) ? `<line x1="${xy[0]}" y1="${xy[1]}" x2="${x + wd / 2}" y2="${y + 38}" stroke="${c}" stroke-width="4" stroke-opacity=".8"/>` : ""}<rect x="${x}" y="${y}" width="${wd}" height="76" rx="38" fill="#08110cf2" stroke="${c}" stroke-width="4"/><text x="${x + wd / 2}" y="${y + 53}" text-anchor="middle" font-family="Geist" font-weight="700" font-size="43" fill="${c == R ? "#ff9a9a" : "#eafff1"}">${t}</text></g>`;
};
function arc(p, o, a, b, r, c, w, fill = true) {
  a = nz(a);
  b = nz(b);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    th = Math.acos(Math.max(-1, Math.min(1, d))),
    e = nz(b.map((x, i) => x - a[i] * d)),
    pt = (u) =>
      add(
        o,
        a.map((x, i) => x * Math.cos(u) + e[i] * Math.sin(u)),
        r,
      );
  let s = "";
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const q = p(pt((th * w * i) / N));
    s += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
  }
  const O = p(o);
  return {
    s:
      (fill
        ? `<path d="${s}L${O[0]} ${O[1]}Z" fill="${c}" fill-opacity=".26"/>`
        : "") +
      `<path d="${s}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
    m: p(pt(th * 0.5)),
    deg: th * 57.2958,
  };
}
/** Flecha recta entre dos puntos del espacio. */
function flecha(p, a, b, c, w) {
  const A = p(a),
    B = p(b);
  return curva(A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], B, c, w);
}
/** Flecha curva, ya en pantalla: de A a B pasando cerca de C. */
function curva(A, C, B, c, w) {
  const d = nz([B[0] - C[0], B[1] - C[1]]),
    n = [-d[1], d[0]],
    l = 30,
    pt = (s) =>
      `${B[0] - d[0] * l + n[0] * l * 0.8 * s} ${B[1] - d[1] * l + n[1] * l * 0.8 * s}`,
    q = `M${A[0]} ${A[1]}Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`,
    t = (col, g, o) =>
      `<g fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"><path d="${q}" pathLength="1" stroke-dasharray="${w} 1"/>${w > 0.95 ? `<path d="M${pt(1)}L${B[0]} ${B[1]}L${pt(-1)}"/>` : ""}</g>`;
  return t("#04140a", 17, 0.55) + t(c, 11, 1);
}
/** Línea de la espalda contra la horizontal que pasa por la cadera. */
function espalda(p, k, w, l) {
  const h = k.hip,
    t = nz(sub(k.neck, h)),
    e = add(h, t, l);
  return (
    ln(p, h, add(h, [0, 0, 1], l), W, w, "2 18", 6) +
    ln(p, h, e, V, w, "", 10) +
    dot(p, h, V, w) +
    dot(p, e, V, w)
  );
}
/** Recorrido completo de una pieza, punto por punto, con la punta de flecha al llegar. */
function traza(p, puntos, c, w, { punteada = false } = {}) {
  const q = puntos.map(p),
    n = Math.max(2, Math.round(w * q.length)),
    s = q
      .slice(0, n)
      .map((x, i) => (i ? "L" : "M") + x[0].toFixed(1) + " " + x[1].toFixed(1))
      .join(""),
    linea = (col, g, o) =>
      `<path d="${s}" fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"${punteada ? ' stroke-dasharray="2 20"' : ""}/>`;
  let punta = "";
  if (!punteada && n == q.length) {
    const B = q[n - 1],
      d = nz(sub(B, q[n - 4])),
      e = (k) =>
        `${B[0] - d[0] * 30 - d[1] * 24 * k} ${B[1] - d[1] * 30 + d[0] * 24 * k}`;
    punta = `<path d="M${e(1)}L${B[0]} ${B[1]}L${e(-1)}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return linea("#04140a", 17, 0.45) + linea(c, 10, 1) + punta;
}
export const MARCAS = {
  banca1({ k, w, proj: p }) {
    return (
      ln(
        p,
        [0.395, k.bar[1] + 0.0, k.bar[2]],
        [-0.395, k.bar[1], k.bar[2]],
        V,
        w,
      ) +
      dot(p, [0.395, k.bar[1], k.bar[2]], V, w) +
      dot(p, [-0.395, k.bar[1], k.bar[2]], V, w) +
      tag(p([0, k.bar[1], k.bar[2]]), "Agarre", V, w, { dy: -92 })
    );
  },
  banca2({ k, w, proj: p }) {
    let s = "";
    const f = [0, 0, 1];
    for (const [sh, el, sg] of [
      [k.shL, k.elL, 1],
      [k.shR, k.elR, -1],
    ]) {
      const d = nz(sub(el, sh)),
        e = add(sh, d, 0.3);
      s += ln(p, sh, add(sh, f, 0.36), W, w, "2 18", 6);
      if (sg > 0) {
        const x = add(sh, [sg, 0, 0], 0.31);
        s +=
          ln(p, sh, x, R, w, "2 18", 7) +
          tag(p(x), "90°  ✕", R, w, { dy: -88, lead: false });
      }
      const h = arc(p, sh, f, [d[0], 0, d[2]], 0.19, V, w);
      s +=
        h.s + ln(p, sh, e, V, w, "", 10) + dot(p, sh, V, w) + dot(p, e, V, w);
      if (sg < 0) s += tag(h.m, "45-60°", V, w, { dx: -150, dy: 150 });
    }
    return s;
  },
  maquina1({ k, w, proj: p }) {
    const y = k.handle[1],
      a = [k.handle[0] + 0.02, y, k.handle[2]],
      b = [0, y, k.sh[2] + 0.16];
    return (
      ln(p, a, b, V, w) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(a), "Mitad del pecho", V, w, { dx: 120, dy: 150 })
    );
  },
  maquina2({ k, w, proj: p }) {
    let s = "";
    const y = k.shL[1];
    s += ln(p, [-0.52, y, k.shL[2]], [0.52, y, k.shL[2]], W, w, "2 18", 6);
    for (const [sh, el] of [
      [k.shL, k.elL],
      [k.shR, k.elR],
    ])
      s +=
        ln(p, sh, el, V, w, "", 10) + dot(p, sh, W, w, 11) + dot(p, el, V, w);
    return (
      s +
      tag(p(k.elR), "Codo más abajo", V, w, { dx: 60, dy: 150 }) +
      tag(p([0.3, y, k.shL[2]]), "Línea del hombro", W, w, {
        dx: -60,
        dy: -190,
      })
    );
  },
  militar1({ k, w, proj: p }) {
    const b = k.hip;
    const A = [0, b[1] - 0.02, b[2] - 0.02],
      B = [0, k.neck[1], k.neck[2] - 0.02];
    return (
      ln(p, A, B, V, w, "", 9) +
      dot(p, A, V, w) +
      dot(p, B, V, w) +
      tag(p(mid(A, B)), "Espalda neutra", V, w, { dx: 220, dy: 20 })
    );
  },
  militar2({ k, w, proj: p }) {
    let s = "";
    for (const [el, wr] of [
      [k.elL, k.wrL],
      [k.elR, k.wrR],
    ]) {
      const t = [wr[0], k.bar[1], wr[2]];
      s +=
        ln(
          p,
          [el[0], el[1] - 0.12, el[2]],
          [el[0], k.bar[1] + 0.16, el[2]],
          W,
          w,
          "2 18",
          6,
        ) +
        ln(p, el, t, V, w, "", 11) +
        dot(p, el, V, w) +
        dot(p, t, V, w);
    }
    return s + tag(p(k.elR), "Codo bajo la barra", V, w, { dx: 110, dy: 140 });
  },
  fondos1({ k, w, proj: p }) {
    const h = k.hip,
      t = nz(sub(k.neck, h)),
      u = [0, 1, 0],
      e = add(h, t, 0.6);
    const a = arc(p, h, u, t, 0.36, V, w);
    return (
      ln(p, h, add(h, u, 0.62), W, w, "2 18", 6) +
      a.s +
      ln(p, h, e, V, w, "", 10) +
      dot(p, h, V, w) +
      dot(p, e, V, w) +
      tag(a.m, "30°", V, w, { dx: 150, dy: -70 })
    );
  },
  fondos2({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el] of [
      [k.shL, k.elL],
      [k.shR, k.elR],
    ])
      s += ln(p, sh, el, V, w, "", 11) + dot(p, sh, V, w) + dot(p, el, V, w);
    return s + tag(p(k.elL), "Codo en diagonal", V, w, { dx: -40, dy: -140 });
  },
  lateral1({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el, wr] of [
      [k.shL, k.elL, k.wrL],
      [k.shR, k.elR, k.wrR],
    ])
      s +=
        ln(p, sh, el, V, w, "", 9) +
        ln(p, el, wr, V, w, "", 9) +
        dot(p, sh, V, w, 11) +
        dot(p, el, V, w) +
        dot(p, wr, V, w, 11);
    return s + tag(p(k.elL), "Codo a 10-20°", V, w, { dx: 120, dy: -150 });
  },
  lateral2({ k, w, proj: p }) {
    const y = (k.shL[1] + k.shR[1]) / 2,
      z = k.shL[2];
    let s = ln(p, [-0.8, y, z], [0.8, y, z], W, w, "2 18", 6);
    for (const e of [k.elL, k.elR]) s += dot(p, e, V, w, 17);
    return (
      s +
      tag(p([-0.42, y, z]), "Altura del hombro", W, w, { dy: -290 }) +
      tag(p(k.elL), "Codo", V, w, { dy: 120 })
    );
  },
  rueda1({ k, w, proj: p }) {
    const h = k.hip,
      a = add(h, [0, 0.03, -0.1]),
      A = p(a),
      q = p(add(h, [0, -0.17, -0.02]));
    return (
      `<path d="M${A[0] + 40} ${A[1] - 30} C ${A[0] + 130} ${A[1] + 30}, ${A[0] + 110} ${A[1] + 150}, ${q[0] + 40} ${q[1] + 20}" fill="none" stroke="${V}" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="${w} 1"/>` +
      (w > 0.95
        ? `<path d="M${q[0] + 72} ${q[1] - 18} L${q[0] + 34} ${q[1] + 24} L${q[0] + 88} ${q[1] + 42}" fill="none" stroke="${V}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
        : "") +
      tag(A, "Cola adentro", V, w, { dx: 60, dy: -130, lead: false })
    );
  },
  rueda2({ k, w, proj: p }) {
    const a = add(k.hip, [0, 0.02, 0.05]),
      b = add(k.chest, [0, 0.045, 0]);
    return (
      ln(p, k.wrL, k.shL, V, w, "", 9) +
      dot(p, k.wrL, V, w) +
      dot(p, k.shL, V, w) +
      ln(p, a, b, V, w, "", 9) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(mid(a, b)), "Sin arquear", V, w, { dy: -150 })
    );
  },
  pendlay1({ k, w, proj: p }) {
    return (
      espalda(p, k, w, 0.62) +
      tag(p(mid(k.hip, k.neck)), "Paralelo al piso", V, w, { dy: -190 })
    );
  },
  pendlay2({ k, w, proj: p }) {
    let s = "";
    for (const e of [k.elL, k.elR])
      s +=
        flecha(p, add(e, [0, 0.05, 0]), add(e, [0, 0.27, 0]), V, w) +
        dot(p, e, V, w);
    return (
      s +
      tag(p(add(k.elR, [0, 0.27, 0])), "Codos al techo", V, w, {
        dx: -40,
        dy: -70,
        lead: false,
      })
    );
  },
  dominadas1({ k, w, proj: p }) {
    let s = "";
    for (const [h, sg] of [
      [k.shL, 1],
      [k.shR, -1],
    ]) {
      const x = h[0] + sg * 0.13;
      s += flecha(
        p,
        [x, h[1] + 0.13, h[2] - 0.08],
        [x, h[1] - 0.1, h[2] - 0.08],
        V,
        w,
      );
    }
    return (
      s +
      tag(
        p([k.shL[0] + 0.13, k.shL[1] - 0.1, k.shL[2] - 0.08]),
        "Hombros abajo",
        V,
        w,
        { dx: -20, dy: 90, lead: false },
      )
    );
  },
  dominadas2({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el] of [
      [k.shL, k.elL],
      [k.shR, k.elR],
    ])
      s +=
        ln(p, sh, el, V, w, "", 10) +
        dot(p, sh, V, w, 11) +
        flecha(p, el, add(el, [0, -0.2, 0]), V, w) +
        dot(p, el, V, w);
    return (
      s +
      tag(p(add(k.elL, [0, -0.2, 0])), "Codos abajo", V, w, {
        dx: -30,
        dy: 80,
        lead: false,
      })
    );
  },
  remot1({ k, w, proj: p }) {
    const h = k.hip,
      t = nz(sub(k.neck, h)),
      f = [0, 0, 1],
      a = arc(p, h, f, t, 0.34, V, w);
    return (
      ln(p, h, add(h, f, 0.62), W, w, "2 18", 6) +
      a.s +
      ln(p, h, add(h, t, 0.62), V, w, "", 10) +
      dot(p, h, V, w) +
      dot(p, add(h, t, 0.62), V, w) +
      tag(p(add(h, [0, 0, 0.62])), "45°", V, w, {
        dx: 90,
        dy: -70,
        lead: false,
      })
    );
  },
  remot2({ k, w, proj: p }) {
    const y = [0, 0.09, -0.09],
      c = add(k.chest, y);
    let s = "";
    for (const sg of [1, -1])
      s +=
        flecha(p, add(c, [sg * 0.2, 0.0, 0]), add(c, [sg * 0.05, 0, 0]), W, w) +
        dot(p, sg > 0 ? k.elL : k.elR, V, w);
    return (
      s +
      tag(p(k.elL), "Codo pegado", V, w, { dx: -30, dy: 150 }) +
      tag(p(c), "Escápulas juntas", W, w, { dx: 190, dy: -250 })
    );
  },
  pajaro1({ k, w, proj: p }) {
    return (
      espalda(p, k, w, 0.62) +
      tag(p(mid(k.hip, k.neck)), "Espalda recta", V, w, { dy: -190 })
    );
  },
  pajaro2({ k, w, proj: p }) {
    const y = (k.shL[1] + k.shR[1]) / 2,
      z = k.shL[2];
    let s = ln(p, [-0.78, y, z], [0.78, y, z], W, w, "2 18", 6);
    for (const e of [k.elL, k.elR]) s += dot(p, e, V, w, 17);
    return (
      s +
      tag(p([0.42, y, z]), "Línea del hombro", W, w, { dx: -20, dy: -240 }) +
      tag(p(k.elR), "Codo", V, w, { dy: 130 })
    );
  },
  predicador1({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.elL, V, w) +
      tag(p(k.elL), "Codo apoyado", V, w, { dx: 90, dy: 190 })
    );
  },
  predicador2({ k, w, proj: p }) {
    const e = k.elL,
      u = [0, 1, 0],
      f = nz(sub(k.wrL, e));
    return (
      ln(p, e, add(e, u, 0.42), W, w, "2 18", 6) +
      arc(p, e, u, f, 0.3, V, w).s +
      ln(p, e, add(e, f, 0.36), V, w, "", 10) +
      dot(p, e, V, w) +
      tag(p(e), "Casi vertical", V, w, { dx: 170, dy: 120 })
    );
  },
  silla1({ k, w, proj: p }) {
    const x = 0.17,
      z = k.backZ + 0.01;
    return (
      ln(p, [x, 1.2, z], [x, 1.62, z], V, w, "", 10) +
      dot(p, [x, 1.2, z], V, w) +
      dot(p, [x, 1.62, z], V, w) +
      tag(p([x, 1.62, z]), "Espalda apoyada", V, w, { dx: 150, dy: -170 }) +
      flecha(
        p,
        add(k.shR, [-0.09, 0.2, 0.06]),
        add(k.shR, [-0.09, 0.0, 0.06]),
        W,
        w,
      )
    );
  },
  silla2({ k, w, proj: p }) {
    const h = add(k.hip, [0.17, -0.03, 0.02]),
      A = p(add(h, [0, -0.17, -0.06])),
      B = p(add(h, [0, 0.06, 0.2])),
      C = p(add(h, [0, -0.2, 0.2]));
    return (
      curva(A, C, B, V, w) +
      tag(A, "Pelvis para arriba", V, w, { dx: 120, dy: 110, lead: false })
    );
  },
  hack1({ k, w, proj: p }) {
    // la línea va por el respaldo, del lado que se ve
    const x = 0.17,
      l = (t) => add(add(k.hombro, k.sube, t), k.sale, k.espalda + 0.02),
      a = l(-0.5),
      b = l(-0.02);
    a[0] = b[0] = x;
    return (
      ln(p, a, b, V, w, "", 10) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(a), "Sin despegarte", V, w, { dx: 130, dy: 170 })
    );
  },
  hack2({ k, w, proj: p }) {
    const a = (k.plat * Math.PI) / 180,
      d = [0, Math.sin(a), Math.cos(a)],
      s = add(k.ankL, [0, -0.095 * Math.cos(a), 0.095 * Math.sin(a)]);
    return (
      ln(p, add(s, d, -0.2), add(s, d, 0.3), W, w, "2 18", 7) +
      ln(p, k.hipL, k.kneeL, V, w, "", 11) +
      dot(p, k.hipL, V, w) +
      dot(p, k.kneeL, V, w) +
      tag(p(mid(k.hipL, k.kneeL)), "Muslo paralelo", V, w, { dx: 20, dy: -200 })
    );
  },
  zancada1({ k, w, proj: p }) {
    const y = 0.012,
      a = [k.ankR[0], y, k.ankR[2] + 0.1],
      b = [k.ankL[0] + 0.12, y, k.ankL[2] + 0.02];
    a[0] = b[0];
    return (
      flecha(p, a, b, V, w) +
      dot(p, a, V, w) +
      tag(p(mid(a, b)), "Paso largo", V, w, { dx: 20, dy: -90, lead: false })
    );
  },
  zancada2({ k, w, proj: p }) {
    const r = k.kneeR,
      a = add(r, [0, 0.02, 0]),
      b = [r[0], 0.0, r[2]];
    return (
      ln(p, k.hipR, r, V, w, "", 9) +
      dot(p, k.hipR, V, w, 11) +
      ln(p, a, b, V, w, "", 9) +
      ln(p, add(b, [0, 0, -0.2]), add(b, [0, 0, 0.2]), W, w, "2 18", 6) +
      dot(p, r, V, w, 17) +
      tag(p(b), "A 5 cm del piso", V, w, { dx: 200, dy: 88 })
    );
  },
  rumano1({ k, w, proj: p }) {
    const h = add(k.hip, [0, 0.0, -0.17]);
    return (
      ln(p, k.hip, k.neck, V, w, "", 10) +
      dot(p, k.hip, V, w) +
      dot(p, k.neck, V, w) +
      flecha(p, h, add(h, [0, 0, -0.26]), V, w) +
      tag(p(add(h, [0, 0, -0.26])), "Cadera atrás", V, w, {
        dx: -40,
        dy: 100,
        lead: false,
      }) +
      tag(p(mid(k.hip, k.neck)), "Espalda recta", W, w, { dx: 110, dy: -210 })
    );
  },
  rumano2({ k, w, proj: p }) {
    // el recorrido de la barra, por el costado de la pierna
    const x = 0.24,
      a = [x, 0.86, k.recta[0]],
      b = [x, 0.3, k.recta[1]];
    return (
      ln(p, a, b, W, w, "2 18", 7) +
      dot(p, [x, k.bar[1], k.bar[2]], V, w, 17) +
      tag(p([x, k.bar[1], k.bar[2]]), "Rozando la pierna", V, w, {
        dx: 60,
        dy: 210,
      })
    );
  },
  curlpierna1({ k, w, proj: p }) {
    const a = add(k.eje, [0.2, 0, 0]),
      b = add(k.eje, [-0.34, 0, 0]);
    return (
      ln(p, b, a, W, w, "2 18", 7) +
      ln(p, k.hipL, k.kneeL, V, w, "", 9) +
      ln(p, k.kneeL, k.ankL, V, w, "", 9) +
      dot(p, k.hipL, V, w, 11) +
      dot(p, k.ankL, V, w, 11) +
      dot(p, k.kneeL, V, w, 19) +
      tag(p(k.kneeL), "Rodilla en el eje", V, w, { dx: 0, dy: 240 })
    );
  },
  curlpierna2({ k, w, proj: p }) {
    const c = add(k.hip, [0.05, 0.13, -0.02]);
    return (
      flecha(p, add(c, [0, 0.3, 0]), c, V, w) +
      tag(p(add(c, [0, 0.3, 0])), "Cadera abajo", V, w, {
        dx: -10,
        dy: -60,
        lead: false,
      })
    );
  },
  aduccion1({ k, w, proj: p }) {
    const c = [0, k.kneeL[1] + 0.03, k.hipL[2] - 0.05],
      h = (q) => {
        const d = sub(q, c);
        return nz([d[0], 0, d[2]]);
      },
      a = h(k.kneeR),
      b = h(k.kneeL),
      f = arc(p, c, a, b, 0.42, V, w);
    return (
      f.s +
      ln(p, c, add(c, a, 0.56), V, w, "", 10) +
      ln(p, c, add(c, b, 0.56), V, w, "", 10) +
      dot(p, c, V, w) +
      tag(f.m, "Que estire", V, w, { dy: 210 })
    );
  },
  aduccion2({ k, w, proj: p }) {
    let s = "";
    for (const [q, sg] of [
      [k.kneeL, 1],
      [k.kneeR, -1],
    ]) {
      const a = add(q, [sg * 0.27, 0.02, 0.05]),
        b = add(q, [sg * 0.075, 0.02, 0.05]);
      s += flecha(p, a, b, V, w);
    }
    return (
      s +
      tag(p([0, k.kneeL[1] + 0.02, k.kneeL[2]]), "Rodillas al centro", V, w, {
        dy: -190,
        lead: false,
      })
    );
  },
  abduccion1({ k, w, proj: p }) {
    const t = nz(sub(k.neck, k.hip)),
      o = add(k.sale, [0, 0, 0], 0),
      a = add(add(k.hip, o, -0.1), [0.17, 0.06, 0]),
      b = add(a, t, 0.44);
    return (
      ln(p, a, b, V, w, "", 10) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(a), "Contra el respaldo", V, w, { dx: 170, dy: 210 })
    );
  },
  abduccion2({ k, w, proj: p }) {
    let s = "";
    for (const [q, sg] of [
      [k.kneeL, 1],
      [k.kneeR, -1],
    ]) {
      const a = add(q, [-sg * 0.24, 0.03, 0.06]),
        b = add(q, [-sg * 0.03, 0.03, 0.06]);
      s += flecha(p, a, b, V, w);
    }
    return (
      s +
      tag(p([0, k.kneeL[1], k.kneeL[2]]), "Rodillas afuera", V, w, {
        dy: 190,
        lead: false,
      })
    );
  },
  talones1({ k, w, proj: p }) {
    const a = add(k.apoyo, [0.19, 0.012, 0]),
      t = add(k.ankL, [0.04, -0.06, -0.05]);
    return (
      dot(p, a, V, w, 19) +
      tag(p(a), "Punta del pie", V, w, { dx: -170, dy: 130 }) +
      dot(p, t, W, w, 12) +
      tag(p(t), "Talón en el aire", W, w, { dx: 200, dy: 90 })
    );
  },
  talones2({ k, w, proj: p }) {
    const x = 0.2,
      y = k.apoyo[1],
      z = k.apoyo[2],
      t = [x, k.ankL[1] - 0.08, k.ankL[2] - 0.05];
    return (
      ln(p, [x, y, z + 0.14], [x, y, z - 0.36], W, w, "2 18", 7) +
      flecha(
        p,
        [x, t[1] + 0.02, t[2] - 0.08],
        [x, t[1] - 0.14, t[2] - 0.08],
        V,
        w,
      ) +
      tag(p([x, t[1] - 0.14, t[2] - 0.08]), "Bien abajo", V, w, {
        dx: 240,
        dy: -70,
        lead: false,
      })
    );
  },
  inclinado1({ k, w, proj: p }) {
    const n = k.sale,
      t = [0, n[2], -n[1]],
      h = add(add([0.17, k.hip[1], k.hip[2]], n, -0.09), t, 0.03),
      f = [0, 0, -1],
      a = arc(p, h, f, t, 0.42, V, w);
    return (
      ln(p, h, add(h, f, 0.74), W, w, "2 18", 6) +
      a.s +
      ln(p, h, add(h, t, 0.74), V, w, "", 10) +
      dot(p, h, V, w) +
      dot(p, add(h, t, 0.74), V, w) +
      tag(p(add(h, f, 0.6)), "30°", V, w, { dx: -10, dy: 90, lead: false })
    );
  },
  inclinado2({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el, m] of [
      [k.shL, k.elL, k.dbL[0]],
      [k.shR, k.elR, k.dbR[0]],
    ])
      s +=
        ln(p, sh, el, W, w, "2 18", 6) +
        ln(p, el, m, V, w, "", 11) +
        dot(p, el, V, w) +
        dot(p, m, V, w);
    return s + tag(p(k.elR), "Antebrazo vertical", V, w, { dx: 90, dy: 150 });
  },
  aperturas1({ k, w, proj: p }) {
    const [x, y, z] = k.polea,
      h = k.shL[1];
    return (
      ln(p, [-1.12, h, k.shL[2]], [1.12, h, k.shL[2]], W, w, "2 18", 6) +
      dot(p, [x, y, z], V, w, 17) +
      dot(p, [-x, y, z], V, w, 17) +
      tag(p([-x, y, z]), "Polea", V, w, { dx: 60, dy: -120 }) +
      tag(p([0.5, h, k.shL[2]]), "Altura del hombro", W, w, {
        dx: -70,
        dy: 150,
      })
    );
  },
  aperturas2({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el, m] of [
      [k.shL, k.elL, k.manL[0]],
      [k.shR, k.elR, k.manR[0]],
    ])
      s +=
        ln(p, sh, el, V, w, "", 10) +
        ln(p, el, m, V, w, "", 10) +
        dot(p, sh, V, w, 11) +
        dot(p, el, V, w);
    return s + tag(p(k.elL), "Codo fijo", V, w, { dx: 120, dy: 150 });
  },
  arnold1({ k, w, proj: p }) {
    let s = "";
    for (const [m] of [k.dbL, k.dbR])
      s += flecha(p, add(m, [0, 0.1, 0]), add(m, [0, 0.1, -0.16]), W, w);
    return (
      s +
      ln(p, k.shL, k.elL, V, w, "", 10) +
      dot(p, k.shL, V, w, 11) +
      dot(p, k.elL, V, w) +
      tag(p(k.elL), "Codo adelante", V, w, { dx: -40, dy: 150 })
    );
  },
  arnold2({ k, w, proj: p }) {
    // el giro de cada mano: media vuelta por delante de la muñeca, hacia afuera
    let s = "";
    for (const [c, sg] of [
      [k.wrL, 1],
      [k.wrR, -1],
    ]) {
      const [x, y] = p(add(c, [0, -0.05, 0])),
        en = (g) => {
          const a = g * 0.0174533;
          return [x - sg * 92 * Math.cos(a), y + 40 * Math.sin(a)];
        },
        q = [];
      for (let g = -25; g <= -25 + 215 * w; g += 5) q.push(en(g));
      if (q.length < 3) continue;
      const B = q.at(-1),
        d = nz(sub(B, q.at(-4) ?? q[0])),
        l = 30,
        pt = (u) =>
          `${B[0] - d[0] * l - d[1] * l * 0.8 * u} ${B[1] - d[1] * l + d[0] * l * 0.8 * u}`,
        c1 = `<path d="M${q.map((e) => e.join(" ")).join("L")}"/>${w > 0.95 ? `<path d="M${pt(1)}L${B.join(" ")}L${pt(-1)}"/>` : ""}`,
        t = (col, g, o) =>
          `<g fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round">${c1}</g>`;
      s += t("#04140a", 17, 0.55) + t(V, 11, 1);
    }
    return s + tag(p(k.wrR), "Palma al frente", V, w, { dx: -40, dy: -270 });
  },
  latpolea1({ k, w, proj: p }) {
    const m = k.man[0];
    return (
      ln(p, k.polea, m, V, w, "2 18", 7) +
      dot(p, k.polea, V, w, 17) +
      dot(p, m, V, w) +
      tag(p(k.polea), "Polea abajo", V, w, { dx: -190, dy: 60 }) +
      tag(p(mid(k.polea, m)), "Por delante", W, w, { dx: -330, dy: -40 })
    );
  },
  latpolea2({ k, w, proj: p }) {
    const y = k.shR[1],
      z = k.shR[2];
    return (
      ln(p, [-0.86, y, z], [0.3, y, z], W, w, "2 18", 6) +
      ln(p, k.shR, k.elR, V, w, "", 10) +
      dot(p, k.shR, V, w, 11) +
      dot(p, k.elR, V, w, 17) +
      tag(p([-0.62, y, z]), "Altura del hombro", W, w, { dy: -170 }) +
      tag(p(k.elR), "Codo", V, w, { dx: 70, dy: 115 })
    );
  },
  frances1({ k, w, proj: p }) {
    const s = k.shL,
      u = [0, 1, 0],
      t = nz(sub(k.elL, s)),
      a = arc(p, s, u, t, 0.2, V, w);
    return (
      ln(p, s, add(s, u, 0.4), W, w, "2 18", 6) +
      a.s +
      ln(p, s, k.elL, V, w, "", 11) +
      dot(p, s, V, w) +
      dot(p, k.elL, V, w) +
      tag(p(k.elL), "Codo quieto", V, w, { dx: 200, dy: 60 })
    );
  },
  frances2({ k, w, proj: p }) {
    const b = k.bar;
    return (
      ln(p, k.shL, k.elL, V, w, "", 10) +
      dot(p, k.elL, V, w) +
      dot(p, b, W, w, 15) +
      tag(p(b), "Pasando la cabeza", W, w, { dx: 60, dy: -210 })
    );
  },
  jalontri1({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.elL, V, w, 17) +
      tag(p(k.elL), "Codo quieto", V, w, { dx: 120, dy: 150 })
    );
  },
  jalontri2({ k, w, proj: p }) {
    let s = "";
    for (const [[m], sg] of [
      [k.manL, 1],
      [k.manR, -1],
    ])
      s += flecha(
        p,
        add(m, [sg * 0.05, -0.05, 0]),
        add(m, [sg * 0.24, -0.05, 0]),
        V,
        w,
      );
    return (
      s +
      tag(p(k.manL[0]), "Afuera", V, w, { dx: 120, dy: 130, lead: false }) +
      ln(p, k.shL, k.elL, W, w, "2 18", 6) +
      ln(p, k.elL, k.wrL, W, w, "2 18", 6)
    );
  },
  jalonv1({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 10) +
      ln(p, k.elL, k.wrL, V, w, "", 10) +
      dot(p, k.shL, V, w, 11) +
      dot(p, k.wrL, V, w, 11) +
      tag(p(k.wrL), "Brazos estirados", V, w, { dx: 330, dy: -40 }) +
      tag(p([0.2, k.muslo + 0.05, 0.27]), "Muslos trabados", W, w, {
        dx: -60,
        dy: 260,
      })
    );
  },
  jalonv2({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.elL, V, w, 17) +
      flecha(
        p,
        add(k.elL, [0, -0.07, 0]),
        add(k.elL, [0, -0.25, -0.04]),
        V,
        w,
      ) +
      tag(p(k.elL), "Codo abajo", V, w, { dx: 250, dy: 60, lead: false }) +
      tag(p(k.man), "Arriba del pecho", W, w, { dx: -190, dy: -120 })
    );
  },
  remopecho1({ k, w, proj: p }) {
    const g = (k.cae * Math.PI) / 180,
      t = [0, Math.cos(g), Math.sin(g)],
      c = [0, -Math.sin(g), Math.cos(g)],
      m = k.hip[1] * t[1] + k.hip[2] * t[2],
      en = (l) => t.map((v, i) => v * (m + l) + c[i] * (k.pecho + 0.034)),
      h = add(en(-0.03), [0.14, 0, 0]),
      e = add(en(0.6), [0.14, 0, 0]),
      f = [0, 0, 1];
    return (
      ln(p, h, add(h, f, 0.56), W, w, "2 18", 6) +
      arc(p, h, f, t, 0.32, V, w).s +
      ln(p, h, e, V, w, "", 10) +
      dot(p, h, V, w) +
      dot(p, e, V, w) +
      tag(p(h), "30-45°", V, w, { dx: 30, dy: 95, lead: false })
    );
  },
  remopecho2({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.elL, V, w, 17) +
      tag(p(k.elL), "Codo a la cadera", V, w, { dx: 60, dy: -190 })
    );
  },
  pullover1({ k, w, proj: p }) {
    return (
      dot(p, k.mL, V, w) +
      dot(p, k.mR, V, w) +
      tag(p(k.mL), "Palmas acá", V, w, { dx: -290, dy: -30 })
    );
  },
  pullover2({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 10) +
      ln(p, k.elL, k.wrL, V, w, "", 10) +
      dot(p, k.shL, V, w, 11) +
      dot(p, k.elL, V, w) +
      dot(p, k.wrL, V, w, 11) +
      tag(p(k.elL), "Codo fijo", V, w, { dx: -40, dy: -210 })
    );
  },
  facepull1({ k, w, proj: p }) {
    const y = k.headC[1] - 0.02;
    return (
      ln(p, [0, y, k.headC[2] + 0.12], k.polea, W, w, "2 18", 6) +
      dot(p, k.polea, V, w, 17) +
      tag(p(k.polea), "Polea", V, w, { dx: 30, dy: -130 })
    );
  },
  facepull2({ k, w, proj: p }) {
    let s = "";
    for (const [sh, el, wr] of [
      [k.shL, k.elL, k.wrL],
      [k.shR, k.elR, k.wrR],
    ])
      s +=
        ln(p, sh, el, V, w, "", 10) +
        ln(p, el, wr, V, w, "", 10) +
        dot(p, sh, V, w, 11) +
        dot(p, el, V, w, 16);
    return (
      s +
      tag(p(k.elR), "Codo alto", V, w, { dx: -30, dy: 170 }) +
      tag(p(k.manR[0]), "Al lado de la oreja", W, w, { dx: -10, dy: -170 })
    );
  },
  curlcable1({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.elL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.elL, V, w, 17) +
      tag(p(k.elL), "Codo quieto", V, w, { dx: 190, dy: 60 }) +
      dot(p, k.polea, W, w, 15) +
      tag(p(k.polea), "Polea abajo", W, w, { dx: 190, dy: -60 })
    );
  },
  curlcable2({ k, w, proj: p }) {
    const e = k.elL,
      a = arc(p, e, [0, -1, 0], sub(k.wrL, e), 0.16, V, w);
    return (
      a.s +
      ln(p, k.shL, e, W, w, "2 18", 6) +
      ln(p, e, k.wrL, V, w, "", 11) +
      dot(p, e, V, w, 17) +
      dot(p, k.wrL, V, w) +
      tag(p(e), "Codo quieto", V, w, { dx: 120, dy: 190 })
    );
  },
  cruzado1({ k, w, proj: p }) {
    const [m, eje] = k.dbR;
    return (
      ln(p, k.shR, k.elR, V, w, "", 11) +
      dot(p, k.shR, V, w) +
      dot(p, k.elR, V, w) +
      flecha(p, add(m, eje, 0.15), add(m, eje, 0.32), W, w) +
      tag(p(add(m, eje, 0.32)), "Pulgar adelante", W, w, { dx: 130, dy: 90 })
    );
  },
  cruzado2({ k, w, proj: p }) {
    const m = k.dbR[0];
    return (
      ln(p, k.elR, k.wrR, V, w, "", 11) +
      dot(p, k.elR, V, w, 17) +
      flecha(p, add(m, [0.05, 0.03, 0.05]), add(k.shL, [0, 0.0, 0.1]), V, w) +
      tag(p(k.shL), "Hacia acá", V, w, { dx: 60, dy: -150 }) +
      tag(p(k.elR), "Codo pegado", W, w, { dx: -10, dy: 170 })
    );
  },
  puente1({ k, w, proj: p }) {
    const a = [0.1, k.bar[1] + 0.04, k.bar[2]],
      e = [0.1, 0.05, k.shL[2] + 0.04];
    return (
      dot(p, a, V, w, 17) +
      tag(p(a), "Almohadilla", V, w, { dx: -150, dy: -270 }) +
      dot(p, e, W, w, 13) +
      tag(p(e), "Espalda alta apoyada", W, w, { dx: -60, dy: 210 })
    );
  },
  puente2({ k, w, proj: p }) {
    return (
      ln(p, k.shL, k.hipL, V, w, "", 11) +
      ln(p, k.hipL, k.kneeL, V, w, "", 11) +
      dot(p, k.shL, V, w) +
      dot(p, k.hipL, V, w, 16) +
      dot(p, k.kneeL, V, w) +
      ln(p, k.kneeL, [k.kneeL[0], 0.02, k.kneeL[2]], W, w, "2 18", 7) +
      tag(p(k.hipL), "En línea", V, w, { dx: -20, dy: -330 }) +
      tag(p(k.ankL), "Canilla vertical", W, w, { dx: 60, dy: 150 })
    );
  },
  stepup1({ k, w, proj: p }) {
    const y = k.cajon + 0.008,
      x = k.ankL[0] + 0.048,
      a = [x, y, k.ankL[2] - 0.075],
      b = [x, y, k.ankL[2] + 0.2];
    return (
      ln(p, a, b, V, w, "", 12) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(mid(a, b)), "Pie entero", V, w, { dx: 20, dy: 230 })
    );
  },
  stepup2({ k, w, proj: p }) {
    return (
      ln(p, k.hipL, k.kneeL, V, w, "", 11) +
      ln(p, k.kneeL, k.ankL, V, w, "", 11) +
      dot(p, k.hipL, V, w) +
      dot(p, k.kneeL, V, w, 16) +
      dot(p, k.ankL, V, w) +
      tag(p(k.kneeL), "Empuja esta", V, w, { dx: -240, dy: -40 }) +
      tag(p(mid(k.kneeR, k.ankR)), "Esta no", W, w, { dx: 230, dy: 60 })
    );
  },
  curlsentado1({ k, w, proj: p }) {
    const e = [k.kneeL[0], k.eje[1], k.eje[2]];
    return (
      ln(p, [-0.36, e[1], e[2]], [0.24, e[1], e[2]], W, w, "2 18", 7) +
      ln(p, k.hipL, e, V, w, "", 9) +
      ln(p, e, k.ankL, V, w, "", 9) +
      dot(p, k.hipL, V, w, 11) +
      dot(p, k.ankL, V, w, 11) +
      dot(p, e, V, w, 19) +
      tag(p(e), "Rodilla en el eje", V, w, { dx: 40, dy: 260 })
    );
  },
  curlsentado2({ k, w, proj: p }) {
    // el recorrido de la canilla, desde casi estirada hasta donde esté
    const r = k.kneeL,
      g = (12 * Math.PI) / 180,
      d = sub(k.ankL, r),
      f = arc(
        p,
        r,
        [0, -Math.sin(g), Math.cos(g)],
        [0, d[1], d[2]],
        0.36,
        V,
        w,
      );
    return (
      f.s +
      ln(p, r, k.ankL, V, w, "", 10) +
      dot(p, r, V, w) +
      dot(p, k.ankL, V, w) +
      tag(p(k.ankL), "Talones atrás", V, w, { dx: 210, dy: 130 })
    );
  },
  talonhack1({ k, w, proj: p }) {
    const a = add(k.apoyo, [0.19, 0.01, 0.02]);
    return (
      dot(p, a, V, w, 17) +
      tag(p(a), "Punta en el borde", V, w, { dx: 420, dy: 70 }) +
      dot(p, k.kneeL, W, w) +
      tag(p(k.kneeL), "Casi estirada", W, w, { dx: -250, dy: -90 })
    );
  },
  talonhack2({ k, w, proj: p }) {
    const g = (k.plat * Math.PI) / 180,
      d = [0, Math.sin(g), Math.cos(g)],
      o = add(k.apoyo, [0.2, 0.006, 0]),
      t = [0.2, k.ankL[1] - 0.06, k.ankL[2] - 0.13];
    return (
      ln(p, add(o, d, 0.2), add(o, d, -0.34), W, w, "2 18", 7) +
      flecha(p, add(t, [0, 0.12, 0]), add(t, [0, -0.06, 0]), V, w) +
      tag(p(add(t, [0, -0.06, 0])), "Bien abajo", V, w, {
        dx: 40,
        dy: 80,
        lead: false,
      })
    );
  },
  plancha1({ k, w, proj: p }) {
    const s = k.shR,
      e = [s[0], k.codo[1] - 0.02, k.codo[2]];
    return (
      ln(p, s, e, V, w, "", 11) +
      dot(p, s, V, w) +
      dot(p, e, V, w, 16) +
      tag(p(e), "Codo", V, w, { dx: -60, dy: 170 })
    );
  },
  plancha2({ k, w, proj: p }) {
    const s = mid(k.shL, k.shR),
      h = mid(k.hipL, k.hipR),
      a = mid(k.ankL, k.ankR),
      c = add(h, [0.1, -0.33, 0]);
    return (
      ln(p, a, h, V, w, "", 11) +
      ln(p, h, s, V, w, "", 11) +
      dot(p, a, V, w) +
      dot(p, h, V, w, 16) +
      dot(p, s, V, w) +
      flecha(p, c, add(c, [0, 0.17, 0]), W, w) +
      tag(p(h), "En línea", V, w, { dx: 90, dy: -230 })
    );
  },
  hiperlateral1({ k, w, proj: p }) {
    const a = add(k.apoyo, [0.17, 0, 0]);
    return (
      dot(p, a, V, w, 17) +
      tag(p(a), "Cadera", V, w, { dx: 60, dy: 190 }) +
      ln(p, k.ankL, k.ankR, W, w, "2 18", 7) +
      dot(p, k.ankL, W, w) +
      dot(p, k.ankR, W, w) +
      tag(p(k.ankR), "Un pie adelante", W, w, { dx: -40, dy: 210 })
    );
  },
  hiperlateral2({ k, w, proj: p }) {
    const h = mid(k.hipL, k.hipR),
      s = mid(k.shL, k.shR),
      l = len(sub(s, h)),
      linea = add(h, k.sube, l + 0.22), // hasta donde sube: en línea con las piernas
      cuello = add(h, sub(s, h), (l + 0.22) / l),
      cintura = add(mid(k.hipL, k.shL), k.sale, 0.03);
    return (
      ln(p, h, linea, W, w, "2 18", 7) +
      ln(p, h, cuello, V, w, "", 11) +
      dot(p, h, V, w, 16) +
      flecha(p, add(linea, k.sube, -0.03), add(cuello, k.sale, 0.05), V, w) +
      dot(p, cintura, W, w) +
      tag(p(cintura), "Estira", W, w, { dx: 210, dy: -150 })
    );
  },
  // --- circuito de core: además de `k` reciben `K`, todas las poses del movimiento
  core_arrastre({ k, p: r, w, proj: p }) {
    const y = 0.012,
      z = k.pesa[2] + 0.13,
      hip = add(mid(k.hipL, k.hipR), [0, 0.1, 0]),
      l = [0.27, 0, 0],
      s = r < 0.5 ? 0.24 : -0.24; // para qué lado va esta mano
    return (
      flecha(p, [s, y, z], [-s, y, z], V, w) +
      ln(p, sub(hip, l), add(hip, l), V, w, "", 10) +
      dot(p, sub(hip, l), V, w) +
      dot(p, add(hip, l), V, w) +
      tag(p(hip), "Cadera quieta", V, w, { dx: 70, dy: -120 })
    );
  },
  core_lenador({ K, w, proj: p }) {
    return traza(
      p,
      K.map((x) => add(x.pesa, x.baja, 0.15)),
      V,
      w,
    );
  },
  core_deadbug({ k, w, proj: p }) {
    const c = k.cintura,
      a = add(c, [0.2, 0, 0.17]),
      b = add(c, [0.2, 0, -0.17]);
    return (
      ln(p, a, b, V, w, "", 10) +
      dot(p, a, V, w) +
      dot(p, b, V, w) +
      tag(p(mid(a, b)), "Sin hueco", V, w, { dy: 130 })
    );
  },
  core_vuelta({ K, w, proj: p }) {
    return traza(
      p,
      K.map((x) => add(x.pesa, x.baja, 0.15)),
      V,
      w,
      { punteada: true },
    );
  },
  core_plancha_frente({ k, p: r, w, proj: p }) {
    const s = mid(k.shL, k.shR),
      h = add(mid(k.hipL, k.hipR), [0, 0.02, 0]),
      a = mid(k.ankL, k.ankR),
      mal = r < 0.6,
      c = mal ? R : V;
    return (
      ln(p, s, h, c, w, "", 10) +
      ln(p, h, a, c, w, "", 10) +
      [s, h, a].map((x) => dot(p, x, c, w)).join("") +
      tag(p(h), mal ? "Cadera caída  ✕" : "Todo en línea", c, w, { dy: -170 })
    );
  },
};

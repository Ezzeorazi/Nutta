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
};

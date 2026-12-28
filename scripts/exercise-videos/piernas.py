"""Músculos de la pierna y la cadera sobre el cuerpo en reposo.

Se miden por ángulo alrededor del eje de la pierna y altura: `fr` va desde el
frente y `at` desde atrás, las dos en grados y positivas hacia afuera.
"""

import numpy as np


def mascaras(s, H, N, poly):
    """→ distancias al borde (positivas adentro), surcos, dirección de fibras."""
    ax, y, z = np.abs(H[:, 0]), H[:, 1], H[:, 2]
    pierna = [i for i, n in enumerate(s.names) if n.startswith(("upperleg", "lowerleg", "foot", "pelvis"))]
    pierna = np.asarray(s.M @ s.W[:, pierna].sum(1)).ravel()
    es = (pierna > 0.35) & (ax < 0.30)
    # centro de la pierna a cada altura, medido en la malla
    ys = np.arange(0.12, 0.92, 0.04)
    cx, cz = [], []
    for v in ys:
        q = es & (np.abs(y - v) < 0.022)
        cx.append((ax[q].min() + ax[q].max()) / 2)
        cz.append((z[q].min() + z[q].max()) / 2)
    suave = lambda c: np.convolve(np.pad(c, 1, "edge"), [0.25, 0.5, 0.25], "valid")
    ox, oz = np.interp(y, ys, suave(cx)), np.interp(y, ys, suave(cz))
    fr = np.degrees(np.arctan2(ax - ox, z - oz))
    at = np.degrees(np.arctan2(ax - ox, oz - z))
    M, G = 0.0014, 0.0009  # metros por grado en el muslo y en la pantorrilla
    P = lambda ang, k, pts: np.where(es, poly(ang * k, y, [(a * k, b) for a, b in pts]), -1)

    qua = P(
        fr,
        M,
        [(-66, 0.615), (-50, 0.570), (-18, 0.600), (16, 0.605), (46, 0.590), (74, 0.650), (92, 0.750)]
        + [(92, 0.860), (62, 0.930), (22, 0.962), (-14, 0.935), (-38, 0.850), (-60, 0.730)],
    )
    ham = P(
        at,
        M,
        [(-46, 0.565), (-26, 0.600), (0, 0.635), (26, 0.600), (50, 0.565), (66, 0.660), (64, 0.780)]
        + [(48, 0.862), (0, 0.872), (-42, 0.866), (-60, 0.760)],
    )
    add = P(
        fr,
        M,
        [(-74, 0.670), (-68, 0.750), (-50, 0.855), (-28, 0.930), (-60, 0.945), (-110, 0.930)]
        + [(-122, 0.850), (-118, 0.750), (-98, 0.655)],
    )
    add = np.where(es, np.minimum(add, -np.maximum(qua, ham)), -1)
    glu = poly(
        ax,
        y,
        [(-0.03, 0.915), (0.02, 0.895), (0.06, 0.872), (0.115, 0.870), (0.165, 0.905), (0.200, 0.975)]
        + [(0.165, 1.030), (0.105, 1.072), (0.050, 1.060), (-0.03, 1.000)],
    )
    # hacia adelante el borde sigue la distancia: cortado en seco queda dentado
    glu = np.where((ax < 0.25) & (N[:, 2] < 0.6), np.minimum.reduce([glu, -ham, 0.016 - z]), -1)
    lado = np.degrees(np.arctan2(ax - 0.06, z - 0.01))
    abd = poly(
        lado * 0.0021,
        y,
        [
            (a * 0.0021, b)
            for a, b in [(42, 0.995), (56, 1.050), (92, 1.085), (132, 1.082), (150, 1.050)]
            + [(128, 0.985), (104, 0.935), (80, 0.915), (58, 0.940)]
        ],
    )
    abd = np.where((ax > 0.07) & (ax < 0.25), abd, -1)
    glu = np.minimum(glu, -abd)
    gas = P(
        at,
        G,
        [(-84, 0.455), (-58, 0.505), (-12, 0.512), (0, 0.480), (12, 0.512), (58, 0.505), (86, 0.450)]
        + [(80, 0.370), (48, 0.312), (14, 0.322), (0, 0.352), (-14, 0.300), (-50, 0.288), (-80, 0.360)],
    )
    sol = P(
        at,
        G,
        [(-112, 0.430), (-60, 0.470), (0, 0.500), (60, 0.470), (112, 0.430), (106, 0.300), (70, 0.205)]
        + [(26, 0.160), (-26, 0.160), (-70, 0.205), (-106, 0.300)],
    )
    sol = np.where(es, np.minimum(sol, -gas), -1)
    lum = poly(
        ax,
        y,
        [(0.004, 1.045), (0.040, 1.055), (0.062, 1.120), (0.058, 1.230), (0.040, 1.330), (0.004, 1.350)],
    )
    lum = np.where((N[:, 2] < -0.2) & (z < 0), lum, -1)
    sd = dict(qua=qua, ham=ham, glu=glu, add=add, abd=abd, gas=gas, sol=sol, lum=lum)

    def linea(ang, k, a, b):
        """Distancia al tramo entre a y b, para separar las cabezas de un músculo."""
        a, b = np.array([a[0] * k, a[1]]), np.array([b[0] * k, b[1]])
        q = np.stack([ang * k, y], 1) - a
        t = np.clip(q @ (b - a) / ((b - a) @ (b - a)), 0, 1)
        return np.where(es, np.linalg.norm(q - t[:, None] * (b - a), axis=1), 9)

    e = lambda d, w: np.exp(-((d / w) ** 2))
    surco = np.maximum.reduce(
        [
            0.55 * e(qua, 0.009),
            0.60 * e(linea(fr, M, (-24, 0.650), (-6, 0.900)), 0.008) * (qua > 0),
            0.60 * e(linea(fr, M, (24, 0.640), (34, 0.900)), 0.008) * (qua > 0),
            0.50 * e(ham, 0.009),
            0.60 * e(linea(at, M, (0, 0.640), (4, 0.850)), 0.008) * (ham > 0),
            0.45 * e(add, 0.009),
            0.60 * e(glu, 0.010) * (y < 0.93),
            0.45 * e(abd, 0.009),
            0.55 * e(gas, 0.008),
            0.60 * e(linea(at, G, (0, 0.340), (0, 0.480)), 0.007) * (gas > 0),
            0.40 * e(sol, 0.008) * (gas < -0.01),
        ]
    )
    fibras = [
        (qua, fr / 57.3 * 10 + np.sign(fr) * y * 14),
        (ham, at / 57.3 * 10),
        (add, y * 50 + fr / 57.3 * 5),
        (glu, (y * 0.75 + ax * 0.66) * 105),
        (abd, np.arctan2(ax - 0.17, y - 0.88) * 14),
        (gas, at / 57.3 * 9 + np.abs(at) * y * 0.06),
        (sol, at / 57.3 * 9),
        (lum, ax * 180),
    ]
    return sd, surco, fibras, pierna

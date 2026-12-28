"""Zapatillas: suela y capellada modeladas aparte, que siguen al hueso del pie y doblan en la puntera."""

import numpy as np

# Medidas del pie izquierdo del cuerpo en reposo, en metros (z va del talón a la punta).
Z = [-0.058, 0.0, 0.045, 0.09, 0.135, 0.165, 0.190, 0.215, 0.244]
CENTRO = [0.2085, 0.2095, 0.2115, 0.2140, 0.2155, 0.2155, 0.2130, 0.2080, 0.2000]
ANCHO = [0.0390, 0.0425, 0.0465, 0.0490, 0.0525, 0.0535, 0.0525, 0.0500, 0.0470]
ALTO = [0.0800, 0.0860, 0.0860, 0.0850, 0.0745, 0.0660, 0.0600, 0.0540, 0.0480]
TALON, PUNTA = 0.034, 0.064  # radios de las dos curvas, vistas desde arriba
PISO = 0.0035  # con el tobillo a 77 mm, la suela apoya justo en el suelo
DOBLA = 0.135  # dónde dobla la puntera


def _seccion(z, a, cuerpo):
    """Un anillo por cada z; a los costados y arriba, una elipse casi rectangular."""
    borde = 0.0035  # lo que sobresale la suela
    z0, z1 = Z[0], Z[-1]
    if cuerpo:
        z = z0 + borde + (z - z0) * (1 - 2 * borde / (z1 - z0))
        z0, z1 = z0 + borde, z1 - borde
    cx, hw, top = (np.interp(z, Z, c) for c in (CENTRO, ANCHO, ALTO))
    r = lambda d, R: np.sqrt(max(1 - max(1 - d / R, 0) ** 2, 0))
    k = r(z - z0, TALON) * r(z1 - z, PUNTA)
    c, s = np.cos(a), np.sin(a)
    e = lambda v, p: np.sign(v) * np.abs(v) ** p
    punta = 0.010 * np.clip((z - 0.15) / 0.09, 0, 1) ** 2  # la punta se levanta apenas
    if cuerpo:
        f = np.clip((z - 0.05) / 0.08, 0, 1)
        top = 0.026 + (top - 0.026) * r(z1 - z, 0.045) ** 0.8
        x = cx + hw * k * e(c, 0.38 + 0.24 * f)
        y = 0.020 + (top - 0.020) * e(s, 0.62 + 0.2 * f) + punta
    else:
        x = cx + (hw + borde) * k * e(c, 0.45)
        y = PISO + 0.0135 + 0.0135 * e(s, 0.30) + punta
    return np.stack([x, y, np.full_like(x, z)], 1)


def modelo():
    """→ vértices, triángulos y altura-color (la que usa skin.js) del par, en reposo."""
    Vs, Ts, C = [], [], []
    n = 0
    b = np.linspace(0, np.pi / 2, 10)  # anillos más juntos donde el contorno se cierra
    zs = np.r_[
        Z[0] + TALON * (1 - np.cos(b)), np.linspace(-0.018, 0.176, 30), Z[-1] - PUNTA * (1 - np.sin(b))
    ]
    for cuerpo, m, fin in ((True, 33, np.pi), (False, 48, 2 * np.pi)):
        a = np.linspace(0, fin, m, endpoint=cuerpo)
        v = np.concatenate([_seccion(z, a, cuerpo) for z in zs])
        t = []
        for i in range(len(zs) - 1):
            for j in range(m - 1 if cuerpo else m):
                k = (j + 1) % m
                p, q, r, s = i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j
                t += [(p, s, r), (p, r, q)]
        for i, orden in ((0, 1), (len(zs) - 1, -1)):  # tapas de talón y punta
            c = len(v)
            v = np.r_[v, v[i * m : i * m + m].mean(0)[None]]
            for j in range(m - 1 if cuerpo else m):
                t.append((c, i * m + j, i * m + (j + 1) % m)[::orden])
        Vs.append(v)
        Ts.append(np.array(t) + n)
        C.append(np.full(len(v), 0.05 if cuerpo else 0.01))
        n += len(v)
    v, t, c = np.concatenate(Vs), np.concatenate(Ts), np.concatenate(C)
    w = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    m = v[t].mean(1) - [0.21, 0.03, 0.09]
    if (w * m).sum() < 0:
        t = t[:, ::-1]
    return np.r_[v, v * [-1, 1, 1]], np.r_[t, t[:, ::-1] + n], np.r_[c, c]


def poner(R, P):
    """La zapatilla en la pose: gira con el pie y dobla `P.punta` grados en la puntera."""
    out = []
    n = len(R.zap) // 2
    for sd, v in ((".L", R.zap[:n]), (".R", R.zap[n:])):
        i = R.ix["foot" + sd]
        w = v
        g = np.radians(P.punta.get(sd, 0))
        if g:
            t = np.clip((v[:, 2] - DOBLA + 0.022) / 0.044, 0, 1)
            g = g * t * t * (3 - 2 * t)
            y, z = v[:, 1] - 0.030, v[:, 2] - DOBLA
            w = np.stack(
                [v[:, 0], 0.030 + y * np.cos(g) + z * np.sin(g), DOBLA + z * np.cos(g) - y * np.sin(g)], 1
            )
        out.append((w - R.head[i]) @ P.G[i].T + P.h[i])
    return np.concatenate(out)

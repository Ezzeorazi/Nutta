"""Lo que comparten las poses de todos los días. p va de 0 a 1: las dos puntas del recorrido."""

import numpy as np
from rig import *

L, Rr = ".L", ".R"
lerp = lambda a, b, t: a + (b - a) * t
V = lambda *a: np.array(a, float)


def both(f):
    for sd, s in ((L, 1), (Rr, -1)):
        f(sd, s)


def key(P, **k):
    d = {
        n: P.at(b).round(4).tolist()
        for n, b in dict(
            shL="upperarm01.L",
            elL="lowerarm01.L",
            wrL="wrist.L",
            shR="upperarm01.R",
            elR="lowerarm01.R",
            wrR="wrist.R",
            hipL="upperleg01.L",
            kneeL="lowerleg01.L",
            ankL="foot.L",
            hip="root",
            chest="spine01",
            neck="neck01",
            head="head",
            waist="spine04",
        ).items()
    }
    d.update({n: (v.tolist() if hasattr(v, "tolist") else v) for n, v in k.items()})
    return d


def bajo_barra(R, P, sd, W, up):
    # De todos los codos posibles, el que deja el antebrazo más vertical (pesa más el plano frontal).
    S = P.at("upperarm01" + sd)
    h = lambda n: R.head[R.ix[n + sd]]
    L1 = np.linalg.norm(h("lowerarm01") - h("upperarm01"))
    L2 = np.linalg.norm(h("wrist") - h("lowerarm01"))
    d = nz(W - S)
    D = min(np.linalg.norm(W - S), (L1 + L2) * 0.999)
    x = (L1 * L1 - L2 * L2 + D * D) / (2 * D)
    r = np.sqrt(max(L1 * L1 - x * x, 0))
    a = nz(np.cross(d, V(0, 0, 1)))
    b = np.cross(d, a)
    best = None
    for f in np.linspace(0, 2 * np.pi, 721):
        v = np.cos(f) * a + np.sin(f) * b
        E = S + d * x + v * r
        c = (1.9 * (E[0] - W[0])) ** 2 + (E[2] - W[2] + 0.03) ** 2 + (9 if E[1] > W[1] else 0)
        if best is None or c < best[0]:
            best = (c, v)
    lado = nz(V(np.sign(W[0]), -0.75, 0.10))
    lado = nz(lado - (lado @ d) * d)
    return best[1] * (1 - up) + lado * up


def agarra(P, sd, curl=(66, 82, 50), pulgar=(40, 52, 60)):
    """Puño con el pulgar cerrado sobre la barra: `fist` lo deja apenas apoyado, y de cerca se nota."""
    r = P.r
    P.fist(sd, curl=curl)
    _, _, h0, a0, pal = P.hinge(sd)
    i = r.ix["finger1-2" + sd]
    d = nz(r.tail[i] - r.head[i])
    sale = nz(np.cross(d, nz(pal + 0.2 * h0 - 0.8 * a0)))  # primero se separa de la palma…
    cierra = nz(np.cross(pal, nz(h0 - 0.25 * a0)))  # …y después da la vuelta hacia los nudillos
    for j, eje in ((1, sale), (2, cierra), (3, cierra)):
        P.loc[f"finger1-{j}{sd}"] = aa(eje, pulgar[j - 1])

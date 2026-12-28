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
            hipR="upperleg01.R",
            kneeR="lowerleg01.R",
            ankR="foot.R",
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


def muneca(R, sd, W, axis, point, off):
    """Centro del agarre que deja la muñeca en W: para cuando manda el codo y no la barra."""
    P = Pose(R)
    w, mid, h0, a0, pal = P.hinge(sd)
    a1 = nz(np.asarray(axis, float))
    h1 = np.asarray(point, float)
    h1 = nz(h1 - (h1 @ a1) * a1)
    RH = np.stack([h1, a1, np.cross(h1, a1)], 1) @ np.stack([h0, a0, np.cross(h0, a0)], 1).T
    return W + RH @ ((mid - w) * off[0] + pal * off[1])


def codo_sobre(R, P, sd, W, lado):
    """De todos los codos posibles, el que deja el antebrazo colgando a plomo sobre la mano."""
    S = P.at("upperarm01" + sd)
    h = lambda n: R.head[R.ix[n + sd]]
    L1 = np.linalg.norm(h("lowerarm01") - h("upperarm01"))
    L2 = np.linalg.norm(h("wrist") - h("lowerarm01"))
    d = nz(W - S)
    D = min(np.linalg.norm(W - S), (L1 + L2) * 0.999)
    x = (L1 * L1 - L2 * L2 + D * D) / (2 * D)
    r = np.sqrt(max(L1 * L1 - x * x, 0))
    a = nz(np.cross(d, V(0, 0.3, 1)))
    b = np.cross(d, a)
    f = np.linspace(0, 2 * np.pi, 721)[:, None]
    v = np.cos(f) * a + np.sin(f) * b
    E = S + d * x + v * r
    c = (E[:, 0] - W[0] - lado * np.sign(W[0])) ** 2 + (E[:, 2] - W[2]) ** 2 + 9 * (E[:, 1] < W[1])
    return v[c.argmin()]


def hombros(P):
    return (P.at("upperarm01.L") + P.at("upperarm01.R")) / 2


def llevar_hombros(P, destino):
    """Corre el cuerpo entero hasta que los hombros queden en `destino`."""
    P.solve()
    P.pos = P.pos + destino - hombros(P)
    P.solve()
    return hombros(P)


def caderas(P):
    return (P.at("upperleg01.L") + P.at("upperleg01.R")) / 2


def llevar_caderas(P, destino):
    """Corre el cuerpo entero hasta que el centro de las caderas quede en `destino`."""
    P.solve()
    P.pos = P.pos + destino - caderas(P)
    P.solve()


def pierna_a(P, sd, rodilla, tobillo, pie):
    """Pierna con la rodilla y el tobillo donde se los pide."""
    c = P.at("upperleg01" + sd)
    return P.leg(sd, tobillo, rodilla - (c + tobillo) / 2, pie)


MUSLO, CANILLA = 0.4738, 0.4649  # largos de la pierna, de articulación a articulación


def pie_en_punta(P, sd, apoyo, g, giro=0, piso=np.eye(3)):
    """Tobillo y pie con la parte de adelante apoyada en `apoyo` y el talón levantado g grados.
    `piso` es la inclinación de lo que se pisa."""
    R_ = piso @ RY(giro) @ RX(g)
    P.punta[sd] = max(g, 0)
    # al doblar, la suela se hunde un poco: se compensa para que apoye y no atraviese
    hunde = V(0, 0.014 * np.sin(np.radians(max(g, 0))), 0)
    return apoyo + piso @ hunde + R_ @ V(0, 0.077, -0.1185), R_


BRAZO = 0.2774  # brazo y antebrazo miden lo mismo


def desde(a, b, t):
    """Dirección intermedia entre a y b, girando a velocidad pareja."""
    a, b = nz(np.asarray(a, float)), nz(np.asarray(b, float))
    g = np.arccos(np.clip(a @ b, -1, 1))
    return a if g < 1e-4 else (np.sin((1 - t) * g) * a + np.sin(t * g) * b) / np.sin(g)


def brazo(R, P, sd, u, f, eje, off=(0.60, 0.034), punta=None, curl=(66, 82, 50)):
    """Brazo por direcciones: `u` del hombro al codo y `f` del codo a la muñeca. Devuelve el agarre."""
    S = P.at("upperarm01" + sd)
    E = S + BRAZO * nz(u)
    W = E + BRAZO * nz(f)
    punta = nz(f) if punta is None else punta
    grip = muneca(R, sd, W, eje, punta, off)
    P.arm(sd, grip, eje, punta, E - (S + W) / 2, off=off)
    agarra(P, sd, curl=curl)
    return grip

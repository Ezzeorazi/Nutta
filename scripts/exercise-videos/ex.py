"""Los seis ejercicios del lunes (Empuje A). Cada uno: pose(p) con p=0 arranque, p=1 fin de la bajada."""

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


# ---------- 1. Press de banca con pausa ----------
def banca(R, p, flare=0):
    P = Pose(R)
    P.root = RX(-90)
    hip = R.head[R.ix["root"]]
    P.pos = V(0, 0.565, 0.0)
    P.spine(lumbar=-13, thor=-9, neck=14, head=10)  # arco leve, cabeza apoyada
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * 9) @ RZ(s * -3)}))
    P.solve()
    sh = (P.at("upperarm01.L") + P.at("upperarm01.R")) / 2
    top = V(0, sh[1] + 0.585, sh[2] + 0.02)
    bot = V(0, sh[1] + 0.231, sh[2] + 0.135)
    q = p
    bar = V(0, lerp(top[1], bot[1], q), lerp(top[2], bot[2], smooth(0, 1, q)))
    g = 0.395

    def a(sd, s):
        P.arm(
            sd,
            V(s * g, bar[1], bar[2]),
            V(-s, 0, 0),
            V(0, 1, -0.10),
            V(s * (0.72 + flare), -0.9, 0.62 - flare),
            off=(0.60, 0.034),
        )
        P.fist(sd)
        P.leg(sd, V(s * 0.255, 0.077, 0.40), V(s * 0.25, 1, 0.55), RY(s * 14))

    both(a)
    P.solve()
    return P, dict(bar=bar.tolist()), dict(pec=0.3 + 0.7 * p, tri=0.8 * (1 - p), delt=0.5)


# ---------- 2. Press de pecho en máquina ----------
def maquina(R, p):
    P = Pose(R)
    P.pos = V(0, 0.60, -0.02)
    P.root = RX(-4)
    P.spine(lumbar=-4, thor=-6, neck=6, head=2)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * 9) @ RZ(s * -3)}))
    P.solve()
    sh = (P.at("upperarm01.L") + P.at("upperarm01.R")) / 2
    z = lerp(sh[2] + 0.535, sh[2] + 0.14, p)
    y = sh[1] - 0.135
    x = lerp(0.255, 0.365, p)

    def a(sd, s):
        P.arm(
            sd,
            V(s * x, y, z),
            V(-s * 0.94, 0.34, 0),
            V(0, 0.05, 1),
            V(s * 0.9, -0.72, -0.35),
            off=(0.60, 0.034),
        )
        P.fist(sd)
        P.leg(sd, V(s * 0.20, 0.077, 0.42), V(s * 0.14, 0.8, 1), RY(s * 9))

    both(a)
    P.solve()
    return P, dict(handle=[x, y, z], sh=sh.tolist()), dict(pec=1 - 0.6 * p, tri=0.7 * (1 - p), delt=0.4)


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


# ---------- 3. Press militar ----------
def militar(R, p):
    P = Pose(R)
    u = 1 - p
    P.pos = R.head[R.ix["root"]] + V(0, -0.004, 0)
    back = np.sin(np.pi * np.clip(u * 1.25, 0, 1))  # la cabeza se corre para dejar pasar la barra
    P.spine(lumbar=-2 - 3 * back, thor=-5 - 3 * back + 4 * u, neck=-6 * back + 4 * u, head=-12 * back + 5 * u)
    up = smooth(0.25, 1, u)
    both(
        lambda sd, s: P.loc.update(
            {
                "clavicle" + sd: RZ(s * (3 + 17 * up)) @ RY(s * -9 * (1 - up)),
                "shoulder01" + sd: RZ(s * 10 * up),
            }
        )
    )
    P.solve()
    base = R.head[R.ix["upperarm01.L"]]
    y = lerp(base[1] + 0.09, base[1] + 0.665, u)
    zf = base[2]
    z = zf + 0.068 * (1 - smooth(0.45, 0.95, u))
    g = 0.29

    def a(sd, s):
        P.arm(
            sd,
            V(s * g, y, z),
            V(-s, 0, 0),
            V(0, 1, -0.14),
            bajo_barra(R, P, sd, V(s * (g + 0.03), y - 0.068, z - 0.008), up),
            off=(0.58, 0.034),
        )
        P.fist(sd)
        P.leg(sd, V(s * 0.165, 0.077, -0.01), V(s * 0.25, 0, 1), RY(s * 12))

    both(a)
    P.solve()
    return P, dict(bar=[0, y, z]), dict(delt=0.4 + 0.6 * u, tri=0.8 * u, pec=0.2)


# ---------- 4. Fondos para pecho ----------
def fondos(R, p):
    P = Pose(R)
    lean = lerp(4, 20, smooth(0, 1, p))
    P.root = RX(lean)
    barY = 1.28
    g = 0.292
    P.spine(lumbar=3, thor=8, neck=-8, head=-6 - 8 * p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * lerp(-6, 6, p)) @ RY(s * lerp(0, 7, p))}))
    P.pos = V(0, 0, 0)
    P.solve()
    sh = (P.at("upperarm01.L") + P.at("upperarm01.R")) / 2
    hand = V(0, barY, 0)
    tgt = V(0, barY + lerp(0.592, 0.292, p), lerp(0.03, 0.145, p))
    P.pos = tgt - V(0, sh[1], sh[2])
    P.solve()

    def a(sd, s):
        P.arm(
            sd,
            V(s * g, barY, 0),
            V(0, 0, 1),
            V(0, -1, 0),
            V(s * 0.78, 0.18, -1),
            off=(0.45, 0.036),
        )
        P.fist(sd, curl=(70, 80, 45))
        hp = P.at("upperleg01" + sd)
        P.leg(sd, hp + V(-s * 0.075, -0.50, -0.50 + 0.02 * (s > 0)), V(s * 0.10, -0.6, 1), P.root @ RX(75))

    both(a)
    P.solve()
    return P, dict(barY=barY, g=g), dict(pec=0.35 + 0.65 * p, tri=0.8 * (1 - p) + 0.2, delt=0.3)


# ---------- 5. Elevación lateral ----------
def lateral(R, p):
    # acá p=1 es ARRIBA (contraído)
    P = Pose(R)
    P.pos = R.head[R.ix["root"]] + V(0, -0.012, -0.0)
    P.root = RX(5)
    P.spine(lumbar=0, thor=1, neck=-2, head=-2)
    up = smooth(0.35, 1, p)
    both(
        lambda sd, s: P.loc.update(
            {"clavicle" + sd: RZ(s * (-3 + 9 * up)), "shoulder01" + sd: RZ(s * 4 * up)}
        )
    )
    P.solve()
    ab = np.radians(lerp(9, 86, p))
    sc = np.radians(17)
    arm = 0.612
    eq = {}

    def a(sd, s):
        S0 = P.at("upperarm01" + sd)
        d = V(s * np.sin(ab) * np.cos(sc), -np.cos(ab), np.sin(ab) * np.sin(sc) + 0.10 * (1 - p))
        d = nz(d)
        up_ = nz(V(0, 1, 0) - d[1] * d)
        fwd = np.cross(d, up_) * (-s)
        fwd = nz(V(-s * np.sin(sc) * np.sin(ab), 0, 1))
        grip = S0 + d * arm + fwd * lerp(0.035, 0.055, p) - up_ * 0.012
        ax = nz(fwd - (fwd @ d) * d)
        pt = nz(d * 1 + fwd * 0.12)
        pole = -fwd * 1 + up_ * 0.38 * p + V(s * 0.25, 0, 0) * (1 - p)
        P.arm(sd, grip, ax, pt, pole, off=(0.62, 0.034))
        P.fist(sd, curl=(60, 80, 45))
        h = P.G[R.ix["wrist" + sd]]
        eq["db" + sd[1]] = [grip.tolist(), ax.tolist()]
        P.leg(sd, V(s * 0.150, 0.077, -0.01), V(s * 0.2, 0, 1), RY(s * 10))

    both(a)
    P.solve()
    return P, eq, dict(delt=0.2 + 0.8 * p)


# ---------- 6. Rueda abdominal ----------
def rueda(R, p):
    P = Pose(R)
    kn = V(0, 0.066 + 0.022 * p, 0)
    th = np.linalg.norm(R.head[R.ix["lowerleg01.L"]] - R.head[R.ix["upperleg01.L"]])
    t = np.radians(lerp(-4, 50, p))
    hip = kn + V(0, np.cos(t) * th, np.sin(t) * th)  # la cadera avanza con las rodillas fijas
    P.root = RX(lerp(33, 80, smooth(-0.15, 1, p)))
    P.pos = hip + V(0, -0.0, 0)
    P.spine(lumbar=lerp(30, 10, p), thor=lerp(16, 5, p), neck=lerp(-12, -10, p), head=lerp(-6, -14, p))
    el = smooth(0.1, 1, p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * 24 * el), "shoulder01" + sd: RZ(s * 12 * el)}))
    P.solve()
    sh = (P.at("upperarm01.L") + P.at("upperarm01.R")) / 2
    wr = 0.105
    y = wr
    reach = 0.628
    dy = sh[1] - y
    dz = np.sqrt(max(reach**2 - dy**2 - 0.10**2, 0))
    z = sh[2] + dz
    g = 0.145

    def a(sd, s):
        fd = nz(V(0, y, z) - sh)
        P.arm(
            sd, V(s * g, y, z), V(-s, 0, 0), fd * 1 + V(0, 0.10, 0), V(s * 1, 0.35, -0.1), off=(0.60, 0.034)
        )
        P.fist(sd)
        hp = P.at("upperleg01" + sd)
        P.leg(sd, V(s * 0.115, 0.086, -0.45), V(s * 0.02, -1, 0.55), RX(166))

    both(a)
    P.solve()
    return P, dict(wheel=[0, y, z]), dict(abs=0.3 + 0.7 * p, delt=0.2)


ALL = dict(banca=banca, maquina=maquina, militar=militar, fondos=fondos, lateral=lateral, rueda=rueda)

"""Martes, Tirón A: p=0 es el arranque (brazos o piernas estirados) y p=1 la contracción."""

from comun import *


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


# ---------- 1. Remo Pendlay ----------
def pendlay(R, p):
    P = Pose(R)
    P.root = RX(87)
    P.spine(lumbar=-3, thor=0, neck=-16, head=-14)
    r = smooth(0.15, 1, p)  # las escápulas se juntan con el tirón
    g = 0.36
    sh = llevar_hombros(P, V(0, 0.868, 0.215))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(-12, 13, r)) @ RZ(s * 2 * r)}))
    P.solve()
    # del piso (los discos miden 22,5 cm de radio) a las costillas bajas; sube derecho
    # hasta pasar las rodillas y recién ahí se acerca al cuerpo
    piso, pecho = V(0, 0.225, 0.120), sh + P.root @ V(0, -0.180, 0.150)
    bar = V(0, lerp(piso[1], pecho[1], p), lerp(piso[2], pecho[2], smooth(0.72, 1, p)))

    def a(sd, s):
        grip = V(s * g, bar[1], bar[2])
        P.arm(sd, grip, V(-s, 0, 0), V(0, -1, 0), codo_sobre(R, P, sd, grip + V(0, 0.07, 0), 0.03))
        agarra(P, sd)
        P.leg(sd, V(s * 0.150, 0.077, -0.045), V(s * 0.30, 0, 1), RY(s * 10))

    both(a)
    P.solve()
    return P, dict(bar=[0, bar[1], bar[2]]), dict(lat=p, tra=p, delt=0.4 * p, bic=0.5 * p)


# ---------- 2. Dominadas en agarre neutro ----------
def dominadas(R, p):
    P = Pose(R)
    H, g = 2.32, 0.225
    P.root = RX(lerp(-3, -15, smooth(0, 1, p)))
    P.spine(lumbar=lerp(-2, -5, p), thor=lerp(-2, -9, p), neck=lerp(-4, 2, p), head=lerp(-8, 4, p))
    # primero bajan los hombros con el brazo estirado y recién después se dobla el codo
    cuelga = 1 - smooth(0, 0.17, p)
    despega = 1 - smooth(0.2, 0.6, p)  # si el hombro gira todo junto, la piel se pliega
    sube = max(0, (p - 0.17) / 0.83)
    both(
        lambda sd, s: P.loc.update(
            {
                "clavicle" + sd: RZ(s * (17 * cuelga + 5 * despega - 7)) @ RY(s * 9 * p),
                "shoulder01" + sd: RZ(s * 14 * despega),
            }
        )
    )
    llevar_hombros(P, V(0, H - lerp(0.617, 0.118, sube), lerp(-0.035, -0.225, smooth(0, 0.9, p))))

    def a(sd, s):
        P.arm(
            sd, V(s * g, H, 0), V(0, 0, -1), V(0, 1, 0), V(s * 0.55, -1, 0.12 + 0.25 * p), off=(0.60, 0.034)
        )
        agarra(P, sd)
        hp = P.at("upperleg01" + sd)
        P.leg(sd, hp + V(-s * 0.02, -0.80, -0.30 + 0.03 * s), V(s * 0.12, 0, 1), RX(58))

    both(a)
    P.solve()
    return P, dict(barY=H, g=g), dict(lat=0.2 + 0.8 * p, bic=0.8 * p, tra=0.6 * p)


# ---------- 3. Remo en T ----------
def remot(R, p):
    P = Pose(R)
    P.root = RX(40)
    P.spine(lumbar=-3, thor=-1, neck=-12, head=-12)
    r = smooth(0.15, 1, p)
    sh = llevar_hombros(P, V(0, 1.215, 0.08))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(-9, 13, r)) @ RZ(s * -2 * r)}))
    P.solve()
    piv = V(0, 0.075, -1.50)  # la barra gira sobre la base: la mano va en un arco
    largo = np.linalg.norm(V(0, 0.600, 0.105) - piv)
    t0 = np.arctan2(0.600 - piv[1], 0.105 - piv[2])
    panza = sh + P.root @ V(0, -0.350, 0.190)
    t1 = np.arctan2(panza[1] - piv[1], panza[2] - piv[2])
    t = lerp(t0, t1, p)
    dir_ = V(0, np.sin(t), np.cos(t))
    m = piv + dir_ * largo

    def a(sd, s):
        P.arm(sd, m + V(s * 0.078, 0, 0), dir_, V(0, -1, 0), V(s * 0.45, 0.5, -1))
        agarra(P, sd)
        P.leg(sd, V(s * 0.235, 0.077, -0.02), V(s * 0.45, 0, 1), RY(s * 16))

    both(a)
    P.solve()
    return P, dict(piv=piv.tolist(), mano=m.tolist(), dir=dir_.tolist()), dict(lat=p, tra=p, bic=0.6 * p)


# ---------- 4. Pájaro invertido ----------
def pajaro(R, p):
    P = Pose(R)
    P.root = RX(72)
    P.spine(lumbar=-3, thor=0, neck=-10, head=-10)
    llevar_hombros(P, V(0, 1.02, 0.20))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(-7, 7, p))}))
    P.solve()
    abajo, cabeza = P.root @ V(0, 0, 1), P.root @ V(0, 1, 0)
    ab = np.radians(lerp(7, 84, p))
    eq = {}

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        lado = V(s, 0, 0)
        d = nz(np.sin(ab) * lado + np.cos(ab) * abajo + 0.10 * cabeza)
        afuera = np.cos(ab) * lado - np.sin(ab) * abajo  # hacia donde se dobla el codo
        ax = nz(cabeza - (cabeza @ d) * d)
        grip = S + d * 0.614
        P.arm(sd, grip, ax, d - 0.10 * afuera, afuera, off=(0.62, 0.034))
        agarra(P, sd, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), ax.tolist()]
        P.leg(sd, V(s * 0.150, 0.077, 0.02), V(s * 0.25, 0, 1), RY(s * 10))

    both(a)
    P.solve()
    return P, eq, dict(delt=0.2 + 0.8 * p, tra=0.7 * p)


# ---------- 5. Curl predicador ----------
def predicador(R, p):
    P = Pose(R)
    P.root = RX(6)
    P.spine(lumbar=4, thor=6, neck=2, head=8)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * -13) @ RZ(s * 3)}))
    llevar_hombros(P, V(0, 1.115, 0.06))
    baja = np.radians(49)  # inclinación del apoyo
    flex = np.radians(lerp(13, 120, p))
    eq = {}

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        L1 = np.linalg.norm(R.head[R.ix["lowerarm01" + sd]] - R.head[R.ix["upperarm01" + sd]])
        L2 = np.linalg.norm(R.head[R.ix["wrist" + sd]] - R.head[R.ix["lowerarm01" + sd]])
        x = V(s * 0.012, 0, 0)
        E = S + L1 * nz(V(0, -np.sin(baja), np.cos(baja)) + x)
        f = flex - baja
        fd = nz(V(0, np.sin(f), np.cos(f)))
        W = E + L2 * fd
        up = V(0, np.cos(f), -np.sin(f))  # la palma mira para arriba
        off = (0.60, 0.034)
        point = fd + up * 0.10
        grip = muneca(R, sd, W, V(s, 0, 0), point, off)
        P.arm(sd, grip, V(s, 0, 0), point, E - (S + W) / 2, off=off)
        agarra(P, sd)
        P.leg(sd, V(s * 0.235, 0.077, 0.36), V(s * 0.30, 0.8, 1), RY(s * 12))
        eq["g" + sd[1]] = grip.tolist()

    both(a)
    P.solve()
    bar = (V(*eq["gL"]) + V(*eq["gR"])) / 2
    return P, dict(bar=[0, bar[1], bar[2]], baja=float(baja)), dict(bic=0.15 + 0.85 * p)


# ---------- 6. Elevación de rodillas en silla romana ----------
def silla(R, p):
    P = Pose(R)
    # al final la pelvis se enrolla: es lo que hace trabajar al abdomen y no solo a la cadera
    enr = 27 * smooth(0.35, 1, p)
    P.root = RX(-enr)
    P.spine(lumbar=enr * 0.95, thor=1 + 5 * p, neck=2, head=4 + 6 * p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * -7)}))
    llevar_hombros(P, V(0, 1.665, 0.0))
    muslo = np.radians(lerp(4, 112, p))  # desde la vertical hacia adelante
    rod = np.radians(lerp(12, 100, smooth(0, 0.8, p)))
    eq = {}

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        L1 = np.linalg.norm(R.head[R.ix["lowerarm01" + sd]] - R.head[R.ix["upperarm01" + sd]])
        L2 = np.linalg.norm(R.head[R.ix["wrist" + sd]] - R.head[R.ix["lowerarm01" + sd]])
        E = S + L1 * nz(V(s * 0.16, -1, 0.10))
        W = E + L2 * nz(V(-s * 0.06, 0.05, 1))
        off = (0.45, 0.036)
        grip = muneca(R, sd, W, V(0, 1, 0), V(0, 0, 1), off)
        P.arm(sd, grip, V(0, 1, 0), V(0, 0, 1), E - (S + W) / 2, off=off)
        agarra(P, sd, curl=(70, 80, 45))
        eq["codo" + sd[1]] = E.tolist()
        eq["mano" + sd[1]] = grip.tolist()
        hp = P.at("upperleg01" + sd)
        T1 = np.linalg.norm(R.head[R.ix["lowerleg01" + sd]] - R.head[R.ix["upperleg01" + sd]])
        T2 = np.linalg.norm(R.head[R.ix["foot" + sd]] - R.head[R.ix["lowerleg01" + sd]])
        K = hp + T1 * nz(V(-s * 0.06, -np.cos(muslo), np.sin(muslo)))
        q = muslo - rod
        A = K + T2 * nz(V(-s * 0.03, -np.cos(q), np.sin(q)))
        P.leg(sd, A, K - (hp + A) / 2, RX(lerp(34, 24, p)))

    both(a)
    P.solve()
    return P, eq, dict(abs=0.15 + 0.85 * p)


ALL = dict(
    pendlay=pendlay, dominadas=dominadas, remot=remot, pajaro=pajaro, predicador=predicador, silla=silla
)

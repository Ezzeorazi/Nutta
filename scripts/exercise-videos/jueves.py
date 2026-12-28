"""Jueves, Empuje B: p=0 es el arranque y p=1 la otra punta (contraído, salvo en los que arrancan arriba)."""

from comun import *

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


# ---------- 1. Press inclinado con mancuernas ----------
def inclinado(R, p):
    P = Pose(R)
    banco = np.radians(30)
    P.root = RX(-55)
    P.pos = V(0, 0.565, 0)
    P.spine(lumbar=-8, thor=-4, neck=9, head=9)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(2, 9, p)) @ RZ(s * -3)}))
    P.solve()
    ab, atras = np.radians(56), np.radians(15)
    eq = {}

    def a(sd, s):
        # abajo el codo queda apenas por detrás del pecho; arriba, la mano sobre el hombro
        abajo = P.root @ V(s * np.sin(ab) * np.cos(atras), -np.cos(ab) * np.cos(atras), -np.sin(atras))
        u = desde(V(s * 0.03, 1, 0.10), abajo, p)
        f = desde(V(-s * 0.14, 1, -0.04), V(-s * 0.02, 1, 0.02), p)
        g = np.radians(lerp(14, 28, p))  # muñecas apenas giradas: ni prono puro ni neutro
        eje = V(-s * np.cos(g), 0, -np.sin(g))
        eje = nz(eje - (eje @ nz(f)) * nz(f))
        grip = brazo(R, P, sd, u, f, eje, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), eje.tolist()]
        P.leg(sd, V(s * 0.250, 0.077, 0.46), V(s * 0.22, 1, 0.45), RY(s * 14))

    both(a)
    P.solve()
    eq["sale"] = [0, np.cos(banco), np.sin(banco)]
    return P, eq, dict(pec=0.35 + 0.65 * p, tri=0.7 * (1 - p), delt=0.5)


# ---------- 2. Aperturas con cable ----------
def aperturas(R, p):
    P = Pose(R)
    P.root = RX(9)
    P.spine(lumbar=-3, thor=-5 + 5 * p, neck=-3, head=-3)
    c = smooth(0.1, 1, p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(11, -13, c)) @ RZ(s * -3)}))
    llevar_caderas(P, V(0, 0.985, 0.0))
    eq = {}
    dobla = np.radians(24)  # el codo no cambia: solo gira el hombro

    def a(sd, s):
        # de los brazos abiertos (un poco por detrás del pecho) a las manos juntas adelante
        q = np.radians(lerp(-12, 103, p))
        baja = np.radians(lerp(3, 24, p))
        d = V(s * np.cos(q) * np.cos(baja), -np.sin(baja), np.sin(q) * np.cos(baja))
        atras = V(s * np.sin(q), 0, -np.cos(q))  # para afuera del abrazo: hacia ahí apunta el codo
        codo = nz(atras + V(0, -0.45, 0))
        codo = nz(codo - (codo @ d) * d)
        u = np.cos(dobla / 2) * d + np.sin(dobla / 2) * codo
        f = np.cos(dobla / 2) * d - np.sin(dobla / 2) * codo
        eje = nz(np.cross(f, atras) * s)
        eje = eje if eje[1] > 0 else -eje  # pulgar para arriba, palmas enfrentadas
        grip = brazo(R, P, sd, u, f, eje)
        eq["man" + sd[1]] = [grip.tolist(), eje.tolist()]
        # un pie adelante: el cuerpo no se va con el tirón de las poleas
        z = 0.25 if s > 0 else -0.27
        P.leg(
            sd,
            V(s * 0.115, 0.077 if s > 0 else 0.100, z),
            V(s * 0.12, 0, 1),
            RY(s * 6) @ RX(0 if s > 0 else 9),
        )
        P.punta[sd] = 0 if s > 0 else 9

    both(a)
    P.solve()
    return P, dict(**eq, polea=[1.12, 1.70, -0.06]), dict(pec=0.25 + 0.75 * p, delt=0.3 * p)


# ---------- 3. Press Arnold ----------
def arnold(R, p):
    P = Pose(R)
    P.root = RX(-9)
    P.pos = V(0, 0.60, -0.02)
    P.spine(lumbar=-3, thor=-3, neck=5, head=4)
    arriba = smooth(0.35, 1, p)
    both(
        lambda sd, s: P.loc.update(
            {
                "clavicle" + sd: RZ(s * (1 + 17 * arriba)) @ RY(s * -8 * (1 - arriba)),
                "shoulder01" + sd: RZ(s * 10 * arriba),
            }
        )
    )
    P.solve()
    eq = {}

    def a(sd, s):
        # codos adelante → codos afuera → brazos arriba
        k = (V(s * 0.16, -0.74, 0.66), V(s * 0.86, 0.02, 0.50), V(s * 0.17, 1, 0.03))
        u = desde(desde(k[0], k[1], min(1, 1.25 * p)), desde(k[1], k[2], p), smooth(0, 1, p))
        f = desde(V(-s * 0.05, 1, 0.02), V(-s * 0.16, 1, 0.02), p)
        g = np.radians(lerp(0, 180, smooth(0.0, 0.85, p)))  # palmas a la cara → palmas al frente
        eje = V(s * np.cos(g), 0, -np.sin(g))
        eje = nz(eje - (eje @ nz(f)) * nz(f))
        grip = brazo(R, P, sd, u, f, eje, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), eje.tolist()]
        P.leg(sd, V(s * 0.225, 0.077, 0.42), V(s * 0.18, 0.8, 1), RY(s * 12))

    both(a)
    P.solve()
    eq["sale"] = (P.root @ V(0, 0, 1)).tolist()
    return P, eq, dict(delt=0.4 + 0.6 * p, tri=0.7 * p)


# ---------- 4. Elevación lateral en polea ----------
def latpolea(R, p):
    """Trabaja el brazo derecho; la polea está a la izquierda y la otra mano se agarra de la torre."""
    P = Pose(R)
    P.spine(lumbar=-1, thor=0, neck=-2, head=-2)
    up = smooth(0.35, 1, p)
    P.loc["clavicle.R"] = RZ(-(-3 + 8 * up))
    P.loc["shoulder01.R"] = RZ(-4 * up)
    P.loc["clavicle.L"] = RZ(-3)
    llevar_caderas(P, V(0, 1.006, 0.0))
    s, sd = -1, ".R"
    ab, plano = np.radians(lerp(-24, 85, p)), np.radians(20)
    # cruzado por delante abajo, y en el plano de la escápula arriba
    d = nz(
        V(
            s * np.sin(ab) * np.cos(plano),
            -np.cos(ab),
            abs(np.sin(ab)) * np.sin(plano) + 0.42 * (1 - p) ** 1.5,
        )
    )
    dobla = np.radians(lerp(14, 18, p))
    adelante = nz(V(0, 0, 1) - d[2] * d)
    codo = nz(-adelante + V(s * 0.35 * (1 - p), 0.30 * p, 0))
    codo = nz(codo - (codo @ d) * d)
    u = np.cos(dobla / 2) * d + np.sin(dobla / 2) * codo
    f = np.cos(dobla / 2) * d - np.sin(dobla / 2) * codo
    eje = nz(adelante - (adelante @ f) * f)
    grip = brazo(R, P, sd, u, f, eje, off=(0.62, 0.034))
    # la mano libre, en el caño de la torre
    P.arm(".L", V(0.550, 1.16, 0.20), V(0, 1, 0), V(0.9, 0, 0.55), V(0.35, -1, -0.45), off=(0.55, 0.036))
    agarra(P, ".L")
    both(lambda sd, s: P.leg(sd, V(s * 0.145, 0.077, -0.01), V(s * 0.2, 0, 1), RY(s * 10)))
    P.solve()
    eq = dict(man=[grip.tolist(), eje.tolist()], lado=-1, polea=[0.62, 0.2, 0.25])
    return P, eq, dict(delt=0.2 + 0.8 * p)


# ---------- 5. Skull crusher con barra Z ----------
def frances(R, p):
    P = Pose(R)
    P.root = RX(-90)
    P.pos = V(0, 0.565, 0.0)
    P.spine(lumbar=-10, thor=-5, neck=10, head=8)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * 3) @ RZ(s * 6)}))
    P.solve()
    atras = np.radians(28)  # el brazo queda quieto, apenas llevado hacia la cabeza
    flex = np.radians(lerp(7, 101, p))
    t = atras + flex
    tilt = np.radians(24)  # lo que quiebra la barra Z donde van las manos
    h = V(0, -np.sin(t), -np.cos(t))
    eq = {}

    def a(sd, s):
        u = V(-s * 0.06, np.cos(atras), -np.sin(atras))
        eje = nz(V(-s * np.cos(tilt), 0, 0) + np.sin(tilt) * h)
        x = 0.0
        for _ in range(8):  # cuánto se cierra el antebrazo para que la mano caiga en su lugar de la barra
            f = nz(V(-s * x, np.cos(t), -np.sin(t)))
            S = P.at("upperarm01" + sd)
            W = S + BRAZO * (nz(u) + f)
            g = muneca(R, sd, W, eje, f, (0.60, 0.034))
            x += (abs(g[0]) - 0.150) / 0.30
        grip = brazo(R, P, sd, u, f, eje)
        eq["g" + sd[1]] = grip.tolist()
        P.leg(sd, V(s * 0.255, 0.077, 0.40), V(s * 0.25, 1, 0.55), RY(s * 14))

    both(a)
    P.solve()
    bar = (V(*eq["gL"]) + V(*eq["gR"])) / 2
    return (
        P,
        dict(bar=[0, bar[1], bar[2]], giro=float(t), atras=float(atras)),
        dict(tri=0.25 + 0.75 * (1 - p)),
    )


# ---------- 6. Jalón de tríceps con cuerda ----------
def jalontri(R, p):
    P = Pose(R)
    P.root = RX(13)
    P.spine(lumbar=-2, thor=0, neck=-4, head=-4)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * -4)}))
    llevar_caderas(P, V(0, 0.985, -0.03))
    polea = V(0, 2.02, 0.50)
    flex = np.radians(lerp(112, 6, p))
    abre = smooth(0.45, 1, p)
    eq = {}
    S = {sd: P.at("upperarm01" + sd) for sd in (L, Rr)}
    codo = np.radians(4)  # brazo casi a plomo, y no se mueve
    fs, gs = {}, {}

    def dirs(sd, s):
        u = V(s * lerp(0.07, 0.10, p), -np.cos(codo), np.sin(codo))
        f = V(-s * lerp(0.42, 0.02, smooth(0, 0.9, p)), -np.cos(codo + flex), np.sin(codo + flex))
        fs[sd] = (nz(u), nz(f))
        gs[sd] = S[sd] + BRAZO * (nz(u) + nz(f)) + 0.065 * nz(f)

    both(dirs)
    # la cuerda se junta en un punto del cable, a 24 cm de cada mano
    m = (gs[L] + gs[Rr]) / 2
    nudo = m + nz(polea - m) * np.sqrt(max(0.25**2 - gs[L][0] ** 2, 0.01))

    def a(sd, s):
        u, f = fs[sd]
        c = nz(nudo - gs[sd])
        # la cuerda dobla al salir del puño: la muñeca no puede seguirla del todo
        eje = nz(c - 0.80 * (c @ f) * f + V(0, 0, 0.35 * abre))
        eje = nz(eje - 0.6 * (eje @ f) * f)
        grip = brazo(R, P, sd, u, f, eje)
        eq["man" + sd[1]] = [grip.tolist(), eje.tolist()]
        P.leg(sd, V(s * 0.135, 0.077, -0.02 + 0.02 * s), V(s * 0.2, 0, 1), RY(s * 9))

    both(a)
    P.solve()
    return P, dict(**eq, nudo=nudo.tolist(), polea=polea.tolist()), dict(tri=0.2 + 0.8 * p)


ALL = dict(
    inclinado=inclinado,
    aperturas=aperturas,
    arnold=arnold,
    latpolea=latpolea,
    frances=frances,
    jalontri=jalontri,
)

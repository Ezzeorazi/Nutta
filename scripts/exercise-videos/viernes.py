"""Viernes, Tirón B: p=0 es el arranque y p=1 la contracción (en el pullover, la mancuerna atrás)."""

from comun import *


def hasta(S, a, b, r):
    """Punto de la recta que va de `a` hacia `b` a distancia `r` de S (el más cercano a b)."""
    d = nz(b - a)
    m = (S - a) @ d
    q = r * r - (S - a) @ (S - a) + m * m
    return a + d * (m + np.sqrt(max(q, 0)))


# ---------- 1. Jalón al pecho con barra en V ----------
def jalonv(R, p):
    P = Pose(R)
    P.root = RX(-lerp(2, 10, smooth(0, 0.8, p)))
    P.spine(lumbar=-3, thor=lerp(-2, -7, p), neck=lerp(-3, 5, p), head=lerp(-8, 2, p))
    # primero bajan los hombros con el brazo estirado y recién después se dobla el codo
    cuelga, despega = 1 - smooth(0, 0.2, p), 1 - smooth(0.2, 0.65, p)
    both(
        lambda sd, s: P.loc.update(
            {
                "clavicle" + sd: RZ(s * (16 * cuelga + 5 * despega - 6)) @ RY(s * lerp(-4, 9, p)),
                "shoulder01" + sd: RZ(s * 14 * despega),
            }
        )
    )
    llevar_caderas(P, V(0, 0.585, -0.05))
    polea = V(0, 2.14, 0.16)
    pecho = V(0, 0.985, 0.065)  # la barra termina casi tocando la parte alta del pecho
    S = hombros(P)
    llega = lerp(0.606, np.linalg.norm(pecho - S), smooth(0.04, 1, p))
    m = hasta(S, pecho, polea, llega)
    sube = nz(polea - m)
    eje = nz(V(0, 0, -1) + sube[2] * sube)  # agarres paralelos, perpendiculares al cable

    def a(sd, s):
        polo = V(s * lerp(0.75, 0.50, p), -1, lerp(0.30, -0.45, p))
        P.arm(sd, m + V(s * 0.072, 0, 0), eje, sube + V(0, 0, 0.25 * p), polo, off=(0.60, 0.034))
        agarra(P, sd)
        P.leg(sd, V(s * 0.190, 0.077, 0.36), V(s * 0.16, 0.8, 1), RY(s * 10))

    both(a)
    P.solve()
    eq = dict(man=m.tolist(), sube=sube.tolist(), polea=polea.tolist())
    return P, eq, dict(lat=0.2 + 0.8 * p, bic=0.7 * p, tra=0.6 * p)


# ---------- 2. Remo con apoyo en el pecho ----------
def remopecho(R, p):
    P = Pose(R)
    cae = 53  # el torso va a 37° del piso, acostado boca abajo en el respaldo
    P.root = RX(cae)
    P.spine(lumbar=-2, thor=0, neck=-14, head=-10)
    r = smooth(0.1, 1, p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(-10, 13, r)) @ RZ(s * -4 * r)}))
    llevar_hombros(P, V(0, 1.14, 0.26))
    torso, pecho = P.root @ V(0, 1, 0), P.root @ V(0, 0, 1)
    eq = {}

    def a(sd, s):
        atras = V(s * 0.34, 0, 0) - 0.90 * torso - 0.42 * pecho  # el codo va hacia la cadera
        u = desde(V(s * 0.05, -1, 0.02), atras, p)
        f = desde(V(-s * 0.02, -1, 0.03), V(-s * 0.06, -1, 0.10), p)
        eje = V(-s * lerp(0.25, 0.05, p), 0, 1)
        eje = nz(eje - (eje @ f) * f)
        grip = brazo(R, P, sd, u, f, eje, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), eje.tolist()]
        A, pie = pie_en_punta(P, sd, V(s * 0.150, 0, -0.62), 48, s * 6)
        P.leg(sd, A, V(s * 0.25, -0.2, 1), pie)

    both(a)
    P.solve()
    eq.update(cae=cae)
    return P, eq, dict(lat=0.15 + 0.85 * p, tra=0.9 * p, bic=0.6 * p, delt=0.4 * p)


# ---------- 3. Pullover con mancuerna ----------
def pullover(R, p):
    P = Pose(R)
    P.root = RX(-90)
    P.pos = V(0, 0.565, 0.0)
    P.spine(lumbar=-9, thor=-5, neck=9, head=8)
    k = smooth(0.2, 1, p)
    both(
        lambda sd, s: P.loc.update(
            {
                "clavicle" + sd: RY(s * lerp(-6, 0, k)) @ RZ(s * lerp(2, 16, k)),
                "shoulder01" + sd: RZ(s * 12 * k),
            }
        )
    )
    P.solve()
    t = np.radians(lerp(2, 84, p))  # cuánto se fueron los brazos hacia atrás
    d = V(0, np.cos(t), -np.sin(t))
    dobla = np.radians(28)  # el codo no cambia
    tilt = np.radians(lerp(0, 38, p))
    pesa = V(0, np.cos(tilt), -np.sin(tilt))  # del disco de abajo al de arriba
    eq = {}

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        afuera = V(s, 0, 0)
        # palmas contra el disco de arriba, con los dedos hacia el lado de la cabeza
        punta = V(-s * 0.10, -np.sin(tilt), -np.cos(tilt))
        punta = nz(punta - (punta @ pesa) * pesa)
        eje = nz(np.cross(pesa, punta) * s)
        eje = eje if eje[0] * s < 0 else -eje
        x = 0.30
        for _ in range(10):  # cuánto se cierran los brazos para que las palmas se junten en el medio
            dd = nz(d - x * afuera)
            co = nz(afuera - (afuera @ dd) * dd)
            u, f = (np.cos(dobla / 2) * dd + e * np.sin(dobla / 2) * co for e in (1, -1))
            W = S + BRAZO * (u + f)
            g = muneca(R, sd, W, eje, punta, (0.72, 0.016))
            x += (abs(g[0]) - 0.052) / 0.55
        grip = brazo(R, P, sd, u, f, eje, off=(0.72, 0.016), punta=punta, curl=(10, 16, 12))
        # el índice pasa por debajo del disco, donde es más ancho; los otros dan la vuelta al borde
        P.fist(sd, curl=(-3, 5, 14))
        indice = {k: P.loc[k] for k in (f"finger2-{j}{sd}" for j in (1, 2, 3))}
        P.fist(sd, curl=(2, 30, 24), thumb=(-22, -14, -8))
        P.loc.update(indice)
        eq["m" + sd[1]] = grip.tolist()
        P.leg(sd, V(s * 0.255, 0.077, 0.40), V(s * 0.25, 1, 0.55), RY(s * 14))

    both(a)
    P.solve()
    m = (V(*eq["mL"]) + V(*eq["mR"])) / 2
    return P, dict(**eq, man=[0, m[1], m[2]], pesa=pesa.tolist()), dict(lat=0.3 + 0.7 * p, pec=0.6 * p)


# ---------- 4. Face pull ----------
def facepull(R, p):
    P = Pose(R)
    P.root = RX(lerp(1, -5, p))
    P.spine(lumbar=-1, thor=-2 * p, neck=-1, head=-1)
    r = smooth(0.05, 1, p)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(-13, 13, r)) @ RZ(s * 3)}))
    llevar_caderas(P, V(0, 0.990, -0.02))
    polea = V(0, 1.72, 1.42)
    eq, gs, ds = {}, {}, {}

    def dirs(sd, s):
        # brazos estirados al frente → codos altos y abiertos, manos al lado de las orejas
        u = desde(V(s * 0.02, 0.06, 1), V(s * 1, -0.08, -0.12), smooth(0, 1, p))
        f = desde(V(-s * 0.16, 0.16, 1), V(-s * 0.75, 0.74, 0.35), smooth(0, 1, p))
        ds[sd] = (u, f)
        gs[sd] = P.at("upperarm01" + sd) + BRAZO * (u + f) + 0.065 * f

    both(dirs)
    m = (gs[L] + gs[Rr]) / 2
    nudo = m + nz(polea - m) * np.sqrt(max(0.38**2 - gs[L][0] ** 2, 0.01))

    def a(sd, s):
        u, f = ds[sd]
        # los pulgares miran hacia atrás: la cuerda entra por el meñique y el tope queda del lado del pulgar
        c = nz(gs[sd] - nudo)
        eje = nz(c + V(0, lerp(1.1, 0, p), 0))
        eje = nz(eje - 0.7 * (eje @ f) * f)
        grip = brazo(R, P, sd, u, f, eje)
        eq["man" + sd[1]] = [grip.tolist(), eje.tolist()]
        P.leg(sd, V(s * 0.125, 0.077, 0.17 if s > 0 else -0.17), V(s * 0.15, 0, 1), RY(s * 8))

    both(a)
    P.solve()
    return P, dict(**eq, nudo=nudo.tolist(), polea=polea.tolist()), dict(delt=0.25 + 0.75 * p, tra=0.8 * p)


# ---------- 5. Curl con cable ----------
def curlcable(R, p):
    P = Pose(R)
    P.root = RX(-1)
    P.spine(lumbar=-1, thor=-2, neck=1, head=2)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * -5) @ RY(s * 4)}))
    llevar_caderas(P, V(0, 1.004, -0.02))
    flex = np.radians(lerp(9, 128, p))
    polea = V(0, 0.20, 0.72)
    eq = {}

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        u = V(s * 0.10, -1, 0.05)
        x = 0.0
        eje = V(s, 0, 0)  # palmas para arriba
        for _ in range(8):
            f = nz(V(s * x, -np.cos(flex), np.sin(flex)))
            g = muneca(R, sd, S + BRAZO * (nz(u) + f), eje, f, (0.60, 0.034))
            x += (0.215 - abs(g[0])) / 0.30
        grip = brazo(R, P, sd, u, f, eje)
        eq["g" + sd[1]] = grip.tolist()
        P.leg(sd, V(s * 0.150, 0.077, -0.02), V(s * 0.2, 0, 1), RY(s * 10))

    both(a)
    P.solve()
    b = (V(*eq["gL"]) + V(*eq["gR"])) / 2
    return P, dict(bar=[0, b[1], b[2]], polea=polea.tolist()), dict(bic=0.15 + 0.85 * p)


# ---------- 6. Curl martillo cruzado ----------
def cruzado(R, p):
    """Trabaja el brazo derecho, que cruza hacia el hombro izquierdo; el otro espera con su mancuerna."""
    P = Pose(R)
    P.spine(lumbar=-1, thor=-1, neck=0, head=1)
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * -4)}))
    llevar_caderas(P, V(0, 1.006, 0.0))
    eq = {}

    def a(sd, s):
        q = p if s < 0 else 0
        flex = np.radians(lerp(10, 117, q))
        cruza = np.radians(lerp(0, 63, smooth(0.15, 0.95, q)))
        frente = V(-s * np.sin(cruza), 0, np.cos(cruza))
        u = V(s * lerp(0.17, 0.05, q), -1, lerp(0.02, 0.36, smooth(0.1, 0.8, q)))
        f = np.cos(flex) * V(0, -1, 0) + np.sin(flex) * frente
        eje = np.sin(flex) * V(0, 1, 0) + np.cos(flex) * frente  # el pulgar va adelante todo el recorrido
        grip = brazo(R, P, sd, u, f, eje, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), eje.tolist()]
        P.leg(sd, V(s * 0.140, 0.077, -0.01), V(s * 0.2, 0, 1), RY(s * 10))

    both(a)
    P.solve()
    return P, dict(**eq, lado=-1), dict(bic=0.15 + 0.85 * p)


ALL = dict(
    jalonv=jalonv,
    remopecho=remopecho,
    pullover=pullover,
    facepull=facepull,
    curlcable=curlcable,
    cruzado=cruzado,
)

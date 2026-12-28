"""Miércoles, Pierna A: p=0 es el arranque de la repetición y p=1 la otra punta."""

from comun import *


def pie_en_punta(P, sd, apoyo, g, giro=0):
    """Tobillo y pie con la parte de adelante apoyada en `apoyo` y el talón levantado g grados."""
    R_ = RY(giro) @ RX(g)
    P.punta[sd] = max(g, 0)
    # al doblar, la suela se hunde un poco: se compensa para que apoye y no atraviese
    hunde = V(0, 0.014 * np.sin(np.radians(max(g, 0))), 0)
    return apoyo + hunde + R_ @ V(0, 0.077, -0.1185), R_


# ---------- 1. Hack squat ----------
def hack(R, p):
    P = Pose(R)
    f = np.radians(38)  # cuánto se acuesta el respaldo desde la vertical
    sube, sale = V(0, np.cos(f), -np.sin(f)), V(0, np.sin(f), np.cos(f))
    P.root = RX(-38)
    P.spine(lumbar=1, thor=2, neck=8, head=9)
    tob = V(0, 0.385, 0.40)
    llevar_caderas(P, tob + sube * lerp(0.880, 0.480, p) - sale * 0.215)
    pl = 22  # inclinación de la plataforma
    eq = dict(sube=sube.tolist(), sale=sale.tolist(), plat=pl, tob=tob.tolist())

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        grip = S + V(s * 0.080, 0, 0) - sube * 0.010 + sale * 0.215
        P.arm(sd, grip, sube, sale, -sube + V(s * 0.35, 0, 0))
        agarra(P, sd)
        eq["mano" + sd[1]] = grip.tolist()
        P.leg(sd, tob + V(s * 0.185, 0, 0), RX(-38) @ V(s * 0.30, 0.2, 1), RX(-pl) @ RY(s * 14))

    both(a)
    P.solve()
    eq["hombro"] = hombros(P).tolist()
    return P, eq, dict(qua=0.35 + 0.65 * p, glu=0.3 + 0.5 * p)


# ---------- 2. Zancada caminando ----------
PASO = 1.0


def zancada(R, p):
    # Tres pasos seguidos, alternando la pierna: el video avanza siempre y nunca retrocede.
    t = min(3 * p, 3 - 1e-9)
    n = int(t)
    u = t - n
    ad, at = (L, Rr) if n % 2 == 0 else (Rr, L)
    sg = 1 if ad == L else -1
    z0 = n * PASO
    v, w = min(1, 2 * u), max(0, 2 * u - 1)  # bajada y subida
    P = Pose(R)
    hondo = smooth(0.05, 1, v) * (1 - smooth(0, 0.95, w))
    P.root = RX(3 + 7 * hondo)
    P.spine(lumbar=0, thor=1, neck=-1 - 3 * hondo, head=-2 - 3 * hondo)
    z = lerp(0, 0.665, smooth(0, 0.93, v)) + (1 - 0.665) * smooth(0, 1, w)
    llevar_caderas(P, V(0, lerp(0.990, 0.542, hondo), z0 - 0.02 + z))
    x = 0.105
    # la pierna de adelante da el paso, pisa con el talón y recién ahí carga el peso
    k = smooth(0, 0.62, v)
    aire = np.sin(np.pi * k)
    P.leg(
        ad,
        V(sg * x, 0.077 + 0.085 * aire, z0 + PASO * k),
        V(sg * 0.10, 0.1, 1),
        RY(sg * 6) @ RX(lerp(0, 14, aire) - 16 * k * (1 - smooth(0.58, 0.74, v))),
    )
    # la de atrás levanta el talón y se queda en la punta; al subir, pasa adelante
    g = 58 * smooth(0.10, 0.85, v)
    A, pie = pie_en_punta(P, at, V(-sg * x, 0, z0 + 0.1185), g)
    if w > 0:
        k = smooth(0.10, 0.97, w)
        g = 58 * (1 - smooth(0.25, 0.95, w)) + 14 * np.sin(np.pi * k)
        dobla = 58 * (1 - smooth(0.05, 0.40, w))
        pie = RX(g)
        P.punta[at] = dobla
        A = lerp(A, V(-sg * x, 0, z0 + PASO), k)
        # la altura sale de la suela: la punta pasa a unos centímetros del piso
        r, q = np.radians(g), np.radians(dobla)
        A[1] = 0.077 * np.cos(r) + 0.1185 * np.sin(r) + 0.105 * np.sin(max(r - q, 0))
        A[1] += 0.014 * np.sin(q) + 0.025 * np.sin(np.pi * k)
    P.leg(at, A, V(-sg * 0.06, -0.9 * hondo, 1), pie)
    eq = dict(lado=sg * smooth(0.10, 0.60, v) * (1 - smooth(0.55, 1, w)), frente=sg)

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        d = nz(V(s * 0.16, -1, 0.02))
        grip = S + d * 0.612
        P.arm(sd, grip, V(0, 0, 1), d, V(s * 0.5, 0, -1), off=(0.62, 0.034))
        agarra(P, sd, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), [0, 0, 1]]

    both(a)
    P.solve()
    return P, eq, dict(qua=0.3 + 0.7 * hondo, glu=0.3 + 0.7 * hondo)


# ---------- 3. Peso muerto rumano ----------
def rumano(R, p):
    P = Pose(R)
    P.root = RX(lerp(-1, 76, p))
    P.spine(lumbar=-3 * p, thor=lerp(0, -2, p), neck=lerp(0, -12, p), head=lerp(0, -12, p))
    ca, mu = np.radians(lerp(4, -5, p)), np.radians(lerp(6, 27, p))  # canilla y muslo
    A = V(0, 0.077, 0)
    K_ = A + CANILLA * V(0, np.cos(ca), np.sin(ca))
    llevar_caderas(P, K_ + MUSLO * 0.985 * V(0, np.cos(mu), -np.sin(mu)))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(s * lerp(2, -3, p)) @ RZ(s * -3)}))
    P.solve()
    both(lambda sd, s: P.leg(sd, A + V(s * 0.135, 0, 0), V(s * 0.20, 0, 1), RY(s * 9)))
    # la barra baja pegada a la pierna: se busca la piel a la altura de la barra
    H = R.malla(P)
    pier = np.r_[R.pierna > 0.5, np.zeros(len(H) - len(R.pierna), bool)]
    S = hombros(P)
    ys, zs = np.linspace(0.2, 1.0, 81), []
    for yy in ys:
        zs.append(H[pier & (abs(H[:, 1] - yy) < 0.02), 2].max())
    zs = np.convolve(np.pad(zs, 4, "edge"), np.ones(9) / 9, "valid")
    y = S[1] - 0.6
    for _ in range(12):
        zz = np.interp(y, ys, zs) + 0.014 + 0.007
        y = S[1] - np.sqrt(0.607**2 - (S[2] - zz) ** 2 - 0.055**2)
    bar = V(0, y, zz)

    def a(sd, s):
        grip = V(s * 0.275, bar[1], bar[2])
        d = nz(grip - P.at("upperarm01" + sd))
        P.arm(sd, grip, V(-s, 0, 0), d, V(s * 0.6, 0, -1))
        agarra(P, sd)

    both(a)
    P.solve()
    recta = [float(np.interp(h, ys, zs)) + 0.021 for h in (0.86, 0.30)]
    return P, dict(bar=bar.tolist(), recta=recta), dict(ham=0.25 + 0.75 * p, glu=0.4 + 0.6 * p, lat=0.3)


# ---------- 4. Curl de pierna tumbado, a una pierna ----------
def curlpierna(R, p):
    P = Pose(R)
    P.root = RX(97)  # boca abajo, con la cadera en el punto más alto del banco
    P.spine(lumbar=-4, thor=-6, neck=-14, head=-10)
    llevar_caderas(P, V(0, 0.80, 0))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RZ(s * 4)}))
    P.solve()
    cae = 9  # el muslo baja un poco desde la cadera
    eq = {}

    def pierna(sd, s, flex):
        c = P.at("upperleg01" + sd)
        m, q = np.radians(cae), np.radians(flex - cae)
        k = c + MUSLO * nz(V(s * 0.09, -np.sin(m), -np.cos(m)))
        d = V(0, np.sin(q), -np.cos(q))
        t = k + CANILLA * 0.999 * d
        pierna_a(P, sd, k + V(0, -0.02, 0), t, RX(90 + flex - cae + 14))
        return d, V(0, np.cos(q), np.sin(q))

    d, atras = pierna(L, 1, lerp(9, 122, p))
    pierna(Rr, -1, 7)
    P.solve()
    k = P.at("lowerleg01.L")
    rod = k + d * 0.375 + atras * 0.088  # el rodillo, arriba del talón
    eq = dict(rodillo=rod.tolist(), eje=k.tolist(), lado=1, cae=cae, panza=(P.root @ V(0, 0, 1)).tolist())

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        W = S + V(s * 0.035, -0.285, 0.235)
        off = (0.45, 0.036)
        grip = muneca(R, sd, W, V(0, 1, 0.15), V(0, 0, 1), off)
        P.arm(sd, grip, V(0, 1, 0.15), V(0, 0, 1), V(s * 0.25, -1, -0.8), off=off)
        agarra(P, sd, curl=(70, 80, 45))
        eq["mano" + sd[1]] = grip.tolist()

    both(a)
    P.solve()
    return P, eq, dict(ham=0.2 + 0.8 * p, gas=0.5 * p)


# ---------- 5 y 6. Aductores y abductores en máquina ----------
def _sentado(R, abre):
    P = Pose(R)
    P.root = RX(-14)
    P.spine(lumbar=3, thor=4, neck=5, head=3)
    llevar_caderas(P, V(0, 0.625, 0))
    eq = dict(abre=abre, sale=(P.root @ V(0, 0, 1)).tolist())
    g = np.radians(abre)

    def a(sd, s):
        c = P.at("upperleg01" + sd)
        k = c + MUSLO * nz(V(s * np.sin(g), -0.02, np.cos(g)))
        fuera = V(s * np.sin(g), 0, np.cos(g))
        t = k + CANILLA * 0.999 * nz(V(0, -1, 0) + 0.10 * fuera)
        pierna_a(P, sd, k, t, RY(s * (abre + 4)))
        S = P.at("upperarm01" + sd)
        grip = V(s * 0.345, 0.635, -0.135)  # detrás de la cadera, para no tapar el glúteo
        P.arm(sd, grip, V(0, 0.1, 1), V(-s * 0.05, -1, 0), V(s * 0.6, 0, -1))
        agarra(P, sd)
        eq["mano" + sd[1]] = grip.tolist()

    both(a)
    P.solve()
    return P, eq


def aduccion(R, p):
    P, eq = _sentado(R, lerp(43, 7, p))
    return P, eq, {}


def abduccion(R, p):
    P, eq = _sentado(R, lerp(5, 41, p))
    return P, eq, dict(glu=0.4 * p)


# ---------- 7. Elevación de talones sentado ----------
def talones(R, p):
    P = Pose(R)
    P.root = RX(5)
    P.spine(lumbar=2, thor=5, neck=1, head=4)
    apoyo = V(0, 0.190, 0.590)
    llevar_caderas(P, V(0, apoyo[1] + 0.077 + 0.458, 0))
    g = lerp(-17, 34, p)

    def a(sd, s):
        A, pie = pie_en_punta(P, sd, apoyo + V(s * 0.125, 0, 0), g, s * 4)
        P.leg(sd, A, V(s * 0.02, 1, 0.6), pie)

    both(a)
    P.solve()
    k = (P.at("lowerleg01.L") + P.at("lowerleg01.R")) / 2
    muslo = nz(k - caderas(P))
    arriba = V(0, muslo[2], -muslo[1])
    alm = k - muslo * 0.085 + arriba * 0.128  # la almohadilla, sobre los muslos

    def b(sd, s):
        grip = alm + V(s * 0.130, 0.060, 0.125)
        P.arm(sd, grip, V(-s, 0, 0), V(0, -0.30, 1), V(s * 0.55, -1, -0.3))
        agarra(P, sd)

    both(b)
    P.solve()
    return (
        P,
        dict(alm=alm.tolist(), apoyo=apoyo.tolist(), manija=(alm + V(0, 0.060, 0.125)).tolist()),
        dict(gas=0.3 + 0.4 * p, sol=0.3 + 0.7 * p),
    )


ALL = dict(
    hack=hack,
    zancada=zancada,
    rumano=rumano,
    curlpierna=curlpierna,
    aduccion=aduccion,
    abduccion=abduccion,
    talones=talones,
)

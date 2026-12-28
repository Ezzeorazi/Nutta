"""Core opcional: los cinco movimientos del circuito, que van en un solo video (circuito.html).

En los que alternan de lado, p recorre la vuelta entera: p=0 y p=1 son la misma pose.
"""

from comun import *

COLCHONETA = 0.016  # espesor
ABIERTA = (-14, -10, -8)  # dedos de una mano plana en el piso
PESA = 0.240  # del piso al centro de la manija, con la pesa rusa parada


def orienta(baja, eje):
    """Cómo está puesta la pesa rusa: hacia dónde cuelga la bola y para dónde corre la manija."""
    baja = nz(np.asarray(baja, float))
    eje = np.asarray(eje, float)
    return baja, nz(eje - (eje @ baja) * baja)


def pesa(grip, baja, eje):
    return dict(pesa=np.asarray(grip).tolist(), baja=baja.tolist(), eje=eje.tolist())


def tramo(a, b, u):
    return smooth(a, b, u)


ESTIRADA = 0.931  # de la cadera al tobillo, con la rodilla apenas sin trabar


def punteras(P, x, g, piso=0.0):
    """Dónde apoyan las punteras en una plancha para que las piernas queden estiradas."""
    c = P.at("upperleg01.L")
    dy, dz = pie_en_punta(P, L, V(0, piso, 0), g)[0][1:]
    return -np.sqrt(ESTIRADA**2 - (c[1] - dy) ** 2 - (x - c[0]) ** 2) + c[2] - dz


# ---------- 1. Arrastres en plancha alta ----------
def arrastre(R, p):
    # Media vuelta cada mano. La que trabaja se despega, cruza por debajo, arrastra y vuelve.
    media, u = (0, 2 * p) if p < 0.5 else (1, 2 * p - 1)
    s = -1 if media == 0 else 1  # primero la derecha, que busca la pesa del lado izquierdo
    sd, otro = (Rr, L) if s < 0 else (L, Rr)
    P = Pose(R)
    linea = 25.0
    P.root = RX(90 - linea)
    P.spine(lumbar=3, thor=3, neck=-6, head=-3)
    fuera = tramo(0, 0.22, u) * (1 - tramo(0.80, 1, u))  # la mano está en el aire
    S = llevar_hombros(P, V(-s * 0.007 * fuera, 0.594, 0.50))
    zp = punteras(P, 0.215, 72)
    for q, g in ((L, 1), (Rr, -1)):
        A, pie = pie_en_punta(P, q, V(g * 0.215, 0, zp), 72)
        P.leg(q, A, V(g * 0.05, -1, 0.3), pie)

    mano = lambda g: V(g * 0.235, 0.026, 0.535)
    plana = dict(axis=lambda g: V(-g, 0.06, 0.18), punta=V(0, -0.06, 1))
    z = S[2] - 0.235
    x = -s * 0.150 * (1 - 2 * tramo(0.40, 0.76, u))  # la pesa va de un lado al otro
    giro = np.radians(-45 + 90 * tramo(0.40, 0.76, u))
    eje = V(-s * np.cos(giro), 0, np.sin(giro))
    grip = V(x, PESA, z)

    # la de apoyo, abierta en el piso
    g = -s
    P.arm(otro, mano(g), plana["axis"](g), plana["punta"], V(g * 0.6, 0.2, -1), off=(0.60, 0.0))
    P.fist(otro, curl=ABIERTA, thumb=(-32, -4, 0))
    # la que trabaja
    va = tramo(0.04, 0.34, u) * (1 - tramo(0.80, 1.0, u))
    aire = V(0, 0.08 * np.sin(np.pi * va), 0)
    destino = lerp(mano(s), grip, va) + aire
    cierra = tramo(0.26, 0.38, u) * (1 - tramo(0.78, 0.88, u))
    baja = nz(grip - P.at("upperarm01" + sd))
    P.arm(
        sd,
        destino,
        desde(plana["axis"](s), eje, va),
        desde(plana["punta"], nz(baja * V(0.6, 1, 0.6)), va),
        V(s * 0.8, 0.2, -1),
        off=(0.60, 0.034 * va),
    )
    if va > 0.5:
        agarra(P, sd, curl=tuple(lerp(0, c, cierra) for c in (62, 80, 46)))
    else:
        P.fist(sd, curl=ABIERTA, thumb=(-32, -4, 0))
    P.solve()
    return P, pesa(grip, *orienta((0, -1, 0), eje)), dict(abs=0.5 + 0.3 * fuera)


# ---------- 2. Leñador con una rodilla en el piso ----------
def arrodillado(P, sd, s, x, z):
    """Rodilla en el piso y empeine apoyado, con el muslo a plomo."""
    P.leg(sd, V(s * x, 0.088, z - 0.455), V(0, -1, 0.55), RX(166))


def lenador(R, p):
    # p=0: la pesa afuera de la cadera de la rodilla apoyada (derecha). p=1: arriba del hombro contrario.
    P = Pose(R)
    gira = lerp(-30, 32, p)
    P.root = RX(lerp(5, 0, p)) @ RY(gira * 0.10)
    for k, w in dict(spine05=0.12, spine04=0.16, spine03=0.18, spine02=0.22, spine01=0.22).items():
        P.loc[k] = RY(gira * w) @ RX(lerp(3.0, -1.0, p))
    P.loc["neck01"] = RY(-gira * 0.30)
    P.loc["neck02"] = RY(-gira * 0.20)
    P.loc["head"] = RX(lerp(6, -4, p))
    llevar_caderas(P, V(0, 0.552, 0))
    P.leg(L, V(0.135, 0.077, 0.455), V(0.16, 1, 0.9), RY(4))
    arrodillado(P, Rr, -1, 0.115, 0.0)
    P.solve()
    S = hombros(P)
    # recorrido en arco por delante del cuerpo
    a, b, c = V(-0.33, 0.475, 0.20), V(0.02, 0.98, 0.95), V(0.45, 1.235, 0.34)
    grip = (1 - p) ** 2 * a + 2 * p * (1 - p) * b + p**2 * c
    brazos = nz(grip - S)
    baja, eje = orienta(brazos * 0.9 + V(0, -0.55, 0), P.G[R.ix["spine01"]] @ V(1, 0, 0))
    both(lambda sd, s: P.loc.update({"clavicle" + sd: RY(-s * lerp(9, 12, p)) @ RZ(s * lerp(0, 12, p))}))
    P.solve()

    def m(sd, s):
        g = grip + eje * s * 0.040
        d = nz(g - P.at("upperarm01" + sd))
        P.arm(sd, g, -s * eje, nz(d * 0.6 + baja * 0.5), V(s * 0.9, -0.7, -0.2), off=(0.62, 0.034))
        agarra(P, sd, curl=(62, 80, 46))

    both(m)
    P.solve()
    return P, pesa(grip, baja, eje), dict(abs=0.5, delt=0.3 * p)


# ---------- 3. Dead bug ----------
def deadbug(R, p):
    # Brazo derecho con pierna izquierda, y después al revés; en el medio, todo arriba.
    media, u = (0, 2 * p) if p < 0.5 else (1, 2 * p - 1)
    v = tramo(0, 0.46, u) * (1 - tramo(0.56, 1, u))
    P = Pose(R)
    P.root = RX(-90)
    P.spine(lumbar=5, thor=2, neck=4, head=2)
    llevar_hombros(P, V(0, 0.115, -0.46))
    y = R.H[:, 1]
    espalda = (y > 1.02) & (y < 1.5) & (np.abs(R.H[:, 0]) < 0.16)
    piel = np.percentile(R.malla(P)[: len(y)][espalda, 1], 1)
    P.pos = P.pos + V(0, COLCHONETA - 0.004 - piel, 0)
    P.solve()
    rad = np.radians

    def m(sd, s):
        lejos = v if (s < 0) == (media == 0) else 0  # este brazo
        pierna = v if (s > 0) == (media == 0) else 0  # esta pierna
        al, be = rad(lerp(92, 13, pierna)), rad(lerp(2, 7, pierna))
        muslo, canilla = V(0, np.sin(al), np.cos(al)), V(0, np.sin(be), np.cos(be))
        hip = P.at("upperleg01" + sd)
        tob = hip + MUSLO * muslo + CANILLA * 0.998 * canilla + V(-s * 0.015, 0, 0)
        P.leg(sd, tob, V(0, 1, 0.6), RX(-90 - lerp(2, 7, pierna) + lerp(4, 14, pierna)))
        ab = rad(lerp(0, 80, lejos))
        d = V(s * 0.02, np.cos(ab), -np.sin(ab))
        brazo(R, P, sd, d, d + V(0, 0, -0.01), V(0, -np.sin(ab), -np.cos(ab)), curl=(10, 12, 8))
        for j, g in ((1, 8), (2, 4), (3, 4)):
            P.loc[f"finger1-{j}{sd}"] = RZ(-s * g)

    both(m)
    P.solve()
    c = P.at("spine04")
    return P, dict(cintura=[0, COLCHONETA, float(c[2])], estira=v), dict(abs=0.5 + 0.4 * v)


# ---------- 4. Around the world, de rodillas ----------
def vuelta(R, p):
    # La pesa sale de adelante, pasa por la derecha, atrás, y vuelve por la izquierda.
    P = Pose(R)
    t = 2 * np.pi * p
    P.root = RX(3)
    P.spine(lumbar=0, thor=1 + 2 * np.cos(t), neck=0, head=2)
    llevar_caderas(P, V(0.006 * np.sin(t), 0.552, 0))
    both(lambda sd, s: arrodillado(P, sd, s, 0.13, 0.0))
    # atrás pasa más cerca y más alta que adelante: hasta ahí llegan los brazos
    sitio = lambda f, rx: V(
        -rx * np.sin(f),
        0.480 + 0.036 * np.cos(f) ** 2 - 0.012 * np.cos(f),
        0.302 * np.cos(f) + 0.028 * np.cos(f) ** 2 + 0.005,
    )
    grip = sitio(t, 0.385)
    # la manija va siempre a lo largo del recorrido, y la bola cuelga apenas hacia afuera
    eje = V(np.cos(t), 0, np.sin(t))
    afuera = V(-np.sin(t), 0, np.cos(t))
    baja, eje = orienta(V(0, -1, 0) + 0.12 * afuera, eje)
    cambio = lambda f: max(0.0, np.cos(2 * f)) ** 6  # 1 adelante y atrás, cuando la agarran las dos

    def m(sd, s):
        # la derecha lleva la primera mitad y la izquierda la segunda; la otra vuelve suelta por su lado
        lleva = (p <= 0.5) == (s < 0)
        k = cambio(t)
        adentro = 1 if np.cos(t) > 0 else -1
        if lleva:
            g, e = grip + eje * s * 0.040 * k * adentro, eje * -s
            suelta = 0
        else:
            f = 2 * np.pi - t
            suelta = 1 - k
            mio = lerp(sitio(f, 0.385), V(s * 0.300, 0.445, 0.10 * np.cos(f)), 0.75 * suelta)
            otro_eje = V(np.cos(f), 0, np.sin(f))
            g = mio + eje * s * 0.040 * k * adentro
            e = otro_eje * -s
        S = P.at("upperarm01" + sd)
        d = nz(g - S)
        P.arm(sd, g, e, nz(d + V(0, -0.35, 0)), V(s * 0.7, 0.1, -0.8), off=(0.62, 0.034))
        c = lerp(1, 0.35, suelta)
        agarra(P, sd, curl=(62 * c, 80 * c, 46 * c), pulgar=(40 * c, 52 * c, 60 * c))

    both(m)
    P.solve()
    return P, pesa(grip, baja, eje), dict(abs=0.5)


# ---------- 5. Plancha sobre los antebrazos ----------
def plancha_frente(R, p):
    # p=0: la cadera caída. p=1: todo en línea.
    P = Pose(R)
    base = COLCHONETA + 0.030

    def cuerpo(p):
        P.root = RX(90 - lerp(3, 11, p))
        P.spine(lumbar=lerp(-18, 1, p), thor=lerp(-8, 3, p), neck=lerp(2, -7, p), head=lerp(2, -4, p))
        llevar_hombros(P, V(0, base + BRAZO * 0.999, 0.42))

    cuerpo(1)
    zp = punteras(P, 0.120, 78, COLCHONETA)
    cuerpo(p)

    def m(sd, s):
        A, pie = pie_en_punta(P, sd, V(s * 0.120, COLCHONETA, zp), 78)
        P.leg(sd, A, V(0, -1, 0.3), pie)
        S = P.at("upperarm01" + sd)
        codo = V(S[0] + s * 0.004, base, 0.42)
        brazo(R, P, sd, codo - S, V(-s * 0.10, 0.02, 1), V(-s * 0.35, 1, 0))

    both(m)
    P.solve()
    return P, dict(codo=P.at("lowerarm01.L").tolist()), dict(abs=0.35 + 0.65 * p, glu=0.3 + 0.5 * p)


ALL = dict(arrastre=arrastre, lenador=lenador, deadbug=deadbug, vuelta=vuelta, plancha_frente=plancha_frente)

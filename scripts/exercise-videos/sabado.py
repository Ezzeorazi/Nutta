"""Sábado, Pierna B: p=0 es el arranque de la repetición y p=1 la otra punta."""

from comun import *

COLCHONETA = 0.016  # espesor


# ---------- 1. Puente de glúteos con barra, en el piso ----------
def puente(R, p):
    P = Pose(R)
    sube = lerp(-1.5, 35, p)  # cuánto queda el torso inclinado desde los hombros
    P.root = RX(-90 - sube)
    # la espalda alta y la cabeza se quedan apoyadas: lo que gira el torso lo devuelve el cuello
    P.spine(lumbar=0, thor=0.38 * sube)
    llevar_hombros(P, V(0, 0.115, -0.46))
    alta = (R.H[:, 1] > 1.25) & (R.H[:, 1] < 1.56) & (np.abs(R.H[:, 0]) < 0.20)
    piel = R.malla(P)[: len(alta)][alta, 1].min()
    P.pos = P.pos + V(0, COLCHONETA - 0.005 - piel, 0)  # la espalda se aplasta unos milímetros
    # el cuello se dobla lo justo para que la nuca apoye, y la cara queda mirando al techo
    c = R.ix["head"]
    nuca = R.H[(R.H[:, 1] > 1.66) & (R.H[:, 2] < 0.02)] - R.head[c]
    a, b = -40, 40
    for _ in range(20):
        m = (a + b) / 2
        P.spine(lumbar=0, thor=0.38 * sube, neck=m, head=0.62 * sube - m + 2)
        P.solve()
        toca = (nuca @ P.G[c].T + P.at("head"))[:, 1].min()
        a, b = (a, m) if toca > COLCHONETA - 0.003 else (m, b)
    both(lambda sd, s: P.leg(sd, V(s * 0.150, 0.077, 0.410), V(s * 0.16, 1, 0.25), RY(s * 10)))
    # la barra se apoya en el pliegue de la cadera, con la almohadilla de por medio
    n, t = P.root @ V(0, 0, 1), P.root @ V(0, 1, 0)
    bar = caderas(P) + n * lerp(0.182, 0.176, p) + t * lerp(0.078, 0.045, p)
    bar[0] = 0

    def a(sd, s):
        grip = V(s * 0.335, bar[1], bar[2])
        d = nz(grip - P.at("upperarm01" + sd))
        P.arm(sd, grip, V(-s, 0, 0), d, V(s * 0.7, -1, -0.1))
        agarra(P, sd)

    both(a)
    P.solve()
    return P, dict(bar=bar.tolist()), dict(glu=0.35 + 0.65 * p, ham=0.3 + 0.3 * p)


# ---------- 2. Step ups con mancuernas ----------
CAJON = 0.42


def stepup(R, p):
    P = Pose(R)
    P.root = RX(lerp(15, 3, p) + 6 * np.sin(np.pi * p) * (1 - p))
    P.spine(lumbar=0, thor=1, neck=-3 * (1 - p), head=-4 * (1 - p))
    z = lerp(0.03, 0.315, smooth(0, 0.80, p))
    llevar_caderas(P, V(0, lerp(0.980, CAJON + 0.077 + 0.932, p**1.12), z))
    # la izquierda trabaja: el pie entero queda arriba del cajón todo el tiempo
    P.leg(L, V(0.105, CAJON + 0.077, 0.335), V(0.10, 0.1, 1), RY(5))
    # la derecha se despega enseguida y sube colgando, sin apoyarse
    q = 0.13
    A, pie = pie_en_punta(P, Rr, V(-0.110, 0, 0.055), 34 * smooth(0, q, min(p, q)))
    if p > q:
        u = (p - q) / (1 - q)
        P.punta[Rr] = 34 * (1 - smooth(0, 0.25, u))
        pie = RX(lerp(34, 30, u))
        A = V(
            -0.110,
            lerp(A[1], CAJON + 0.155, smooth(-0.15, 1.05, u)),
            lerp(A[2], 0.010, smooth(0.1, 1, u)),
        )
    P.leg(Rr, A, V(-0.05, 0, 1), pie)
    eq = dict(lado=1, cajon=CAJON)

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        d = nz(V(s * 0.17, -1, -0.02))
        grip = S + d * 0.612
        P.arm(sd, grip, V(0, 0, 1), d, V(s * 0.5, 0, -1), off=(0.62, 0.034))
        agarra(P, sd, curl=(60, 80, 45))
        eq["db" + sd[1]] = [grip.tolist(), [0, 0, 1]]

    both(a)
    P.solve()
    return P, eq, dict(qua=1 - 0.6 * p, glu=0.9 - 0.4 * p)


# ---------- 3. Curl de piernas sentado ----------
def curlsentado(R, p):
    P = Pose(R)
    P.root = RX(-14)
    P.spine(lumbar=3, thor=4, neck=5, head=3)
    llevar_caderas(P, V(0, 0.715, 0))
    flex = lerp(12, 112, p)  # flexión de la rodilla
    q = np.radians(flex)
    canilla, atras = V(0, -np.sin(q), np.cos(q)), V(0, -np.cos(q), -np.sin(q))
    eq = dict(sale=(P.root @ V(0, 0, 1)).tolist())

    def a(sd, s):
        k = P.at("upperleg01" + sd) + MUSLO * nz(V(s * 0.02, 0.0, 1))
        pierna_a(P, sd, k, k + CANILLA * 0.999 * canilla, RX(flex - 90 - 4))
        grip = V(s * 0.345, 0.725, -0.110)
        P.arm(sd, grip, V(0, 0.1, 1), V(-s * 0.05, -1, 0), V(s * 0.6, 0, -1))
        agarra(P, sd)
        eq["mano" + sd[1]] = grip.tolist()

    both(a)
    P.solve()
    eje = (P.at("lowerleg01.L") + P.at("lowerleg01.R")) / 2
    # el rodillo empuja de atrás, justo arriba del talón
    eq.update(eje=eje.tolist(), rodillo=(eje + canilla * 0.375 + atras * 0.090).tolist())
    return P, eq, dict(ham=0.25 + 0.75 * p, gas=0.5 * p)


# ---------- 4. Elevación de talones en la hack ----------
def talonhack(R, p):
    P = Pose(R)
    f = np.radians(38)  # el respaldo, como en la hack squat
    sube, sale = V(0, np.cos(f), -np.sin(f)), V(0, np.sin(f), np.cos(f))
    P.root = RX(-38)
    P.spine(lumbar=1, thor=2, neck=8, head=9)
    pl = 30  # inclinación de la plataforma
    borde = V(0, 0.360, 0.560)  # la punta del pie va en el borde de abajo
    g = lerp(-17, 34, p)
    pies = {}

    def pie(sd, s):
        pies[sd] = pie_en_punta(P, sd, borde + V(s * 0.120, 0, 0), g, s * 4, piso=RX(-pl))

    both(pie)
    tob = (pies[L][0] + pies[Rr][0]) / 2
    # rodillas apenas flojas, siempre igual: el carro sube lo mismo que el talón
    llevar_caderas(P, tob + sube * 0.932 - sale * 0.040)
    eq = dict(sube=sube.tolist(), sale=sale.tolist(), plat=pl, tob=tob.tolist(), apoyo=borde.tolist())

    def a(sd, s):
        S = P.at("upperarm01" + sd)
        grip = S + V(s * 0.080, 0, 0) - sube * 0.010 + sale * 0.215
        P.arm(sd, grip, sube, sale, -sube + V(s * 0.35, 0, 0))
        agarra(P, sd)
        eq["mano" + sd[1]] = grip.tolist()
        P.leg(sd, pies[sd][0], RX(-38) @ V(s * 0.05, 0.2, 1), pies[sd][1])

    both(a)
    P.solve()
    eq["hombro"] = hombros(P).tolist()
    return P, eq, dict(gas=0.3 + 0.7 * p, sol=0.3 + 0.5 * p)


# ---------- 5. Plancha lateral ----------
LARGO = 0.936  # de la cadera al tobillo, con la pierna estirada


def plancha(R, p):
    # De costado sobre el lado derecho, mirando a +x y con la cabeza hacia +z.
    acostado = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]], float)
    base = COLCHONETA + 0.028  # del piso al hueso del antebrazo
    P = Pose(R)
    abajo = V(0, COLCHONETA + 0.054, 0)  # el tobillo derecho; el otro va encima
    linea = 17.0  # con la cadera arriba: el codo queda debajo del hombro y todo en una línea
    piernas = lerp(5.7, linea, p)
    encima = RX(-piernas) @ V(0, 0.100, 0)
    pies = abajo + encima / 2

    def cuerpo(alto, pelvis, costado):
        P.root = RX(-pelvis) @ acostado
        for k, w in dict(spine05=0.30, spine04=0.28, spine03=0.22, spine02=0.12, spine01=0.08).items():
            P.loc[k] = RZ(-costado * w)
        largo = LARGO
        llevar_caderas(P, pies + V(0, alto, np.sqrt(largo**2 - alto**2)))
        return P.at("upperarm01.R")

    sen = lambda g: np.sin(np.radians(g))
    mitad = pies
    pies = abajo + RX(-linea) @ V(0, 0.050, 0)
    S = cuerpo(LARGO * sen(linea), linea, 0)
    codo = V(S[0], base, S[2])
    pies = mitad
    # el torso se dobla de costado lo justo para que el hombro siga a un brazo del codo
    a, b = -10, 60
    for _ in range(24):
        m = (a + b) / 2
        S = cuerpo(LARGO * sen(piernas), lerp(9, linea, p), m)
        largo = np.linalg.norm(S - codo) if S[1] > codo[1] else 0
        a, b = (m, b) if largo < BRAZO * 0.9985 else (a, m)

    def pierna(sd, s):
        P.leg(sd, abajo + (encima if sd == L else 0), V(1, 0, 0), RX(-4) @ acostado)

    both(pierna)
    brazo(R, P, Rr, codo - P.at("upperarm01.R"), V(1, 0.10, 0.12), V(0, 1, 0))
    # el de arriba arranca apoyado en el muslo y termina apuntando al techo
    u = desde((0.12, -0.42, -0.90), (0.0, 1, 0.02), smooth(0, 1, p))
    v = desde((0.05, -0.50, -0.86), (0.02, 1, 0.05), smooth(0, 1, p))
    eje = desde((1, 0, 0), (0.25, 0, 1), p)
    mano = brazo(R, P, L, u, v, eje, curl=(10, 12, 8))
    for j, g in ((1, 8), (2, 4), (3, 4)):
        P.loc[f"finger1-{j}.L"] = RZ(-g)
    P.solve()
    eq = dict(codo=codo.tolist(), mano=np.asarray(mano).tolist(), pies=pies.tolist(), lado=-1)
    return P, eq, dict(abs=0.3 + 0.4 * p)


# ---------- 6. Hiperextensión lateral con mancuerna, en el banco a 45° ----------
def hiperlateral(R, p):
    # De costado sobre el lado derecho, mirando a +x y con la cabeza hacia +z. p=0 es arriba, en
    # línea; p=1, abajo del todo. Trabaja el lado izquierdo, que es el que mira al techo.
    acostado = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]], float)
    banco = RX(-45) @ acostado
    n, t = banco @ V(1, 0, 0), banco @ V(0, 1, 0)  # hacia arriba del banco, y de los pies a la cabeza
    P = Pose(R)
    h = lambda b: R.head[R.ix[b]]
    pelvis = (h("upperleg01.L") + h("upperleg01.R")) / 2
    apoyo = V(-0.165, 0.90, 0)  # el costado de la cadera, que es lo que va en la almohadilla
    planta = V(0, 0.240, -0.66)  # sobre la plataforma, entre los dos pies
    pies = planta + 0.077 * t
    # la cadera gira apenas sobre la almohadilla; el resto lo dobla la columna, repartido
    gira, costado = lerp(0, 3, p), lerp(0, 36, p)
    P.root = RX(gira) @ banco
    for k, w in dict(spine05=0.22, spine04=0.24, spine03=0.22, spine02=0.18, spine01=0.14).items():
        P.loc[k] = RZ(costado * w)
    fijo = pies + 0.905 * t + banco @ (apoyo - pelvis)
    llevar_caderas(P, fijo - P.root @ (apoyo - pelvis))
    # los pies van uno adelante del otro, para que el cuerpo no gire; cruzados así, las dos
    # canillas quedan a la misma altura y el rodillo traba las dos
    P.leg(Rr, pies + V(0.10, 0, 0) + 0.040 * n, V(1, 0, 0), banco @ RY(-6))
    P.leg(L, pies + V(-0.14, 0, 0) - 0.040 * n, V(1, 0, 0), banco @ RY(6))
    # el brazo de abajo cuelga a plomo con la mancuerna; no tira nunca
    grip = brazo(R, P, Rr, V(0.05, -1, 0.02), V(0.09, -1, 0.05), V(1, 0, 0), punta=V(0.03, -1, 0.03))
    # la mano de arriba queda en la cintura, pegada a la cadera
    P.loc["clavicle.L"] = RZ(-8 * p)  # el hombro acompaña, o el codo terminaba estirado
    P.solve()
    P.arm(
        L,
        P.at("root") + P.root @ (V(0.150, lerp(1.075, 1.095, p), 0.020) - h("root")),
        P.root @ V(0.25, 1, 0.35),
        P.root @ V(-0.22, -0.40, 0.9),
        P.root @ V(1, 0, -0.45),
        off=(0.60, 0.034),
    )
    P.fist(L, curl=(14, 20, 12), thumb=(4, 6, 6))
    P.solve()
    eq = dict(
        dbR=[grip.tolist(), [1, 0, 0]],
        planta=planta.tolist(),
        sale=n.tolist(),
        sube=t.tolist(),
        apoyo=fijo.tolist(),
        lado=1,
    )
    return P, eq, dict(abs=0.25)


ALL = dict(
    puente=puente,
    stepup=stepup,
    curlsentado=curlsentado,
    talonhack=talonhack,
    plancha=plancha,
    hiperlateral=hiperlateral,
)

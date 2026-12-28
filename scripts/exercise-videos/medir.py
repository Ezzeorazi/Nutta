"""Comprueba en números lo que los carteles afirman."""

import rig, ex, numpy as np, bake, sys

A = lambda a, b: np.degrees(np.arccos(np.clip(rig.nz(a) @ rig.nz(b), -1, 1)))


def K(n, p):
    R = ex.cuerpo(n)
    P, eq, fl = ex.ALL[n](R, p)
    H = R.malla(P, {k: v for k, v in fl.items() if k in R.bulge})
    eq.update(bake.support(n, R, H, eq))
    c = R.ix["head"]
    eq["menton"] = P.G[c] @ (np.array([0, 1.63, 0.125]) - R.head[c]) + P.at("head")
    return {k: np.array(v) if isinstance(v, list) else v for k, v in ex.key(P, **eq).items()}, H


def luz(H, a, b, r, donde=True):
    """Milímetros entre la piel y un caño de radio r que va de a a b; negativo si se atraviesan."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = rig.nz(b - a)
    t = (H - a) @ d
    q = np.linalg.norm(H - a - np.outer(t, d), axis=1)
    q = q[(t > 0) & (t < np.linalg.norm(b - a)) & donde]
    return round(1000 * (q.min() - r)) if len(q) else "lejos"


def lunes():
    k, H = K("banca", 1)
    u = k["elL"] - k["shL"]
    print(
        "banca: codo-torso",
        round(np.degrees(np.arctan2(u[0], u[2]))),
        "° | antebrazo vs vertical",
        round(A(k["wrL"] - k["elL"], [0, 1, 0])),
        "° | pecho→barra mm",
        round(
            1000
            * (k["bar"][1] - 0.014 - H[(abs(H[:, 0]) < 0.12) & (abs(H[:, 2] - k["bar"][2]) < 0.02), 1].max())
        ),
    )
    k, _ = K("maquina", 0.86)
    u = k["elL"] - k["shL"]
    print(
        "maquina: codo bajo hombro cm",
        round(100 * -u[1]),
        "| abducción",
        round(A(u * [1, 1, 0], [0, -1, 0])),
        "° | manija y",
        k["handle"][1].round(2),
        "pezón≈",
        round(H[:, 1].mean(), 2),
    )
    for p in (1, 0.8, 0.6, 0.5, 0.3, 0):
        k, H = K("militar", p)
        m = (abs(H[:, 0]) < 0.1) & (abs(H[:, 1] - k["bar"][1]) < 0.016)
        f = k["wrL"] - k["elL"]
        print(
            "militar p",
            p,
            "antebrazo vs vertical",
            round(A(f, [0, 1, 0])),
            "° dz codo-barra cm",
            round(100 * (k["elL"][2] - k["bar"][2]), 1),
            "| luz barra-cuerpo mm",
            round(1000 * (k["bar"][2] - 0.014 - H[m, 2].max())) if m.any() else "-",
        )
    for p in (0, 0.72, 1):
        k, _ = K("fondos", p)
        t = k["neck"] - k["hip"]
        u = k["elL"] - k["shL"]
        print(
            "fondos p",
            p,
            "inclinación",
            round(A(t, [0, 1, 0])),
            "° | brazo vs horizontal",
            round(np.degrees(np.arcsin(rig.nz(u)[1]))),
            "° | diagonal",
            round(np.degrees(np.arctan2(u[0], -u[2]))),
            "°",
        )
    for p in (0, 0.12, 1):
        k, _ = K("lateral", p)
        print(
            "lateral p",
            p,
            "flexión codo",
            round(A(k["elL"] - k["shL"], k["wrL"] - k["elL"])),
            "° | codo-hombro cm",
            round(100 * (k["elL"][1] - k["shL"][1]), 1),
            "| plano",
            round(np.degrees(np.arctan2(k["elL"][2] - k["shL"][2], k["elL"][0] - k["shL"][0]))),
            "°",
        )
    for p in (0, 0.86, 1):
        k, H = K("rueda", p)
        print(
            "rueda p",
            p,
            "flexión codo",
            round(A(k["elL"] - k["shL"], k["wrL"] - k["elL"])),
            "° miny",
            H[:, 1].min().round(3),
        )


def martes():
    for p in (0, 0.5, 0.8, 1):
        k, H = K("pendlay", p)
        t = k["neck"] - k["hip"]
        print(
            "pendlay p",
            p,
            "torso vs piso",
            round(np.degrees(np.arcsin(rig.nz(t)[1]))),
            "° | antebrazo vs vertical",
            round(A(k["wrL"] - k["elL"], [0, -1, 0])),
            "° | luz barra-cuerpo mm",
            luz(H, [-0.9, *k["bar"][1:]], [0.9, *k["bar"][1:]], 0.014, abs(H[:, 0]) < 0.25),
        )
    for p in (0, 0.16, 0.5, 1):
        k, _ = K("dominadas", p)
        print(
            "dominadas p",
            p,
            "flexión codo",
            round(A(k["elL"] - k["shL"], k["wrL"] - k["elL"])),
            "° | hombro-cuello cm",
            round(100 * (k["shL"][1] - k["neck"][1]), 1),
            "| cabeza sobre la barra cm",
            round(100 * (k["head"][1] - k["barY"])),
        )
    for p in (0, 0.5, 1):
        k, H = K("remot", p)
        t, m, d = k["neck"] - k["hip"], k["mano"], k["dir"]
        print(
            "remot p",
            p,
            "torso vs piso",
            round(np.degrees(np.arcsin(rig.nz(t)[1]))),
            "° | luz discos-cuerpo mm",
            luz(H, m + d * 0.24, m + d * 0.35, 0.14),
        )
    for p in (0, 0.5, 1):
        k, _ = K("pajaro", p)
        print(
            "pajaro p",
            p,
            "flexión codo",
            round(A(k["elL"] - k["shL"], k["wrL"] - k["elL"])),
            "° | codo-hombro cm",
            round(100 * (k["elL"][1] - k["shL"][1]), 1),
            "| torso vs piso",
            round(np.degrees(np.arcsin(rig.nz(k["neck"] - k["hip"])[1]))),
            "°",
        )
    for p in (0, 1):
        k, _ = K("predicador", p)
        print(
            "predicador p",
            p,
            "flexión codo",
            round(A(k["elL"] - k["shL"], k["wrL"] - k["elL"])),
            "° | antebrazo vs vertical",
            round(A(k["wrL"] - k["elL"], [0, 1, 0])),
            "°",
        )
    for p in (0, 1):
        k, _ = K("silla", p)
        t = k["kneeL"] - k["hipL"]
        print(
            "silla p",
            p,
            "muslo sobre la horizontal",
            round(np.degrees(np.arcsin(rig.nz(t)[1]))),
            "° | hombro cm",
            round(100 * k["shL"][1], 1),
        )


def miercoles():
    flexion = lambda k, s: A(k["knee" + s] - k["hip" + s], k["ank" + s] - k["knee" + s])
    for p in (0, 1):
        k, _ = K("hack", p)
        m = k["kneeL"] - k["hipL"]
        c = k["kneeL"] - k["ankL"]
        print(
            "hack p",
            p,
            "flexión rodilla",
            round(flexion(k, "L")),
            "° | muslo",
            round(np.degrees(np.arctan2(m[1], m[2]))),
            "° contra plataforma",
            k["plat"],
            "° | tobillo flexiona",
            round(np.degrees(np.arctan2(c[2], c[1])) + k["plat"]),
            "°",
        )
    for p in (0.1, 1 / 6, 1 / 3, 1 / 2):
        k, H = K("zancada", p)
        s, o = ("L", "R") if k["frente"] > 0 else ("R", "L")
        r = k["knee" + o]
        q = np.linalg.norm(H[:, [0, 2]] - r[[0, 2]], axis=1) < 0.06
        c = k["knee" + s] - k["ank" + s]
        t = k["neck"] - k["hip"]
        print(
            "zancada p",
            round(p, 2),
            "rodilla de atrás al piso mm",
            round(1000 * H[q, 1].min()),
            "| flexión adelante",
            round(flexion(k, s)),
            "° atrás",
            round(flexion(k, o)),
            "° | canilla",
            round(np.degrees(np.arctan2(c[2], c[1]))),
            "° | torso",
            round(np.degrees(np.arctan2(t[2], t[1]))),
            "°",
        )
    for p in (0, 0.45, 1):
        k, H = K("rumano", p)
        t = k["neck"] - k["hip"]
        print(
            "rumano p",
            p,
            "torso vs piso",
            round(np.degrees(np.arcsin(rig.nz(t)[1]))),
            "° | flexión rodilla",
            round(flexion(k, "L")),
            "° | luz barra-pierna mm",
            luz(H, [-0.2, *k["bar"][1:]], [0.2, *k["bar"][1:]], 0.014),
            "| barra-rodilla cm",
            round(100 * (k["bar"][1] - k["kneeL"][1])),
            "| barra-mitad del pie cm",
            round(100 * (k["bar"][2] - k["ankL"][2] - 0.06), 1),
        )
    for p in (0, 0.5, 1):
        k, _ = K("curlpierna", p)
        t = k["neck"] - k["hip"]
        print("curlpierna p", p, "flexión", round(flexion(k, "L")), "° la otra", round(flexion(k, "R")), "°")
    for n in ("aduccion", "abduccion"):
        for p in (0, 1):
            k, _ = K(n, p)
            a, b = k["kneeL"] - k["hipL"], k["kneeR"] - k["hipR"]
            print(n, "p", p, "entre muslos", round(A(a * [1, 0, 1], b * [1, 0, 1])), "°")
    for p in (0, 0.38, 1):
        k, H = K("talones", p)
        n = len(ex.cuerpo("talones").H)
        z = H[n:]
        print(
            "talones p",
            p,
            "flexión rodilla",
            round(flexion(k, "L")),
            "° | talón contra el apoyo cm",
            round(100 * (z[z[:, 2] < k["ankL"][2] - 0.02, 1].min() - k["apoyo"][1]), 1),
        )


def jueves():
    codo = lambda k, sd="L": round(A(k["el" + sd] - k["sh" + sd], k["wr" + sd] - k["el" + sd]))
    for p in (0, 0.5, 1):
        k, H = K("inclinado", p)
        t, n = k["neck"] - k["hip"], np.array(k["sale"])
        t = rig.nz(np.array([0, n[2], -n[1]]))  # a lo largo del respaldo, hacia la cabeza
        u = k["elL"] - k["shL"]
        print(
            "inclinado p",
            p,
            "respaldo",
            round(np.degrees(np.arcsin(t[1]))),
            "° torso",
            round(np.degrees(np.arcsin(rig.nz(k["neck"] - k["hip"])[1]))),
            "° | antebrazo vs vertical",
            round(A(k["wrL"] - k["elL"], [0, 1, 0])),
            "° | codo-torso",
            round(A(u - (u @ n) * n, -t)),
            "° | entre mancuernas cm",
            round(100 * (2 * k["dbL"][0][0] - 0.25 * abs(k["dbL"][1][0]))),
        )
    for p in (0, 0.3, 0.7, 1):
        k, _ = K("aperturas", p)
        print(
            "aperturas p",
            p,
            "codo",
            codo(k),
            "° | mano detrás del hombro cm",
            round(100 * (k["shL"][2] - k["manL"][0][2])),
            "| entre manos cm",
            round(200 * k["manL"][0][0]),
            "| polea sobre el hombro cm",
            round(100 * (k["polea"][1] - k["shL"][1])),
        )
    for p in (0, 0.3, 0.6, 1):
        k, _ = K("arnold", p)
        print(
            "arnold p",
            p,
            "codo",
            codo(k),
            "° | mancuerna-mentón cm",
            round(100 * (k["dbL"][0][1] - k["menton"][1])),
            "| pulgar",
            np.round(k["dbL"][1], 1),
            "| antebrazo vs vertical",
            round(A(k["wrL"] - k["elL"], [0, 1, 0])),
            "°",
        )
    for p in (0, 0.5, 1):
        k, H = K("latpolea", p)
        print(
            "latpolea p",
            p,
            "codo-hombro cm",
            round(100 * (k["elR"][1] - k["shR"][1]), 1),
            "| codo",
            codo(k, "R"),
            "° | mano pasa el centro cm",
            round(100 * k["man"][0][0]),
            "| luz cable-cuerpo mm",
            luz(H, k["polea"], k["man"][0], 0.0055, H[:, 0] > k["man"][0][0] + 0.12),
        )
    for p in (0, 0.5, 0.8, 0.9, 1):
        k, H = K("frances", p)
        cabeza = H[(H[:, 2] < k["neck"][2] - 0.08) & (abs(H[:, 0]) < 0.09)]
        print(
            "frances p",
            p,
            "codo",
            codo(k),
            "° | codo y",
            k["elL"].round(3),
            "| barra-cabeza mm",
            luz(cabeza, [-0.1, *k["bar"][1:]], [0.1, *k["bar"][1:]], 0.0135),
            "| detrás de la coronilla cm",
            round(100 * (cabeza[:, 2].min() - k["bar"][2]), 1),
        )
    for p in (0, 0.5, 1):
        k, H = K("jalontri", p)
        print(
            "jalontri p",
            p,
            "codo",
            codo(k),
            "° | codo en",
            k["elL"].round(3),
            "| entre manos cm",
            round(200 * k["manL"][0][0]),
            "| torso vs vertical",
            round(A(k["neck"] - k["hip"], [0, 1, 0])),
            "°",
        )


def viernes():
    codo = lambda k, sd="L": round(A(k["el" + sd] - k["sh" + sd], k["wr" + sd] - k["el" + sd]))
    vert = lambda k: round(A(k["neck"] - k["hip"], [0, 1, 0]))
    for p in (0, 0.5, 1):
        k, H = K("jalonv", p)
        piel = H[(abs(H[:, 0]) < 0.05) & (abs(H[:, 1] - k["man"][1]) < 0.02) & (H[:, 2] < k["man"][2] + 0.2)]
        print(
            "jalonv p",
            p,
            "codo",
            codo(k),
            "° | torso para atrás",
            vert(k),
            "° | puño-hombro en altura cm",
            round(100 * (k["man"][1] - k["shL"][1])),
            "| centro de la barra al pecho cm",
            round(100 * (k["man"][2] - piel[:, 2].max())) if len(piel) else "-",
            "| codo detrás del hombro cm",
            round(100 * (k["shL"][2] - k["elL"][2])),
        )
    for p in (0, 0.5, 1):
        k, _ = K("remopecho", p)
        t = rig.nz(k["neck"] - k["hip"])
        u = k["elL"] - k["shL"]
        print(
            "remopecho p",
            p,
            "banco",
            90 - k["cae"],
            "° torso",
            round(np.degrees(np.arcsin(t[1]))),
            "° | codo",
            codo(k),
            "° | brazo abierto del torso",
            round(np.degrees(np.arctan2(u[0], np.hypot(u[1], u[2])))),
            "° | antebrazo vs vertical",
            round(A(k["wrL"] - k["elL"], [0, -1, 0])),
            "° | mancuerna a la cadera cm",
            round(100 * abs((k["dbL"][0] - k["hipL"]) @ t)),
        )
    for p in (0, 0.5, 0.8, 1):
        k, H = K("pullover", p)
        cabeza = H[(H[:, 2] < k["neck"][2] - 0.05) & (abs(H[:, 0]) < 0.09) & (H[:, 1] < 0.82)]
        c = k["man"] - 0.164 * k["pesa"]
        cabeza = cabeza[np.linalg.norm(cabeza - k["head"], axis=1) < 0.26]
        print(
            "pullover p",
            p,
            "codo",
            codo(k),
            "° | brazos vs torso",
            round(A(k["wrL"] - k["shL"], k["hip"] - k["neck"])),
            "° | disco-cabeza mm (al menos)",
            round(1000 * (np.linalg.norm(cabeza - c, axis=1).min() - 0.093)),
        )
    for p in (0, 0.5, 1):
        k, H = K("facepull", p)
        c = H[(H[:, 1] > k["neck"][1] + 0.05) & (abs(H[:, 0]) < 0.1)]
        print(
            "facepull p",
            p,
            "codo",
            codo(k),
            "° | codo-hombro en altura cm",
            round(100 * (k["elL"][1] - k["shL"][1])),
            "| mano-centro de la cabeza cm: alto",
            round(100 * (k["manL"][0][1] - k["head"][1])),
            "largo",
            round(100 * (k["manL"][0][2] - k["head"][2])),
            "| entre manos cm",
            round(200 * k["manL"][0][0]),
            "| polea sobre los ojos cm",
            round(100 * (k["polea"][1] - k["head"][1] - 0.09)),
            "| nudo-cara cm",
            round(100 * (k["nudo"][2] - c[:, 2].max())),
        )
    for p in (0, 0.5, 1):
        k, _ = K("curlcable", p)
        print(
            "curlcable p",
            p,
            "codo",
            codo(k),
            "° | codo en",
            k["elL"].round(3),
            "| barra",
            np.round(k["bar"], 2),
        )
    for p in (0, 0.5, 1):
        k, _ = K("cruzado", p)
        print(
            "cruzado p",
            p,
            "codo",
            codo(k, "R"),
            "° | codo adelante del hombro cm",
            round(100 * (k["elR"][2] - k["shR"][2])),
            "| mano pasa el centro cm",
            round(100 * k["dbR"][0][0]),
            "| muñeca torcida",
            round(A(k["dbR"][1], k["wrR"] - k["elR"])) - 90,
            "°",
        )


def sabado():
    medio = lambda k, a: (k[a + "L"] + k[a + "R"]) / 2
    lado = lambda v: np.degrees(np.arctan2(v[1], v[2]))  # ángulo contra el piso, visto de costado
    for p in (0, 0.5, 1):
        k, H = K("puente", p)
        s, h, r, a = (medio(k, n) for n in ("sh", "hip", "knee", "ank"))
        b = H[: len(ex.cuerpo("puente").H)]
        y = ex.cuerpo("puente").H[:, 1]
        cola = (y > 0.85) & (y < 1.1) & (b[:, 0] ** 2 < 0.05)
        print(
            "puente p",
            p,
            "torso",
            round(lado(h - s)),
            "° muslo",
            round(lado(r - h)),
            "° | canilla vs vertical",
            round(A((r - a) * [0, 1, 1], [0, 1, 0])),
            "° | cola al piso mm",
            round(1000 * b[cola, 1].min()),
            "nuca",
            round(1000 * b[y > 1.66, 1].min()),
        )
    for p in (0, 0.3, 0.6, 1):
        k, H = K("stepup", p)
        t, m = k["neck"] - k["hip"], k["kneeL"] - k["hipL"]
        z = H[len(ex.cuerpo("stepup").H) :]
        d = z[z[:, 0] < 0]  # la zapatilla de la pierna que acompaña
        print(
            "stepup p",
            p,
            "muslo vs horizontal",
            round(np.degrees(np.arcsin(rig.nz(m)[1]))),
            "° | torso inclinado",
            round(A(t, [0, 1, 0])),
            "° | flexión",
            round(A(m, k["ankL"] - k["kneeL"])),
            "° | pie de atrás: piso mm",
            round(1000 * d[:, 1].min()),
            "al cajón mm",
            round(1000 * (0.22 - d[:, 2].max())),
        )
    for p in (0, 0.5, 1):
        k, H = K("curlsentado", p)
        c = rig.nz(k["rodillo"] - k["eje"])
        print(
            "curlsentado p",
            p,
            "flexión",
            round(A(k["kneeL"] - k["hipL"], k["ankL"] - k["kneeL"])),
            "° | rodillo-pierna mm",
            luz(H, k["rodillo"] - [0.23, 0, 0], k["rodillo"] + [0.23, 0, 0], 0.046),
            "| eje-rodilla mm",
            round(1000 * abs(k["kneeL"][1:] - k["eje"][1:]).max()),
            "| rodillo a",
            round(np.degrees(np.arctan2(-c[1], c[2]))),
            "°",
        )
    for p in (0, 0.33, 1):
        k, H = K("talonhack", p)
        z = H[len(ex.cuerpo("talonhack").H) :]
        g = np.radians(k["plat"])
        n = np.array([0, np.cos(g), -np.sin(g)])  # perpendicular a la plataforma
        t = z[z[:, 2] < k["ankL"][2]]
        print(
            "talonhack p",
            p,
            "flexión rodilla",
            round(A(k["kneeL"] - k["hipL"], k["ankL"] - k["kneeL"])),
            "° | talón contra la plataforma cm",
            round(100 * ((t - k["apoyo"]) @ n).min(), 1),
        )
    for p in (0, 0.5, 1):
        k, H = K("plancha", p)
        s, h, a = (medio(k, n) for n in ("sh", "hip", "ank"))
        u = k["shR"] - k["elR"]
        y = ex.cuerpo("plancha").H
        cola = (y[:, 1] > 0.85) & (y[:, 1] < 1.1) & (abs(y[:, 0]) < 0.25)
        print(
            "plancha p",
            p,
            "torso-piernas",
            round(lado(s - h) - lado(h - a)),
            "° | brazo vs vertical",
            round(A(u, [0, 1, 0])),
            "° | flexión",
            round(A(k["kneeL"] - k["hipL"], k["ankL"] - k["kneeL"])),
            "° | cadera a la colchoneta mm",
            round(1000 * (H[: len(y)][cola, 1].min() - 0.016)),
            "| punto más bajo mm",
            round(1000 * H[:, 1].min()),
        )

    for p in (0, 0.5, 1):
        k, H = K("hiperlateral", p)
        s, h, a = (medio(k, n) for n in ("sh", "hip", "ank"))
        piel = ex.cuerpo("hiperlateral").H
        b, x, y = H[: len(piel)], piel[:, 0], piel[:, 1]
        n, t, o = (np.array(k[c]) for c in ("sale", "sube", "planta"))
        # la suela de cada zapatilla contra la plataforma
        lejos = [((H[len(piel) :] - o) @ t)[H[len(piel) :, 0] * g > 0].min() for g in (1, -1)]
        # cuánto sobresale la almohadilla de la cadera: la cintura tiene que quedar libre
        cintura = b[(x < -0.05) & (x > -0.22) & (y > 1.06) & (y < 1.12)]
        can = np.abs((b - o) @ t - 0.235) < 0.05
        print(
            "hiperlateral p",
            p,
            "torso-piernas",
            round(lado(s - h) - lado(h - a)),
            "° | giro del torso",
            round(90 - A(k["shL"] - k["shR"], [1, 0, 0])),
            "° | brazo vs vertical",
            round(A(k["shR"] - k["wrR"], [0, 1, 0])),
            "° | suelas mm",
            [round(1000 * v) for v in lejos],
            "| cintura a la almohadilla mm",
            round(1000 * ((cintura - k["apoyo"]) @ t).min() - 100),
            "| canillas al rodillo mm",
            [round(1000 * (k["tobillos"] - (b[can & (x * g > 0)] @ n).max())) for g in (1, -1)],
            "| mancuerna al piso cm",
            round(100 * (k["dbR"][0][1] - 0.054)),
        )


def core():
    medio = lambda k, n: (k[n + "L"] + k[n + "R"]) / 2
    giro = lambda k, n: np.degrees(np.arctan2(*(k[n + "L"] - k[n + "R"])[[2, 0]]))

    def fuera(k):
        """Centímetros de la cadera por encima de la línea hombros-tobillos (negativo, caída)."""
        s, h, a = (medio(k, n) for n in ("sh", "hip", "ank"))
        t = (h[2] - a[2]) / (s[2] - a[2])
        return round(100 * (h[1] - a[1] - t * (s[1] - a[1])), 1)

    ks = [K("arrastre", p)[0] for p in np.linspace(0, 1, 13)]
    caderas = np.array([medio(k, "hip") for k in ks])
    print("arrastre: la cadera se mueve mm", np.ptp(caderas, 0).round(3) * 1000, "| sobre la línea cm", fuera(ks[0]))
    for p in (0, 0.5, 1):
        k, _ = K("lenador", p)
        print("lenador p", p, "giro de hombros", round(giro(k, "sh")), "° | de cadera", round(giro(k, "hip")), "°")
    y = ex.cuerpo("deadbug").H
    # el hueco de la cintura: la piel de atrás, a la altura del ombligo, contra la colchoneta
    zona = (np.abs(y[:, 0]) < 0.05) & (y[:, 1] > 1.06) & (y[:, 1] < 1.20)
    for p in (0, 0.25, 0.75):
        _, H = K("deadbug", p)
        print("deadbug p", p, "hueco de la cintura mm", round(1000 * (H[: len(y)][zona, 1].min() - 0.016)))
    ks = [K("vuelta", p)[0] for p in np.linspace(0, 1, 13)]
    print("vuelta: el pecho se mueve mm", np.ptp([k["chest"] for k in ks], 0).round(3) * 1000)
    for p in (0, 1):
        print("plancha p", p, "cadera sobre la línea cm", fuera(K("plancha_frente", p)[0]))


if __name__ == "__main__":
    for dia in sys.argv[1:] or ("lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "core"):
        globals()[dia]()

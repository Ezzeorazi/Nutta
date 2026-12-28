"""Comprueba en números lo que los carteles afirman."""

import rig, ex, numpy as np, bake

R = rig.Rig()
A = lambda a, b: np.degrees(np.arccos(np.clip(rig.nz(a) @ rig.nz(b), -1, 1)))


def K(n, p):
    P, eq, fl = ex.ALL[n](R, p)
    H = R.hi(R.skin(P.G, P.h), {k: v for k, v in fl.items() if k in R.bulge})
    eq.update(bake.support(n, R, H))
    return {k: np.array(v) for k, v in ex.key(P, **eq).items()}, H


def luz(H, a, b, r, donde=True):
    """Milímetros entre la piel y un caño de radio r que va de a a b; negativo si se atraviesan."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = rig.nz(b - a)
    t = (H - a) @ d
    q = np.linalg.norm(H - a - np.outer(t, d), axis=1)
    return round(1000 * (q[(t > 0) & (t < np.linalg.norm(b - a)) & donde].min() - r))


if __name__ == "__main__":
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

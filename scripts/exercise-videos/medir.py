"""Comprueba en números lo que los carteles afirman."""

import rig, ex, numpy as np, bake

R = rig.Rig()
A = lambda a, b: np.degrees(np.arccos(np.clip(rig.nz(a) @ rig.nz(b), -1, 1)))


def K(n, p):
    P, eq, fl = ex.ALL[n](R, p)
    H = R.hi(R.skin(P.G, P.h), {k: v for k, v in fl.items() if k in R.bulge})
    eq.update(bake.support(n, R, H))
    return {k: np.array(v) for k, v in ex.key(P, **eq).items()}, H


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

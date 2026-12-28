"""Poses de ex.py → vértices por paso del recorrido, para que el navegador interpole."""

import sys, json, time, rig, ex, numpy as np


def support(n, R, H, eq):
    """Dónde apoya el cuerpo, medido en la piel, para arrimarle el asiento o el respaldo."""
    y = R.H[:, 1]
    x = np.abs(R.H[:, 0])
    H = H[: len(y)]  # sin las zapatillas
    tor = (y > 1.12) & (y < 1.5) & (x < 0.13)
    se = (y > 0.80) & (y < 1.02) & (x < 0.2)
    pc = lambda v, q: float(np.percentile(v, q))
    if n in ("banca", "frances", "pullover"):
        return dict(backY=pc(H[tor, 1], 1.5))
    if n == "maquina":
        return dict(backZ=pc(H[tor, 2], 2), seatY=pc(H[se, 1], 3))
    if n in ("predicador", "talones"):
        return dict(seatY=pc(H[se, 1], 3))
    if n == "jalonv":  # la almohadilla va sobre los muslos, cerca de la rodilla
        mus = (y > 0.52) & (y < 0.90) & (np.abs(H[:, 2] - 0.27) < 0.06)
        return dict(seatY=pc(H[se & (R.H[:, 2] < 0.02), 1], 3), muslo=pc(H[mus, 1], 98))
    if n == "remopecho":
        c = np.radians(eq["cae"])
        tor = (y > 1.05) & (y < 1.46) & (x < 0.13)
        return dict(pecho=pc(H[tor] @ np.array([0, -np.sin(c), np.cos(c)]), 98))
    if n == "silla":
        return dict(backZ=pc(H[tor, 2], 2))
    if n in ("hack", "talonhack"):  # distancia del hombro a la espalda, perpendicular al respaldo
        return dict(espalda=pc((H[tor] - eq["hombro"]) @ np.array(eq["sale"]), 2))
    if n in ("aduccion", "abduccion", "inclinado", "arnold", "curlsentado"):
        se = se & (R.H[:, 2] < 0.02)
        d = dict(seatY=pc(H[se, 1], 3), espalda=pc(H[tor] @ np.array(eq["sale"]), 2))
        if n == "curlsentado":  # el rodillo de arriba, sobre los muslos
            mus = (y > 0.52) & (y < 0.90) & (np.abs(H[:, 2] - 0.335) < 0.05)
            d["muslo"] = pc(H[mus, 1], 98)
        return d
    if n == "curlpierna":
        tor = (y > 1.05) & (y < 1.46) & (x < 0.13)
        mus = (y > 0.62) & (y < 0.86) & (R.H[:, 0] < -0.05) & (x < 0.2)
        c = np.radians(eq["cae"])
        return dict(
            pecho=pc(H[tor] @ np.array(eq["panza"]), 98), muslo=pc(H[mus] @ [0, -np.cos(c), np.sin(c)], 97)
        )
    if n == "hiperlateral":  # la almohadilla contra la cadera y el rodillo contra los tobillos
        sale, sube = np.array(eq["sale"]), np.array(eq["sube"])
        lar = (H - eq["apoyo"]) @ sube
        cad = (y > 0.76) & (y < 0.98) & (R.H[:, 0] < -0.05) & (x < 0.24)
        can = np.abs((H - eq["planta"]) @ sube - 0.235) < 0.05
        return dict(
            cadera=pc(H[cad & (np.abs(lar) < 0.10)] @ sale, 3), tobillos=pc(H[can] @ sale, 99.5)
        )
    return {}


def bake(n, N=None):
    R = ex.cuerpo(n)
    f = ex.ALL[n]
    Vs = []
    K = []
    for p in np.linspace(0, 1, N or ex.PASOS.get(n, 25)):
        P, eq, fl = f(R, p)
        H = R.malla(P, {k: v for k, v in fl.items() if k in R.bulge})
        Vs.append(H)
        eq.update(support(n, R, H, eq))
        k = ex.key(P, **eq)
        k["headC"] = (
            P.G[R.ix["head"]] @ (np.array([0, 1.735, 0.045]) - R.head[R.ix["head"]]) + P.at("head")
        ).tolist()
        k["headR"] = P.G[R.ix["head"]].ravel().tolist()
        k["min"] = H.min(0).tolist()
        k["miss"], k["falta"] = P.miss, P.falta
        k["ruedo"] = R.ruedo
        k["cuerpo"] = "corto" if n in ex.CORTO else "largo"
        K.append(k)
    np.array(Vs, "<f4").tofile(f"web/{n}.v")
    json.dump(K, open(f"web/{n}.json", "w"))
    # lo que no cambia con la pose: músculos de cada vértice, triángulos y cara
    c = K[0]["cuerpo"]
    R.attr.astype("<f4").tofile(f"web/{c}.a")
    R.T.astype("<u4").tofile(f"web/{c}.t")
    np.c_[R.fn, R.fw].astype("<f4").tofile(f"web/{c}.n")
    return R, K


if __name__ == "__main__":
    N = int(sys.argv[2]) if len(sys.argv) > 2 else None
    for n in (sys.argv[1].split(",") if len(sys.argv) > 1 and sys.argv[1] != "all" else ex.ALL):
        t = time.time()
        _, K = bake(n, N)
        print(
            n,
            round(time.time() - t, 1),
            "s · no llega: brazo",
            round(max(k["miss"] for k in K), 3),
            "pierna",
            round(max(k["falta"] for k in K), 3),
            "· y mínima",
            round(min(k["min"][1] for k in K), 3),
            {k: v for k, v in K[-1].items() if k in ("bar", "handle", "sh", "wheel", "elL", "shL", "wrL")},
        )

"""Poses de ex.py → vértices por paso del recorrido, para que el navegador interpole."""

import sys, json, time, rig, ex, numpy as np


def support(n, R, H):
    y = R.H[:, 1]
    x = np.abs(R.H[:, 0])
    tor = (y > 1.12) & (y < 1.5) & (x < 0.13)
    if n == "banca":
        return dict(backY=float(np.percentile(H[tor, 1], 1.5)))
    if n == "maquina":
        se = (y > 0.80) & (y < 1.02) & (x < 0.2)
        return dict(backZ=float(np.percentile(H[tor, 2], 2)), seatY=float(np.percentile(H[se, 1], 3)))
    if n == "predicador":
        se = (y > 0.80) & (y < 1.02) & (x < 0.2)
        return dict(seatY=float(np.percentile(H[se, 1], 3)))
    if n == "silla":
        return dict(backZ=float(np.percentile(H[tor, 2], 2)))
    return {}


def bake(n, N=25, R=None):
    R = R or rig.Rig()
    f = ex.ALL[n]
    Vs = []
    K = []
    for p in np.linspace(0, 1, N):
        P, eq, fl = f(R, p)
        H = R.hi(R.skin(P.G, P.h), {k: v for k, v in fl.items() if k in R.bulge})
        Vs.append(H)
        eq.update(support(n, R, H))
        k = ex.key(P, **eq)
        k["headC"] = (
            P.G[R.ix["head"]] @ (np.array([0, 1.735, 0.045]) - R.head[R.ix["head"]]) + P.at("head")
        ).tolist()
        k["headR"] = P.G[R.ix["head"]].ravel().tolist()
        k["min"] = H.min(0).tolist()
        k["miss"] = P.miss
        K.append(k)
    np.array(Vs, "<f4").tofile(f"web/{n}.v")
    json.dump(K, open(f"web/{n}.json", "w"))
    return R, K


if __name__ == "__main__":
    R = rig.Rig()
    R.attr.astype("<f4").tofile("web/rest.a")
    R.T.astype("<u4").tofile("web/rest.t")
    R.hi(R.V).astype("<f4").tofile("web/rest.v")
    np.c_[R.fn, R.fw].astype("<f4").tofile("web/rest.n")
    N = int(sys.argv[2]) if len(sys.argv) > 2 else 25
    for n in (sys.argv[1].split(",") if len(sys.argv) > 1 and sys.argv[1] != "all" else ex.ALL):
        t = time.time()
        _, K = bake(n, N, R)
        print(
            n,
            round(time.time() - t, 1),
            "s miss",
            [round(k["miss"], 3) for k in K][:: max(1, N // 4)],
            "ymin",
            round(min(k["min"][1] for k in K), 3),
            {k: v for k, v in K[-1].items() if k in ("bar", "handle", "sh", "wheel", "elL", "shL", "wrL")},
        )

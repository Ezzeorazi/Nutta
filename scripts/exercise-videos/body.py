"""Cuerpo base: malla CC0 de MakeHuman (vía el paquete `anny`), morfada y con su rig."""

import gzip, json, os, numpy as np, scipy.sparse as sp

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "modelos/anny/anny/data/mpfb2")


def _target(name):
    idx = []
    d = []
    with gzip.open(f"{DATA}/targets/{name}.target.gz", "rt") as f:
        for l in f:
            if l.startswith("#") or not l.strip():
                continue
            a = l.split()
            idx.append(int(a[0]))
            d.append([float(x) for x in a[1:4]])
    return np.array(idx, int), np.array(d, float).reshape(-1, 3)


MORPHS = {
    "macrodetails/caucasian-male-young": 1.0,
    "macrodetails/universal-male-young-maxmuscle-averageweight": 0.85,
    "macrodetails/universal-male-young-averagemuscle-averageweight": 0.15,
    "macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions": 0.7,
    "macrodetails/height/male-young-maxmuscle-averageweight-maxheight": 0.15,
    "torso/torso-muscle-pectoral-incr": 0.55,
    "torso/torso-muscle-dorsi-incr": 0.35,
    "torso/torso-vshape-incr": 0.35,
    "arms/l-upperarm-shoulder-muscle-incr": 0.6,
    "arms/r-upperarm-shoulder-muscle-incr": 0.6,
    "arms/l-upperarm-muscle-incr": 0.35,
    "arms/r-upperarm-muscle-incr": 0.35,
}


def load(morphs=MORPHS):
    V = []
    groups = {}
    g = None
    for l in open(f"{DATA}/3dobjs/base.obj"):
        if l.startswith("v "):
            V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith("g "):
            g = l.split()[1]
        elif l.startswith("f "):
            groups.setdefault(g, []).append([int(t.split("/")[0]) - 1 for t in l.split()[1:]])
    V = np.array(V)
    for n, w in morphs.items():
        i, d = _target(n)
        V[i] += w * d
    rig = json.load(open(f"{DATA}/rigs/standard/rig.default.json"))
    W = json.load(open(f"{DATA}/rigs/standard/weights.default.json"))["weights"]
    rig = rig.get("bones", rig)

    def pt(e):
        s = e["strategy"]
        if s == "CUBE":
            return V[np.unique(np.array(groups[e["cube_name"]]))].mean(0)
        if s == "MEAN":
            return V[e["vertex_indices"]].mean(0)
        if s == "VERTEX":
            return V[e["vertex_index"]]
        raise ValueError(s)

    names = []
    par = []

    def rec(p):
        for k, b in rig.items():
            if b.get("parent", "") == p:
                names.append(k)
                par.append(names.index(p) if p else -1)
                rec(k)

    rec("")
    head = np.array([pt(rig[k]["head"]) for k in names])
    tail = np.array([pt(rig[k]["tail"]) for k in names])
    F = np.array([f if len(f) == 4 else f + [f[-1]] for f in groups["body"]])
    used = np.unique(F)
    mp = -np.ones(len(V), int)
    mp[used] = np.arange(len(used))
    WM = np.zeros((len(V), len(names)))
    for k, l in W.items():
        for i, w in l:
            WM[int(i), names.index(k)] = w
    WM = WM[used]
    WM /= np.maximum(WM.sum(1, keepdims=True), 1e-9)
    y0 = V[used][:, 1].min()
    off = np.array([0, -y0, 0])
    s = 0.1  # a metros, pies en el piso
    out = dict(
        V=(V[used] + off) * s,
        F=mp[F],
        W=WM,
        names=names,
        par=np.array(par),
        head=(head + off) * s,
        tail=(tail + off) * s,
    )
    return out


def adjacency(F, n):
    i = np.concatenate([F[:, 0], F[:, 1], F[:, 2], F[:, 3]])
    j = np.concatenate([F[:, 1], F[:, 2], F[:, 3], F[:, 0]])
    m = i != j
    A = sp.coo_matrix((np.ones(m.sum() * 2), (np.r_[i[m], j[m]], np.r_[j[m], i[m]])), shape=(n, n)).tocsr()
    A.data[:] = 1
    return A


def catmull(F, n):
    """Matriz de una subdivisión Catmull-Clark (y sus caras): se aplica a cualquier pose."""
    F = np.asarray(F)
    nf = len(F)
    tri = F[:, 2] == F[:, 3]
    fp = sp.lil_matrix((nf, n))
    rows = np.repeat(np.arange(nf), 4)
    val = np.full((nf, 4), 0.25)
    val[tri] = [1 / 3, 1 / 3, 1 / 3, 0]
    fp = sp.coo_matrix((val.ravel(), (rows, F.ravel())), shape=(nf, n)).tocsr()
    e = {}
    for fi, f in enumerate(F):
        for k in range(4):
            a, b = f[k], f[(k + 1) % 4]
            if a == b:
                continue
            e.setdefault((min(a, b), max(a, b)), []).append(fi)
    ek = {k: i for i, k in enumerate(e)}
    ne = len(ek)
    er = []
    ec = []
    ev = []
    fr = []
    fc = []
    fv = []
    bd = []
    for k, i in ek.items():
        fs = e[k]
        w = 0.25 if len(fs) == 2 else 0.5
        er += [i, i]
        ec += list(k)
        ev += [w, w]
        if len(fs) == 2:
            fr += [i, i]
            fc += fs
            fv += [0.25, 0.25]
        else:
            bd.append(k)
    E = (
        sp.coo_matrix((ev, (er, ec)), shape=(ne, n)).tocsr()
        + sp.coo_matrix((fv, (fr, fc)), shape=(ne, nf)).tocsr() @ fp
    )
    A = adjacency(F, n)
    val_ = np.asarray(A.sum(1)).ravel()
    vf = sp.coo_matrix((np.ones(nf * 4), (F.ravel(), rows)), shape=(n, nf)).tocsr()
    vf.data[:] = 1
    cnt = np.asarray(vf.sum(1)).ravel()
    k = np.maximum(val_, 1)
    VV = sp.diags((k - 2) / k) + sp.diags(1 / k**2) @ A + sp.diags(1 / (k * np.maximum(cnt, 1))) @ vf @ fp
    VV = VV.tolil()
    bn = {}
    for a, b in bd:
        bn.setdefault(a, []).append(b)
        bn.setdefault(b, []).append(a)
    for v, nb in bn.items():
        VV.rows[v] = []
        VV.data[v] = []
        if len(nb) == 2:
            VV[v, v] = 0.75
            VV[v, nb[0]] = 0.125
            VV[v, nb[1]] = 0.125
        else:
            VV[v, v] = 1
    M = sp.vstack([VV.tocsr(), E, fp]).tocsr()
    Q = []
    for fi, f in enumerate(F):
        fl = [f[0], f[1], f[2]] if f[2] == f[3] else list(f)
        L = len(fl)
        for c in range(L):
            a = fl[c]
            b = fl[(c + 1) % L]
            p = fl[(c - 1) % L]
            Q.append([a, n + ek[(min(a, b), max(a, b))], n + ne + fi, n + ek[(min(a, p), max(a, p))]])
    return M, np.array(Q)


if __name__ == "__main__":
    b = load()
    print(b["V"].shape, b["F"].shape, b["V"].min(0), b["V"].max(0), b["W"].sum(1).min())
    for k in [
        "root",
        "spine05",
        "spine01",
        "neck01",
        "head",
        "clavicle.L",
        "shoulder01.L",
        "upperarm01.L",
        "upperarm02.L",
        "lowerarm01.L",
        "lowerarm02.L",
        "wrist.L",
        "finger3-1.L",
        "finger3-2.L",
        "finger3-3.L",
        "finger1-1.L",
        "upperleg01.L",
        "upperleg02.L",
        "lowerleg01.L",
        "foot.L",
        "toe1-1.L",
    ]:
        i = b["names"].index(k)
        print(k, b["head"][i].round(3), b["tail"][i].round(3))
    print([n for n in b["names"] if n.endswith(".L")])

"""Rig: cinemática (IK de brazos y piernas), skinning con delta-mush, y máscaras musculares."""

import numpy as np, scipy.sparse as sp, body, piernas, zapatos
from matplotlib.path import Path as MPath

nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def aa(axis, deg):
    a = nz(np.asarray(axis, float))
    t = np.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


RX = lambda d: aa([1, 0, 0], d)
RY = lambda d: aa([0, 1, 0], d)
RZ = lambda d: aa([0, 0, 1], d)


def frame(a, b):
    a = nz(a)
    c = nz(np.cross(a, b))
    return np.stack([a, np.cross(c, a), c], 1)


def swing(a, b):
    a = nz(a)
    b = nz(b)
    c = np.cross(a, b)
    s = np.linalg.norm(c)
    d = a @ b
    if s < 1e-9:
        return np.eye(3)
    return aa(c, np.degrees(np.arctan2(s, d)))


def twist_angle(R, axis):
    """Giro de R alrededor de `axis` (R = Swing · Twist)."""
    axis = nz(axis)
    Tw = swing(axis, R @ axis).T @ R
    p = nz(np.cross(axis, [0.3, 0.5, 0.81]))
    q = Tw @ p
    return np.degrees(np.arctan2(np.cross(p, q) @ axis, p @ q))


smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


class Rig:
    def __init__(s, corto=False):
        # corto: el short termina arriba del muslo, para los días de pierna
        s.ruedo = 0.845 if corto else 0.70
        b = body.load()
        s.__dict__.update(b)
        s.ix = {n: i for i, n in enumerate(s.names)}
        s.n = len(s.V)
        s._shoes()
        s.A = body.adjacency(s.F, s.n)
        d = np.asarray(s.A.sum(1)).ravel()
        P = sp.diags(1 / d) @ s.A
        s.Sm = 0.45 * sp.identity(s.n) + 0.55 * P
        s.Sm = s.Sm.tocsr()
        ind = s.A.indptr
        s.nb = s.A.indices[ind[:-1]]
        hand = s.W[
            :, [i for i, n in enumerate(s.names) if n.startswith(("finger", "metacarpal", "wrist"))]
        ].sum(1)
        headw = s.W[
            :,
            [
                i
                for i, n in enumerate(s.names)
                if n.startswith(
                    (
                        "head",
                        "oris",
                        "levator",
                        "orbic",
                        "tongue",
                        "risorius",
                        "temporalis",
                        "jaw",
                        "special",
                        "eye",
                        "oculi",
                    )
                )
            ],
        ].sum(1)
        s.dm = (1 - smooth(0.05, 0.6, hand)) * (1 - smooth(0.2, 0.9, headw))
        for _ in range(4):
            s.dm = s.Sm @ s.dm
        s.K = 22
        s.rs = s._mush(s.V)
        fr = s._frames(s.rs)
        s.delta = np.einsum("nji,nj->ni", fr, s.V - s.rs)
        s.M, s.Q = body.catmull(s.F, s.n)
        s.T = np.r_[s.Q[:, [0, 1, 2]], s.Q[:, [0, 2, 3]]]
        s.H = s.M @ s.V
        s._masks()
        # las zapatillas van a continuación del cuerpo, en la misma malla
        s.zap, t, color = zapatos.modelo()
        at = np.zeros((len(color), s.attr.shape[1]))
        at[:, 11], at[:, 23] = color, np.sign(s.zap[:, 0])
        s.T = np.r_[s.T, t + len(s.H)]
        s.attr = np.r_[s.attr, at]
        s.fn = np.r_[s.fn, np.zeros((len(at), 3))]
        s.fw = np.r_[s.fw, np.zeros(len(at))]

    def _shoes(s):
        # Los dedos del pie se funden en una puntera: suavizado fuerte + un poco de volumen.
        A = body.adjacency(s.F, s.n)
        d = np.asarray(A.sum(1)).ravel()
        P = sp.diags(1 / d) @ A
        w = smooth(0.105, 0.075, s.V[:, 1])[:, None]
        X = s.V.copy()
        N = s.normals(s.V, s.F)
        toe = (smooth(0.09, 0.15, s.V[:, 2]) * (s.V[:, 1] < 0.09))[:, None]
        for _ in range(140):
            X = X + toe * 0.6 * (P @ X - X)
        for _ in range(4):
            X = X + w * 0.5 * (P @ X - X)
        N = s.normals(X, s.F)
        X = X + N * 0.007 * w + N * 0.011 * toe
        X[:, 1] = np.maximum(X[:, 1], X[:, 1].min())
        # Los dedos se encogen: quedan adentro de la zapatilla, que dobla sin que asomen.
        f = (X[:, 1] < 0.10) & (X[:, 2] > 0.09)
        k = smooth(0.09, 0.14, X[f, 2])[:, None]
        cx = np.sign(X[f, :1]) * 0.215
        X[f] += k * (np.c_[cx, np.full(f.sum(), 0.034), 0.112 + 0 * k] - X[f]) * [0.45, 0.5, 0.85]
        s.V = X
        lo = s.V[:, 1].min()
        s.V[:, 1] -= lo
        s.head[:, 1] -= lo
        s.tail[:, 1] -= lo
        # Short: se tapa el pliegue y la ingle, y se separa de la piel.
        y = s.V[:, 1]
        sh = smooth(1.06, 1.045, y) * smooth(s.ruedo, s.ruedo + 0.02, y) * (np.abs(s.V[:, 0]) < 0.26)
        s.shw = sh
        w = sh[:, None]
        X = s.V.copy()
        for _ in range(25):
            X = X + w * 0.6 * (P @ X - X)
        s.V = X + s.normals(X, s.F) * w * 0.011
        # Cara de maniquí: todo el frente se lleva a una superficie lisa. Se mide el radio
        # desde el centro de la cabeza y se aplana, así también se cierran ojos y boca.
        c = np.array([0, 1.735, 0.045])
        r = s.V - c
        R = np.linalg.norm(r, axis=1)
        u = r / R[:, None]
        front = smooth(0.02, 0.45, u[:, 2]) * smooth(-0.86, -0.62, u[:, 1]) * (R < 0.2)
        el = 1 / np.sqrt(
            (u[:, 0] / 0.079) ** 2
            + (u[:, 1] / np.where(u[:, 1] > 0, 0.128, 0.122)) ** 2
            + (u[:, 2] / 0.112) ** 2
        )
        X = c + u * (R * (1 - front) + el * front)[:, None]
        fw = front[:, None]
        for _ in range(30):
            X = X + (fw > 0.02) * 0.5 * (P @ X - X)
        s.V = X
        q = (X - c) / np.array([0.079, 0.125, 0.112]) ** 2
        s.faceW = front
        s.faceN = nz(q)

    @staticmethod
    def normals(V, F):
        n = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]])
        N = np.zeros_like(V)
        for k in range(4):
            np.add.at(N, F[:, k], n)
        return nz(N)

    def _mush(s, X):
        for _ in range(s.K):
            X = s.Sm @ X
        return X

    def _frames(s, X):
        N = s.normals(X, s.F)
        t = X[s.nb] - X
        t = nz(t - (t * N).sum(1, keepdims=True) * N)
        return np.stack([N, t, np.cross(N, t)], 2)

    # ---------- pose ----------
    def pose(s):
        return Pose(s)

    def skin(s, G, h):
        # x' = G_b (x-head_b) + h_b
        t = h - np.einsum("bij,bj->bi", G, s.head)
        R = np.einsum("nb,bij->nij", s.W, G)
        X = np.einsum("nij,nj->ni", R, s.V) + s.W @ t
        Y = s._mush(X)
        Y = Y + np.einsum("nij,nj->ni", s._frames(Y), s.delta)
        return X + (Y - X) * s.dm[:, None]

    def hi(s, X, flex={}):
        H = s.M @ X
        N = s.normals(H, s.Q)
        d = s.disp.copy()
        for k, a in flex.items():
            d += a * s.bulge[k]
        return H + N * d[:, None]

    def malla(s, P, flex={}):
        """Todos los vértices en la pose: el cuerpo y después las zapatillas."""
        return np.r_[s.hi(s.skin(P.G, P.h), flex), zapatos.poner(s, P)]

    # ---------- músculos ----------
    def _masks(s):
        H = s.H
        N = s.normals(H, s.Q)
        ax = np.abs(H[:, 0])
        y = H[:, 1]
        z = H[:, 2]

        def poly(u, v, pts):
            p = np.array(pts, float)
            q = np.r_[p, p[:1]]
            P = np.stack([u, v], 1)
            d = np.full(len(u), 9.0)
            for a, b in zip(q[:-1], q[1:]):
                t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
                d = np.minimum(d, np.linalg.norm(P - a - t[:, None] * (b - a), axis=1))
            return np.where(MPath(p).contains_points(P), d, -d)

        S = s.head[s.ix["upperarm01.L"]]
        E = s.head[s.ix["lowerarm01.L"]]
        L = np.linalg.norm(E - S)
        u = (E - S) / L
        Hm = np.stack([ax, y, z], 1)
        r = Hm - S
        t = r @ u
        c = r - t[:, None] * u
        e1 = nz(np.array([0.746, 0.666, 0]) - (np.array([0.746, 0.666, 0]) @ u) * u)
        e2 = np.array([0, 0, 1.0])
        th = np.degrees(np.arctan2(c @ e2, c @ e1))
        rad = np.linalg.norm(c, axis=1)
        arm = (ax > 0.15) & (rad < 0.12) & (t < 0.29)
        # deltoides en coordenadas del brazo
        half = np.interp(t, [-0.10, -0.03, 0.03, 0.09, 0.13, 0.165], [60, 95, 105, 70, 38, 0])
        ds = (half - np.abs(th + 4)) * np.pi / 180 * np.maximum(rad, 0.035)
        cl = np.minimum(ax - 0.155, 0.2)
        ds = np.minimum(ds, np.minimum(cl, (0.168 - t)))
        ds = np.where(arm & (y > 1.33), ds, -1)
        b = np.radians(1) * np.maximum(rad, 0.035)
        dlat = np.minimum(ds, (32 - np.abs(th - 0)) * b)
        dant = np.minimum(ds, (th - 32) * b)
        dpos = np.minimum(ds, (-32 - th) * b)
        # pectoral
        pec = poly(
            ax,
            y,
            [
                (0.007, 1.50),
                (0.03, 1.522),
                (0.09, 1.538),
                (0.15, 1.532),
                (0.19, 1.51),
                (0.235, 1.488),
                (0.285, 1.455),
                (0.255, 1.442),
                (0.215, 1.437),
                (0.18, 1.42),
                (0.15, 1.392),
                (0.12, 1.36),
                (0.085, 1.343),
                (0.04, 1.335),
                (0.007, 1.35),
            ],
        )
        pec = np.where((N[:, 2] > -0.15) & (z > 0.03), pec, -1)
        pec = np.minimum(pec, -ds + 0.0)
        # tríceps
        tc = np.interp(t, [0.03, 0.08, 0.16, 0.22, 0.262], [25, 55, 62, 50, 14])
        dt = (tc - np.abs(((th + 98 + 180) % 360) - 180)) * b
        dt = np.minimum(dt, np.minimum(t - 0.03, 0.262 - t))
        dt = np.where(arm, np.minimum(dt, -ds), -1)
        # recto abdominal y oblicuo
        front = N[:, 2] > 0.1
        ab = np.where(
            front & (z > 0.03),
            poly(
                ax,
                y,
                [
                    (-0.02, 1.335),
                    (0.055, 1.33),
                    (0.074, 1.27),
                    (0.074, 1.16),
                    (0.062, 1.06),
                    (0.04, 0.98),
                    (-0.02, 0.96),
                ],
            ),
            -1,
        )
        an = np.degrees(np.arctan2(ax, z + 0.01))
        ob = np.where(
            (y > 1.0) & (y < 1.32),
            np.minimum(
                np.minimum((92 - an) * 0.0018, (y - 1.03)), (1.31 - y) - 0.0022 * np.maximum(an - 35, 0)
            ),
            -1,
        )
        ob = np.where(ax < 0.2, np.minimum(ob, -ab), -1)
        # bíceps: la cara del brazo opuesta al tríceps
        bc = np.interp(t, [0.05, 0.10, 0.17, 0.23, 0.268], [16, 40, 47, 38, 10])
        db = (bc - np.abs(th - 92)) * b
        db = np.minimum(db, np.minimum(t - 0.05, 0.268 - t))
        db = np.where(arm, np.minimum(db, -ds), -1)
        # antebrazo del lado del pulgar (braquiorradial): nace arriba del codo y se afina a la muñeca
        Wr = s.head[s.ix["wrist.L"]]
        fa = nz(Wr - E)
        r4 = Hm - E
        ta = r4 @ fa
        ca = r4 - ta[:, None] * fa
        pulgar = nz(np.array([-0.46, 0.55, 0.70]) - (np.array([-0.46, 0.55, 0.70]) @ fa) * fa)
        dorso = np.array([0.76, 0.65, 0]) - (np.array([0.76, 0.65, 0]) @ fa) * fa
        dorso = nz(dorso - (dorso @ pulgar) * pulgar)
        an_ = np.degrees(np.arctan2(ca @ dorso, ca @ pulgar))
        ran = np.linalg.norm(ca, axis=1)
        wa = np.interp(ta, [-0.05, 0.0, 0.05, 0.10, 0.16, 0.21], [8, 30, 46, 40, 22, 6])
        dan = (wa - np.abs(an_ - np.interp(ta, [-0.05, 0.05, 0.2], [40, 18, 0]))) * np.radians(1)
        dan = np.minimum(dan * np.maximum(ran, 0.022), np.minimum(ta + 0.05, 0.215 - ta))
        dan = np.where((ax > 0.3) & (ran < 0.085), np.minimum(np.minimum(dan, -db), -dt), -1)
        # espalda: el dorsal se mide por ángulo alrededor del torso, porque da la
        # vuelta hasta el costado; el trapecio, de frente, porque es casi plano
        brazo = [i for i, n in enumerate(s.names) if n.startswith(("upperarm", "lowerarm", "wrist"))]
        brazo = np.asarray(s.M @ s.W[:, brazo].sum(1)).ravel()
        tra = poly(
            ax,
            y,
            [
                (-0.03, 1.62),
                (0.035, 1.61),
                (0.062, 1.575),
                (0.105, 1.553),
                (0.158, 1.535),
                (0.168, 1.512),
                (0.120, 1.478),
                (0.088, 1.440),
                (0.064, 1.370),
                (0.036, 1.290),
                (0.006, 1.215),
                (-0.03, 1.215),
            ],
        )
        tra = np.where((N[:, 2] < 0.25) & (z < 0.03), np.minimum(tra, -ds), -1)
        vuelta = np.degrees(np.arctan2(ax, 0.03 - z)) * 0.0024
        lat = poly(
            vuelta,
            y,
            [
                (0.018, 1.095),
                (0.075, 1.085),
                (0.125, 1.130),
                (0.185, 1.205),
                (0.232, 1.290),
                (0.250, 1.375),
                (0.235, 1.432),
                (0.180, 1.425),
                (0.110, 1.380),
                (0.075, 1.345),
                (0.045, 1.275),
                (0.014, 1.195),
            ],
        )
        lat = np.where((brazo < 0.45) & (z < 0.075), np.minimum(np.minimum(lat, -tra), -ds), -1)
        lat = np.minimum(lat, (0.45 - brazo) * 0.06)
        sd = dict(
            pec=pec,
            dant=dant,
            dlat=dlat,
            dpos=dpos,
            tri=dt,
            abs=ab,
            obl=ob,
            lat=lat,
            tra=tra,
            bic=db,
            ant=dan,
        )
        m = {k: smooth(-0.002, 0.007, v) for k, v in sd.items()}
        # la malla de la espalda es más gruesa: con el mismo borde se veía dentado
        m.update({k: smooth(-0.004, 0.012, sd[k]) for k in ("lat", "tra")})
        sp_, surco, fibras, pierna_ = piernas.mascaras(s, H, N, poly)
        Ah = body.adjacency(s.Q, len(H))
        Ph = sp.diags(1 / np.asarray(Ah.sum(1)).ravel()) @ Ah
        for k, v in sp_.items():  # la malla de la pierna es gruesa y el borde salía dentado
            v = np.clip(v, -0.03, 0.08)
            for _ in range(12 if k == "glu" else 3):
                v = 0.4 * v + 0.6 * (Ph @ v)
            sp_[k] = v
        sd.update(sp_)
        s.pierna = pierna_
        m.update({k: smooth(-0.004, 0.009, v) for k, v in sp_.items()})
        m["glu"] = smooth(-0.006, 0.016, sp_["glu"])  # se ve de cerca sobre el short
        tela = np.asarray(s.M @ s.shw).ravel()  # el relieve no se marca a través del short
        surco = surco * (1 - tela)
        tend = np.zeros(len(H))
        for yy in (1.285, 1.225, 1.163):
            tend = np.maximum(tend, np.exp(-(((y - yy - 0.012 * (ax / 0.07)) / 0.0062) ** 2)))
        alba = np.exp(-((ax / 0.0055) ** 2))
        absg = np.maximum(tend * (y > 1.12), alba) * m["abs"]
        edge = lambda d, w: np.exp(-((d / w) ** 2))
        cav = np.maximum.reduce(
            [
                0.9 * edge(pec, 0.006) * (pec > -0.03),
                0.8 * edge(ds, 0.006) * smooth(-0.045, 0.0, t),
                0.45 * edge(dlat, 0.005) * (ds > 0),
                0.55 * edge(dt, 0.006),
                0.9 * absg,
                0.55 * edge(ab, 0.006) * (y < 1.33),
                0.5 * edge(db, 0.006),
                0.6 * edge(lat, 0.009),
                0.6 * edge(tra, 0.009) * (y < 1.52),
                0.8 * np.exp(-((ax / 0.006) ** 2)) * (y > 1.10) * (y < 1.54) * (N[:, 2] < -0.3),
                0.8 * np.exp(-((ax / 0.006) ** 2)) * (y > 1.34) * (y < 1.5) * (N[:, 2] > 0.3),
                surco,
            ]
        )
        bump = lambda d, w: np.where(d > 0, 1 - np.exp(-np.maximum(d, 0) / w), 0)
        s.disp = (
            0.0050 * bump(pec, 0.018)
            + 0.0035 * bump(ds, 0.016)
            + 0.0015 * bump(dlat, 0.01)
            + 0.0035 * bump(dt, 0.012)
            + 0.0045 * bump(ab, 0.014) * (1 - absg)
            + 0.0012 * bump(ob, 0.02)
            + 0.0030 * bump(db, 0.014)
            + 0.0055 * bump(lat, 0.022)
            + 0.0045 * bump(tra, 0.018)
            + (1 - tela)
            * (
                0.0040 * bump(sd["qua"], 0.022)
                + 0.0035 * bump(sd["ham"], 0.020)
                + 0.0035 * bump(sd["gas"], 0.014)
                + 0.0015 * bump(sd["sol"], 0.012)
            )
            - 0.0022 * cav
        )
        s.bulge = {
            "pec": 0.0045 * bump(pec, 0.03),
            "delt": 0.004 * bump(ds, 0.025),
            "tri": 0.0055 * bump(dt, 0.018),
            "abs": 0.003 * bump(ab, 0.02) * (1 - absg),
            "bic": 0.0095 * bump(db, 0.022) * smooth(0.05, 0.14, t) * smooth(0.268, 0.19, t),
            "lat": 0.0055 * bump(lat, 0.035),
            "tra": 0.0045 * bump(tra, 0.028),
            "qua": 0.0060 * bump(sd["qua"], 0.035),
            "ham": 0.0080 * bump(sd["ham"], 0.032),
            "glu": 0.0070 * bump(sd["glu"], 0.040),
            "gas": 0.0060 * bump(sd["gas"], 0.022),
            "sol": 0.0040 * bump(sd["sol"], 0.018),
        }
        # dirección de fibras: una coordenada que varía a lo ancho del músculo
        ins = np.array([0.30, 1.462])
        fp = np.arctan2(y - ins[1], ins[0] - ax) * 26
        fib = np.where(
            m["pec"] > 0.02,
            fp,
            np.where(
                np.maximum.reduce([m["dant"], m["dlat"], m["dpos"], m["tri"]]) > 0.02,
                np.radians(th) * 7,
                np.where(m["abs"] > 0.02, ax * 170, (y + ax * 0.6) * 110),
            ),
        )
        fib = np.where(m["bic"] > 0.02, np.radians(th) * 8, fib)
        fib = np.where(m["ant"] > 0.02, np.radians(an_) * 8, fib)
        fib = np.where(m["lat"] > 0.02, np.arctan2(y - 1.44, 0.27 - vuelta) * 24, fib)
        fib = np.where(m["tra"] > 0.02, np.arctan2(y - 1.52, 0.20 - ax) * 24, fib)
        for d, f in fibras:
            fib = np.where(d > 0, f, fib)
        hy = H[:, 1]
        shorts = (ax < 0.29) * 1.0
        neckr = 0 * hy
        s.fw = np.clip(s.M @ s.faceW, 0, 1)
        s.fn = nz(s.M @ s.faceN)
        s.attr = np.stack(
            [
                m["pec"],
                m["dant"],
                m["dlat"],
                m["tri"],
                m["abs"],
                m["obl"],
                shorts,
                m["ant"],
                cav,
                fib,
                m["dpos"],
                hy,
                m["lat"],
                m["tra"],
                m["bic"],
                m["lum"],
                m["qua"],
                m["ham"],
                m["glu"],
                m["add"],
                m["abd"],
                m["gas"],
                m["sol"],
                np.sign(H[:, 0]),
            ],
            1,
        )
        s.sd = sd


class Pose:
    def __init__(p, rig):
        p.r = rig
        p.loc = {}
        p.glob = {}
        p.miss = p.falta = 0
        p.punta = {}  # grados que dobla la puntera de cada zapatilla
        p.root = np.eye(3)
        p.pos = rig.head[rig.ix["root"]].copy()

    def solve(p):
        r = p.r
        n = len(r.names)
        G = np.zeros((n, 3, 3))
        h = np.zeros((n, 3))
        for i, nm in enumerate(r.names):
            q = r.par[i]
            if q < 0:
                Gp = p.root
                h[i] = p.pos
            else:
                Gp = G[q]
                h[i] = Gp @ (r.head[i] - r.head[q]) + h[q]
            G[i] = p.glob[nm] if nm in p.glob else Gp @ p.loc.get(nm, np.eye(3))
        p.G, p.h = G, h
        return p

    def at(p, n):
        return p.h[p.r.ix[n]]

    def spine(p, lumbar=0, thor=0, neck=0, head=0, side=0):
        for k, w in dict(spine05=0.35, spine04=0.35, spine03=0.3).items():
            p.loc[k] = RX(lumbar * w)
        for k, w in dict(spine02=0.5, spine01=0.5).items():
            p.loc[k] = RX(thor * w)
        for k in ("neck01", "neck02", "neck03"):
            p.loc[k] = RX(neck / 3)
        p.loc["head"] = RX(head)

    def hinge(p, side):  # eje de flexión de la mano y marco de reposo
        r = p.r
        w = r.head[r.ix["wrist" + side]]
        f = [r.head[r.ix[f"finger{k}-1{side}"]] for k in (2, 3, 4, 5)]
        mid = np.mean(f, 0)
        h0 = nz(mid - w)
        a0 = nz(f[0] - f[3])  # del meñique al índice
        a0 = nz(a0 - (a0 @ h0) * h0)
        n0 = np.cross(h0, a0)
        th = r.head[r.ix["finger1-2" + side]] - mid
        if side == ".L":
            pal = np.cross(a0, h0)
        else:
            pal = np.cross(h0, a0)
        # la palma es hacia donde se cierran los dedos (reposo: dedos ya algo flexionados)
        tip = np.mean([r.tail[r.ix[f"finger{k}-3{side}"]] for k in (2, 3, 4, 5)], 0)
        if (tip - mid) @ pal < 0:
            pal = -pal
        return w, mid, h0, a0, pal

    def limb(p, a1, a2, b1, b2, end, target, pole, tw=0.4):
        """IK de dos huesos. a1/a2: segmento proximal, b1/b2: distal, `end`: muñeca o tobillo."""
        r = p.r
        S0, E0, W0 = (r.head[r.ix[k]] for k in (a1, b1, end))
        p.solve()
        S = p.at(a1)
        L1 = np.linalg.norm(E0 - S0)
        L2 = np.linalg.norm(W0 - E0)
        d = target - S
        D = np.linalg.norm(d)
        if D > (L1 + L2) * 0.9995:
            D = (L1 + L2) * 0.9995
        d = nz(d)
        x = (L1 * L1 - L2 * L2 + D * D) / (2 * D)
        hh = np.sqrt(max(L1 * L1 - x * x, 0))
        pv = np.asarray(pole, float)
        pv = nz(pv - (pv @ d) * d)
        E = S + d * x + pv * hh
        W = S + d * D
        u0, f0 = nz(E0 - S0), nz(W0 - E0)
        u1, f1 = nz(E - S), nz(W - E)
        n0 = nz(np.cross(u0, f0))
        n1 = np.cross(-pv, d)
        n1 = nz(n1)
        if nz(np.cross(u1, f1)) @ n1 < 0 and np.linalg.norm(np.cross(u1, f1)) > 1e-3:
            n1 = -n1
        Ru = frame(u1, n1) @ frame(u0, n0).T
        Rf = frame(f1, n1) @ frame(f0, n0).T
        Gp = p.G[r.par[r.ix[a1]]]
        sw = swing(Gp @ u0, u1) @ Gp
        ang = twist_angle(sw.T @ Ru, u0)
        p.glob[a1] = sw @ aa(u0, ang * tw)
        p.glob[a2] = Ru
        p.glob[b1] = Rf
        p.glob[b2] = Rf
        p.solve()
        return E, W, Rf, f0

    def arm(p, side, grip, axis, point, pole, off=(0.62, 0.036), tw=0.45):
        """Mano que agarra una barra: `grip` centro del agarre, `axis` eje de la barra
        (del meñique al índice) y `point` hacia dónde apunta la mano (muñeca→nudillos)."""
        r = p.r
        w, mid, h0, a0, pal = p.hinge(side)
        a1 = nz(np.asarray(axis, float))
        h1 = np.asarray(point, float)
        h1 = nz(h1 - (h1 @ a1) * a1)
        RH = np.stack([h1, a1, np.cross(h1, a1)], 1) @ np.stack([h0, a0, np.cross(h0, a0)], 1).T
        c0 = w + (mid - w) * off[0] + pal * off[1]
        W = np.asarray(grip, float) - RH @ (c0 - w)
        E, W2, Rf, f0 = p.limb(
            "upperarm01" + side,
            "upperarm02" + side,
            "lowerarm01" + side,
            "lowerarm02" + side,
            "wrist" + side,
            W,
            pole,
            tw,
        )
        t = twist_angle(Rf.T @ RH, f0)
        p.glob["lowerarm01" + side] = Rf @ aa(f0, t * 0.2)
        p.glob["lowerarm02" + side] = Rf @ aa(f0, t * 0.65)
        p.glob["wrist" + side] = RH
        # si el brazo no llegó, la mano se queda con el antebrazo
        p.miss = np.linalg.norm(W2 - W)
        p.solve()
        return E

    def fist(p, side, curl=(62, 78, 42), thumb=(25, 30, 35)):
        r = p.r
        w, mid, h0, a0, pal = p.hinge(side)
        for k in (2, 3, 4, 5):
            for j in (1, 2, 3):
                n = f"finger{k}-{j}{side}"
                i = r.ix[n]
                d = nz(r.tail[i] - r.head[i])
                ax = nz(np.cross(d, pal))
                p.loc[n] = aa(ax, curl[j - 1])
        d = nz(r.tail[r.ix["finger1-2" + side]] - r.head[r.ix["finger1-2" + side]])
        tgt = nz(-a0 * 0.35 + h0 * 0.35 + pal * 0.9)
        ax = nz(np.cross(d, tgt))
        for j in (1, 2, 3):
            p.loc[f"finger1-{j}{side}"] = aa(ax, thumb[j - 1])

    def leg(p, side, ankle, pole, foot=np.eye(3)):
        E, W, Rf, f0 = p.limb(
            "upperleg01" + side,
            "upperleg02" + side,
            "lowerleg01" + side,
            "lowerleg02" + side,
            "foot" + side,
            np.asarray(ankle, float),
            pole,
            0.5,
        )
        p.glob["foot" + side] = np.asarray(foot, float)
        p.falta = max(p.falta, np.linalg.norm(W - ankle))  # cuánto no llegó la pierna
        p.solve()
        return E

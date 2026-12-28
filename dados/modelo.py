# Cálculo próprio das odds. Nenhuma casa de apostas entra na conta: só resultados passados.
# Futebol: cada time tem força de ataque e de defesa, ajustadas pelo adversário, pelo mando e pelo nível da liga; jogos recentes pesam mais.
# Gols esperados = média da competição x ataque de um x defesa do outro x mando. O mesmo método estima escanteios e cartões.
# Tênis: pontuação Elo por jogador, com peso maior para quem jogou menos.
import math, datetime as D, collections as C
CFG = dict(meia=240, k=6.0, kl=8.0, passos=60, rho=-0.07, fav=1.1, tot=.6)
COPAS = ('uefa.', 'conmebol.', 'fifa.', 'afc.', 'concacaf.', 'eng.fa', 'eng.league_cup', 'eng.trophy', 'esp.copa', 'esp.super', 'ita.coppa', 'ita.super', 'ger.dfb', 'fra.coupe', 'ned.cup', 'bra.copa', 'bra.super', 'bra.camp', 'arg.copa', 'por.taca', 'caf.')
copa = lambda s: s.startswith(COPAS)
dia = lambda s: D.date.fromisoformat(s).toordinal()

class Forca:
    """Ajusta x_casa ~ m*A[i]*D[j]*H e x_fora ~ m*A[j]*D[i] por máxima verossimilhança com encolhimento para a média da liga."""
    def __init__(s, J, hoje, k, kl, meia, passos):
        # J: (dia, comp, casa, fora, x, y, neutro)
        s.lig = {}; cont = C.defaultdict(C.Counter)
        for d, c, a, b, x, y, n in J: w = .5 ** ((hoje - d) / meia); cont[a][c] += w * (.02 if copa(c) else 1); cont[b][c] += w * (.02 if copa(c) else 1)
        for t, q in cont.items(): c = q.most_common(1)[0][0]; s.lig[t] = c if not copa(c) or c.startswith('bra.camp') else 'copa:' + ('selecoes' if c.startswith(('fifa.', 'uefa.nations')) else c)
        W = [(c, a, b, x, y, n, .5 ** ((hoje - d) / meia)) for d, c, a, b, x, y, n in J]
        A = s.A = C.defaultdict(lambda: 1.); Df = s.D = C.defaultdict(lambda: 1.); s.N = C.Counter()
        med = sum(w * (x + y) for *_, x, y, n, w in [(c, a, b, x, y, n, w) for c, a, b, x, y, n, w in W]) / (2 * sum(w for *_, w in W)); mu = s.mu = C.defaultdict(lambda: med); H = s.H = C.defaultdict(lambda: 1.2); s.med = med
        for c, a, b, x, y, n, w in W: s.N[a] += w; s.N[b] += w
        L = s.L = C.defaultdict(float)  # nível da liga (log)
        for p in range(passos):
            ga, ea, gd, ed = C.Counter(), C.Counter(), C.Counter(), C.Counter(); mx, me, hx, he = C.Counter(), C.Counter(), C.Counter(), C.Counter(); gr, pe = C.Counter(), C.Counter()
            for c, a, b, x, y, n, w in W:
                h = 1. if n else H[c]; u = mu[c] * A[a] * Df[b] * h; v = mu[c] * A[b] * Df[a]
                ga[a] += w * x; ea[a] += w * u; gd[b] += w * x; ed[b] += w * u; ga[b] += w * y; ea[b] += w * v; gd[a] += w * y; ed[a] += w * v
                mx[c] += w * (x + y); me[c] += w * (u + v)
                if not n: hx[c] += w * x; he[c] += w * u
                la, lb = s.lig[a], s.lig[b]
                if la != lb: g = w * ((x - u) - (y - v)); gr[la] += g; gr[lb] -= g; pe[la] += w * (u + v); pe[lb] += w * (u + v)
            f = p % 4  # uma parte de cada vez, para não corrigir em dobro
            if f == 3:
              for l in pe:  # sobe ou desce a liga inteira conforme os confrontos com outras ligas
                  L[l] += max(-.25, min(.25, (gr[l] - kl * L[l] * .5) / (pe[l] + kl)))
            for t in s.N:
                pr = math.exp(L[s.lig[t]] / 2)
                if f == 0: A[t] *= (k * pr + ga[t]) / (k * A[t] + ea[t])
                elif f == 1: Df[t] *= (k / pr + gd[t]) / (k * Df[t] + ed[t])
            if f == 2:
              for c in mx: mu[c] *= ((30 * med + mx[c]) / (30 * mu[c] + me[c]))
            if f == 2:
              for c in hx: H[c] *= ((25 * 1.22 + hx[c]) / (25 * H[c] + he[c]))
    def prever(s, c, a, b, neutro=False):
        def f(t):
            if t in s.N: return s.A[t], s.D[t]
            l = s.L.get(c if c in s.L else 'copa:' + c, 0.) - .25; return math.exp(l / 2), math.exp(-l / 2)
        (A1, D1), (A2, D2) = f(a), f(b); m = s.mu[c] if c in s.mu else s.med; return m * A1 * D2 * (1 if neutro else s.H[c]), m * A2 * D1

def linhas(h, ate=None): return [(dia(r[0]), r[1], r[2], r[3], r[4], r[5], r[9], r[6], r[7], r[8]) for r in h['jogos'].values() if ate is None or dia(r[0]) < ate]
class Futebol:
    def __init__(s, h, hoje=None, **o):
        cf = {**CFG, **o}; s.rho = cf['rho']; hoje = hoje or max(dia(r[0]) for r in h['jogos'].values()) + 1; R = linhas(h, hoje)
        s.gols = Forca([(d, c, a, b, min(x, 6), min(y, 6), n) for d, c, a, b, x, y, n, *_ in R], hoje, cf['k'], cf['kl'], cf['meia'], cf['passos'])
        E = [(d, c, a, b, e, f, n) for d, c, a, b, x, y, n, e, f, k in R if e is not None]
        s.esc = Forca(E, hoje, 45., 60., 300, 24) if E else None
        s.tk, s.nk, s.ck = C.Counter(), C.Counter(), {}; ks, kn = C.Counter(), C.Counter()
        for d, c, a, b, x, y, n, e, f, k in R:
            if k is None: continue
            w = .5 ** ((hoje - d) / 300); ks[c] += w * k; kn[c] += w; s.tk[a] += w * k; s.tk[b] += w * k; s.nk[a] += w; s.nk[b] += w
        g = sum(ks.values()) / max(1, sum(kn.values())); s.kg = g; s.ck = {c: (15 * g + ks[c]) / (15 + kn[c]) for c in kn}
        s.jogos = s.gols.N
    def prever(s, c, a, b, neutro=False):
        x, y = s.gols.prever(c, a, b, neutro); T0 = 2.7; T = T0 * ((x + y) / T0) ** CFG['tot']; r = (x / y) ** CFG['fav']; y = T / (1 + r); x = T - y  # ajustes medidos em 2.798 jogos passados
        e = s.esc.prever(c, a, b, neutro) if s.esc else (5.3, 4.5); m = s.ck.get(c, s.kg)
        q = lambda t: (14 * m + s.tk[t]) / (14 + s.nk[t]); kt = m * (q(a) / m) * (q(b) / m)
        lim = lambda v, i, j: round(max(i, min(j, v)), 3)
        return dict(g=[lim(x, .15, 5.5), lim(y, .15, 5.5)], e=[lim(e[0], 1.5, 11), lim(e[1], 1.5, 11)], k=lim(kt, 1.5, 8), n=round(min(s.jogos[a], s.jogos[b]), 1))
def placares(x, y, rho=CFG['rho'], n=10):
    P = lambda l: [math.exp(-l) * l ** i / math.factorial(i) for i in range(n)]; a, b = P(x), P(y); m = [[a[i] * b[j] for j in range(n)] for i in range(n)]
    m[0][0] *= max(.2, 1 - x * y * rho); m[0][1] *= 1 + x * rho; m[1][0] *= 1 + y * rho; m[1][1] *= 1 - rho; s = sum(map(sum, m)); return [[v / s for v in l] for l in m]
def um_x_dois(m): return (sum(m[i][j] for i in range(len(m)) for j in range(i)), sum(m[i][i] for i in range(len(m))), sum(m[i][j] for i in range(len(m)) for j in range(i + 1, len(m))))

import re, unicodedata
chave = lambda s: ' '.join(re.sub(r'[^a-z ]', ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).split())
class Tenis:
    def __init__(s, h, hoje=None, k0=210., n0=5., e0=.4, jogos=True):
        s.R, s.n = C.defaultdict(lambda: 1500.), C.Counter(); s.g, s.gn = C.Counter(), C.Counter()
        for r in sorted(h['tenis'].values(), key=lambda r: r[0]):
            if hoje and dia(r[0]) >= hoje: break
            d, t, a, b, sa, sb, ja, jb, ev = r; a, b = t + ':' + chave(a), t + ':' + chave(b); p = s.chance(a, b); v = 1. if sa > sb else 0.
            m = (ja - jb) / max(1, ja + jb); v2 = .5 * v + .5 * max(0, min(1, .5 + 1.9 * m)) if jogos else v
            for q, z in ((a, v2 - p), (b, p - v2)): s.R[q] += k0 / (s.n[q] + n0) ** e0 * z
            s.n[a] += 1; s.n[b] += 1
    def chance(s, a, b): return 1 / (1 + 10 ** ((s.R[b] - s.R[a]) / 400))

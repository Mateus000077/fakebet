# Guarda os resultados dos últimos 14 meses, que alimentam o cálculo das odds: python3 dados/historico.py <historico.json> (lê e atualiza)
import json, sys, datetime as D, concurrent.futures as F
from atualizar import pega, placar, quando, LIGAS, SITE, AGORA
SO_HIST = ['bra.3', 'bra.4', 'bra.copa_do_nordeste', 'bra.camp.pernambucano', 'bra.camp.baiano', 'bra.camp.paranaense', 'eng.3', 'eng.4', 'esp.2', 'ita.2', 'ger.2', 'fra.2', 'por.2', 'ned.2', 'por.taca.portugal', 'ned.cup', 'eng.trophy', 'arg.copa', 'arg.2', 'fifa.cwc', 'uefa.super_cup', 'conmebol.recopa', 'fifa.intercontinental_cup', 'chi.1', 'uru.1', 'col.1', 'par.1', 'ecu.1', 'per.1', 'bol.1', 'ven.1', 'aut.1', 'gre.1', 'sui.1', 'den.1', 'nor.1', 'swe.1', 'cze.1', 'fifa.worldq.uefa', 'fifa.worldq.conmebol', 'fifa.worldq.afc', 'fifa.worldq.caf', 'fifa.worldq.concacaf', 'uefa.nations', 'afc.champions', 'concacaf.champions', 'concacaf.leagues.cup']
def meses(n):
    y, m = AGORA.year, AGORA.month
    for _ in range(n): yield f'{y}{m:02d}'; y, m = (y - 1, 12) if m == 1 else (y, m - 1)
def futebol(h, tudo):
    M = list(meses(14)); cur = set(M[:1] if AGORA.day > 4 else M[:2]); T = []
    for s in [l[0] for l in LIGAS] + SO_HIST:
        for m in M:
            if m in cur or f'{s}/{m}' not in h['feitos']: T.append((s, m))
    def um(t):
        s, m = t; x = pega(f'{SITE}soccer/{s}/scoreboard?dates={m}&lang=pt&region=br&limit=500'); R = []
        for e in (x or {}).get('events') or []:
            try:
                c = e['competitions'][0]; st = c['status']['type']
                if not st.get('completed') or any(w in st.get('name', '') for w in ('CANCEL', 'ABANDON', 'POSTPONED', 'FORFEIT')): continue
                P = {q['homeAway']: q for q in c['competitors']}; a, b = P['home'], P['away']; G, z = placar(c, a, b)
                if G is None: continue
                e2 = z.get('escanteios') or [None, None]; R.append([e['id'], quando(e['date']).strftime('%Y-%m-%d'), s, a['id'], b['id'], G[0], G[1], e2[0], e2[1], z.get('cartoes'), int(bool(c.get('neutralSite')))])
                h['nomes'][a['id']] = a['team'].get('displayName', ''); h['nomes'][b['id']] = b['team'].get('displayName', '')
            except Exception: pass
        return t, x is not None, R
    with F.ThreadPoolExecutor(8) as ex:
        for (s, m), ok, R in ex.map(um, T):
            for r in R: h['jogos'][r[0]] = r[1:]
            h['feitos'][f'{s}/{m}'] = len(R) if ok else -1
def tenis(h):
    M = list(meses(14)); T = [(t, m) for t in ('atp', 'wta') for m in M if m in M[:2] or f'{t}/{m}' not in h['feitos']]
    def um(t):
        x = pega(f'{SITE}tennis/{t[0]}/scoreboard?dates={t[1]}&limit=200'); R = []
        for e in (x or {}).get('events') or []:
            for g in e.get('groupings') or []:
                if 'singles' not in (g.get('grouping') or {}).get('slug', ''): continue
                for c in g.get('competitions') or []:
                    try:
                        P = c['competitors']; N = [p['athlete']['displayName'] for p in P]; st = c['status']['type']
                        if len(P) != 2 or not st.get('completed'): continue
                        S = [sum(bool(z.get('winner')) for z in p.get('linescores') or []) for p in P]; J = [sum(int(z.get('value') or 0) for z in p.get('linescores') or []) for p in P]
                        if max(S) < 1 or 'WALKOVER' in st.get('name', ''): continue
                        R.append([c['id'], quando(c['date']).strftime('%Y-%m-%d'), t[0], N[0], N[1], S[0], S[1], J[0], J[1], e.get('name', '')])
                    except Exception: pass
        return t, x is not None, R
    with F.ThreadPoolExecutor(6) as ex:
        for (t, m), ok, R in ex.map(um, T):
            for r in R: h['tenis'][r[0]] = r[1:]
            h['feitos'][f'{t}/{m}'] = len(R) if ok else -1
if __name__ == '__main__':
    try: h = json.load(open(sys.argv[1]))
    except Exception: h = {}
    for k in ('jogos', 'tenis', 'feitos', 'nomes'): h.setdefault(k, {})
    futebol(h, False); tenis(h); lim = (AGORA - D.timedelta(days=430)).strftime('%Y-%m-%d')
    for k in ('jogos', 'tenis'): h[k] = {i: r for i, r in h[k].items() if r[0] >= lim}
    json.dump(h, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print('historico:', len(h['jogos']), 'jogos,', len(h['tenis']), 'de tênis')

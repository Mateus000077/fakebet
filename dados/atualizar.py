# Atualiza jogos, placares e odds reais. Roda no GitHub Actions: python3 dados/atualizar.py <arquivo anterior> <saida>
# Fonte: dados públicos da ESPN; as odds vêm da Bet365 (ou da DraftKings, quando a Bet365 não aparece).
import json, sys, time, re, unicodedata, datetime as D, urllib.request, pathlib, concurrent.futures as F
AQUI = pathlib.Path(__file__).parent; UTC = D.timezone.utc; AGORA = D.datetime.now(UTC); MS = int(time.time() * 1000)
SITE = 'https://site.api.espn.com/apis/site/v2/sports/'; CORE = 'https://sports.core.api.espn.com/v2/sports/soccer/leagues/'
LIGAS = [('bra.1', 'brasileirao', 'Brasileirão Série A', 1), ('bra.copa_do_brazil', 'copa-do-brasil', 'Copa do Brasil', 2), ('conmebol.libertadores', 'libertadores', 'Libertadores', 3), ('conmebol.sudamericana', 'sul-americana', 'Sul-Americana', 4),
  ('bra.camp.paulista', 'paulistao', 'Paulistão', 5), ('bra.camp.carioca', 'carioca', 'Carioca', 6), ('bra.camp.mineiro', 'mineiro', 'Mineiro', 7), ('bra.camp.gaucho', 'gaucho', 'Gaúcho', 8), ('bra.supercopa_do_brazil', 'supercopa-do-brasil', 'Supercopa do Brasil', 9), ('bra.2', 'serie-b', 'Brasileirão Série B', 10),
  ('uefa.champions', 'champions-league', 'Champions League', 11), ('eng.1', 'premier-league', 'Premier League', 12), ('esp.1', 'la-liga', 'La Liga', 13), ('ita.1', 'serie-a-italia', 'Serie A (Itália)', 14), ('ger.1', 'bundesliga', 'Bundesliga', 15), ('fra.1', 'ligue-1', 'Ligue 1', 16),
  ('uefa.europa', 'europa-league', 'Europa League', 17), ('uefa.europa.conf', 'conference-league', 'Conference League', 18), ('por.1', 'liga-portugal', 'Liga Portugal', 19), ('ned.1', 'eredivisie', 'Eredivisie', 20), ('arg.1', 'argentino', 'Campeonato Argentino', 21),
  ('eng.fa', 'fa-cup', 'FA Cup', 22), ('eng.league_cup', 'copa-da-liga-inglesa', 'Copa da Liga Inglesa', 23), ('esp.copa_del_rey', 'copa-do-rei', 'Copa do Rei', 24), ('esp.super_cup', 'supercopa-da-espanha', 'Supercopa da Espanha', 25), ('ita.coppa_italia', 'copa-da-italia', 'Copa da Itália', 26), ('ita.super_cup', 'supercopa-da-italia', 'Supercopa da Itália', 27), ('ger.dfb_pokal', 'copa-da-alemanha', 'Copa da Alemanha', 28), ('fra.coupe_de_france', 'copa-da-franca', 'Copa da França', 29),
  ('ksa.1', 'saudita', 'Campeonato Saudita', 30), ('tur.1', 'turco', 'Campeonato Turco', 31), ('eng.2', 'championship', 'Championship', 32), ('sco.1', 'escoces', 'Campeonato Escocês', 33), ('bel.1', 'belga', 'Campeonato Belga', 34), ('mex.1', 'mexicano', 'Campeonato Mexicano', 35), ('usa.1', 'mls', 'MLS', 36), ('fifa.world', 'copa-do-mundo', 'Copa do Mundo', 37), ('fifa.friendly', 'amistosos', 'Amistosos de seleções', 38)]

def pega(u):
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'FakeBet (brincadeira entre amigos)'}), timeout=25) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (400, 404): return None
        except Exception: pass
        time.sleep(1.5 * (n + 1))
    return None
def norm(s): return re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())
VAZIAS = {'fc', 'cf', 'de', 'da', 'do', 'ac', 'sc', 'afc', 'club', 'the', 'united', 'city', 'real', 'and', 'e', 'athletic', 'atletico', 'sp', 'rj', 'mg', 'pr', 'futebol', 'clube'}
def pal(s): return {w for w in norm(s).split() if len(w) > 1}
def parecido(a, b):
    A, B = pal(a), pal(b); f = (A - VAZIAS) & (B - VAZIAS)
    if A == B or f: return True
    return any(x[:5] == y[:5] for x in A - VAZIAS for y in B - VAZIAS if min(len(x), len(y)) >= 5)
def quando(s): return D.datetime.fromisoformat(s.replace('Z', '+00:00'))
def dec(v):  # "23/20", "+120", 2.15 -> decimal
    if v in (None, ''): return None
    s = str(v).strip().upper()
    try:
        if s in ('EVS', 'EVENS', 'EVEN'): return 2.0
        if '/' in s: a, b = s.split('/'); return round(1 + float(a) / float(b), 2)
        n = float(s)
        if abs(n) >= 100: return round(1 + (n / 100 if n > 0 else 100 / -n), 2)
        return round(n, 2) if n > 1 else None
    except Exception: return None

def ler_odds(slug, eid):
    x = pega(f'{CORE}{slug}/events/{eid}/competitions/{eid}/odds?lang=pt&region=br'); its = (x or {}).get('items') or []
    for it in its:
        t = (it.get('bettingOdds') or {}).get('teamOdds') or {}; g = lambda k: dec((t.get(k) or {}).get('value'))
        r = [g('preMatchFullTimeResultHome'), g('preMatchFullTimeResultDraw'), g('preMatchFullTimeResultAway')]
        if not all(r): r = [(it.get(a) or {}).get('odds', {}).get('value') for a in ('homeTeamOdds',)] + [(it.get('drawOdds') or {}).get('value')] + [(it.get('awayTeamOdds') or {}).get('odds', {}).get('value')]; r = [dec(v) for v in r]
        if not all(r): continue
        o = {'casa': (it.get('provider') or {}).get('name', '').replace('Bet 365', 'Bet365'), 'r': r}
        dc = [g('preMatchDoubleChanceHomeOrDraw'), g('preMatchDoubleChanceHomeOrAway'), g('preMatchDoubleChanceDrawOrAway')]
        if all(dc): o['dc'] = dc
        try: l = float((t.get('preMatchOverUnderHandicap') or {}).get('value'))
        except Exception: l = None
        gl = [l, g('preMatchGoalLineOver'), g('preMatchGoalLineUnder')]
        if all(gl): o['gl'] = gl
        return o
    x = pega(f'{CORE}{slug}/events/{eid}/competitions/{eid}/odds?lang=en&region=us')
    for it in (x or {}).get('items') or []:
        am = lambda v: dec(v) if isinstance(v, (int, float)) and abs(v) >= 100 else None
        r = [am((it.get('homeTeamOdds') or {}).get('moneyLine')), am((it.get('drawOdds') or {}).get('moneyLine')), am((it.get('awayTeamOdds') or {}).get('moneyLine'))]
        if not all(r): continue
        o = {'casa': (it.get('provider') or {}).get('name', 'DraftKings'), 'r': r}; gl = [it.get('overUnder'), am(it.get('overOdds')), am(it.get('underOdds'))]
        if all(gl): o['gl'] = gl
        return o
    return None

def placar(c, casa, fora):
    st = c['status']['type']; nome = st.get('name', ''); G = [int(float(x.get('score') or 0)) for x in (casa, fora)]; s = {}
    det = c.get('details') or []; gols = [d for d in det if d.get('scoringPlay') and not d.get('shootout')]; seg = lambda d: (d.get('clock') or {}).get('value') or 0
    if re.search('AET|PEN|EXTRA', nome) and gols:  # vale o tempo normal, como nas casas de verdade
        n = [g for g in gols if seg(g) <= 5400]; G = [sum((g.get('team') or {}).get('id') == t['id'] for g in n) for t in (casa, fora)]; gols = n
    elif re.search('AET|PEN|EXTRA', nome): G = None
    if gols and G and sum(G) == len(gols):
        t = (min(gols, key=seg).get('team') or {}).get('id')
        if t in (casa['id'], fora['id']): s['primeiro'] = 'c' if t == casa['id'] else 'f'
    est = lambda t, k: next((int(float(x['displayValue'])) for x in t.get('statistics') or [] if x.get('name') == k and str(x.get('displayValue', '')).replace('.', '').isdigit()), None)
    e = [est(casa, 'wonCorners'), est(fora, 'wonCorners')]
    if None not in e and not re.search('AET|PEN|EXTRA', nome) and sum(e): s['escanteios'] = e
    if det and not re.search('AET|PEN|EXTRA', nome): s['cartoes'] = sum(bool(d.get('yellowCard') or d.get('redCard')) for d in det)
    return G, s

def futebol(d, log):
    ini, fim = (AGORA - D.timedelta(days=3)).strftime('%Y%m%d'), (AGORA + D.timedelta(days=30)).strftime('%Y%m%d'); fila = []
    with F.ThreadPoolExecutor(6) as ex: R = list(ex.map(lambda l: pega(f'{SITE}soccer/{l[0]}/scoreboard?dates={ini}-{fim}&lang=pt&region=br&limit=400'), LIGAS))
    for (slug, lid, nome, ordem), x in zip(LIGAS, R):
        ev = (x or {}).get('events') or []; log.append(f"{lid}: {'sem resposta' if x is None else len(ev)}")
        if not ev: continue
        L = d['ligas'].setdefault(lid, {'esp': 'futebol', 'jogos': {}}); L.update(esp='futebol', liga=nome, ord=ordem); usados = set()
        por = {j.get('es'): i for i, j in L['jogos'].items() if j.get('es')}
        for e in ev:
            try:
                c = e['competitions'][0]; T = {t['homeAway']: t for t in c['competitors']}; a, b = T['home'], T['away']; na, nb = (t['team'].get('displayName') or t['team']['name'] for t in (a, b)); dt = quando(e['date'])
                i = por.get(e['id']) or next((i for i, j in L['jogos'].items() if not j.get('es') and i not in usados and abs(quando(j['ini']) - dt) < D.timedelta(hours=40) and parecido(j['casa'], na) and parecido(j['fora'], nb)), None) or 'es-' + e['id']
                usados.add(i); j = L['jogos'].setdefault(i, {'casa': na, 'fora': nb, 'status': 'agendado'}); j['es'] = e['id']; j['ini'] = dt.strftime('%Y-%m-%dT%H:%M:00Z')
                if c.get('timeValid', True): j.pop('semHora', None)
                else: j['semHora'] = True
                for k, t in (('ec', a), ('ef', b)):
                    if t['team'].get('logo'): j[k] = t['team']['logo'].split('/500/')[-1] if '/soccer/500/' in t['team']['logo'] else ''
                st = c['status']['type']; n = st.get('name', '')
                if j['status'] == 'encerrado' and AGORA - dt > D.timedelta(hours=8): continue
                if re.search('CANCEL|ABANDON|FORFEIT', n): j['status'] = 'cancelado'
                elif 'POSTPONED' in n: j['status'] = 'cancelado' if AGORA - dt > D.timedelta(days=2) else 'agendado'; j['adiado'] = True
                elif st.get('state') == 'post' and st.get('completed'):
                    G, s = placar(c, a, b)
                    if G is None: j['status'] = 'cancelado'
                    else: j.update(status='encerrado', gc=G[0], gf=G[1], stats=s); j.pop('min', None)
                elif st.get('state') == 'in': j.update(status='ao_vivo', gc=int(float(a.get('score') or 0)), gf=int(float(b.get('score') or 0)), min=c['status'].get('displayClock', ''))
                else:
                    j['status'] = 'agendado'; [j.pop(k, None) for k in ('gc', 'gf', 'min')]; h = (dt - AGORA).total_seconds() / 3600; idade = (MS - j.get('oem', 0)) / 36e5
                    if 0 < h < 24 * 21 and idade > (.3 if h < 36 else 2.5 if h < 24 * 7 else 8): fila.append((slug, e['id'], j))
            except Exception as er: log.append(f'erro {lid} {e.get("id")}: {er!r}')
    with F.ThreadPoolExecutor(6) as ex:
        for (_, _, j), o in zip(fila, ex.map(lambda f: ler_odds(f[0], f[1]), fila)):
            j['oem'] = MS
            if o: j['od'] = o
    log.append(f'odds pedidas {len(fila)}, recebidas {sum(1 for f in fila if f[2].get("od"))}')

def tenis(d, log):
    J = [(L, i, j) for L in d['ligas'].values() if L['esp'] == 'tenis' for i, j in L['jogos'].items() if j['status'] in ('agendado', 'ao_vivo') and quando(j['ini']) < AGORA + D.timedelta(hours=30)]
    if not J: return
    n = 0
    for t in ('atp', 'wta'):
        for dia in range(-2, 2):
            x = pega(f"{SITE}tennis/{t}/scoreboard?dates={(AGORA + D.timedelta(days=dia)).strftime('%Y%m%d')}") or {}
            for c in (c for e in x.get('events') or [] for g in e.get('groupings') or [] for c in g.get('competitions') or []):
                try:
                    P = c['competitors']; N = [(p.get('athlete') or {}).get('displayName', '') for p in P]
                    if len(P) != 2 or not all(N): continue
                    for L, i, j in J:
                        if abs(quando(c['date']) - quando(j['ini'])) > D.timedelta(hours=30): continue
                        A, B = P if pal(j['casa']) <= pal(N[0]) and pal(j['fora']) <= pal(N[1]) else P[::-1] if pal(j['casa']) <= pal(N[1]) and pal(j['fora']) <= pal(N[0]) else (None, None)
                        if not A: continue
                        st = c['status']['type']; S = [{'a': int(u['value']), 'b': int(v['value'])} for u, v in zip(A.get('linescores') or [], B.get('linescores') or [])]
                        gs = [sum(bool(s.get('winner')) for s in q.get('linescores') or []) for q in (A, B)]
                        if st.get('completed'):
                            j.update(status='encerrado', gc=gs[0], gf=gs[1], stats={'sets': S}); n += 1
                            if max(gs) < (j.get('alvo') or 2) or re.search('RETIRED|WALKOVER|FORFEIT', st.get('name', '')): j['wo'] = True
                        elif st.get('state') == 'in': j.update(status='ao_vivo', gc=gs[0], gf=gs[1])
                except Exception as er: log.append(f'tenis: {er!r}')
    log.append(f'tenis encerrados agora: {n}')

def sonda(log):
    b = SITE + 'soccer/eng.1/scoreboard?'
    for q in ['dates=20261226', 'dates=20261226&lang=pt&region=br', 'dates=20261226-20261228', 'dates=20261226-20270120', 'dates=20261221-20261231&limit=400', 'dates=202612', 'dates=202701&limit=100', '', 'dates=20261221-20270123&limit=100']:
        try:
            with urllib.request.urlopen(urllib.request.Request(b + q, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25) as r: x = json.load(r); e = x.get('events', []); log.append(f"{q}: {len(e)} {[c['team']['displayName'] for c in e[0]['competitions'][0]['competitors']] if e else ''} {[o.get('provider') and o['provider']['name'] for o in (e[0]['competitions'][0].get('odds') or []) if o] if e else ''}")
        except urllib.error.HTTPError as er: log.append(f'{q}: {er.code} {er.read()[:120]}')
        except Exception as er: log.append(f'{q}: {er!r}')
def main():
    base = json.load(open(AQUI / 'jogos.json')); ant = {}
    try: ant = json.load(open(sys.argv[1]))
    except Exception: pass
    d = {'em': MS, 'ligas': {}}
    for lid, L in base['ligas'].items(): d['ligas'][lid] = json.loads(json.dumps(L))
    for lid, L in (ant.get('ligas') or {}).items():
        if L['esp'] == 'futebol':
            novo = d['ligas'].get(lid, {}).get('jogos', {}); d['ligas'][lid] = L
            for i, j in novo.items(): L['jogos'].setdefault(i, j) if not any(k.get('es') and parecido(k['casa'], j['casa']) and parecido(k['fora'], j['fora']) and abs(quando(k['ini']) - quando(j['ini'])) < D.timedelta(hours=40) for k in L['jogos'].values()) else None
        else:
            M = d['ligas'].setdefault(lid, L)
            for i, j in L['jogos'].items():
                if j['status'] in ('encerrado', 'cancelado') or i not in M['jogos']: M['jogos'][i] = j if M['jogos'].get(i, {}).get('status') != 'encerrado' else M['jogos'][i]
    log = []; sonda(log); futebol(d, log); tenis(d, log)
    for L in d['ligas'].values(): L['jogos'] = {i: j for i, j in L['jogos'].items() if not (j['status'] in ('encerrado', 'cancelado') and AGORA - quando(j['ini']) > D.timedelta(days=30))}
    d['ligas'] = {k: L for k, L in d['ligas'].items() if L['jogos']}; d['log'] = log
    if sum(len(L['jogos']) for L in d['ligas'].values()) < 5: sys.exit('poucos jogos')
    json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); print('\n'.join(log))
main()

# Atualiza jogos e placares e calcula as chances. Roda no GitHub Actions: python3 dados/atualizar.py <arquivo anterior> <saida> <historico>
# Fonte dos jogos: dados públicos da ESPN. As chances saem do cálculo próprio em modelo.py, sem olhar casas de apostas.
import json, sys, time, re, unicodedata, datetime as D, urllib.request, pathlib, concurrent.futures as F
AQUI = pathlib.Path(__file__).parent; UTC = D.timezone.utc; AGORA = D.datetime.now(UTC); MS = int(time.time() * 1000)
SITE = 'https://site.api.espn.com/apis/site/v2/sports/'
LIGAS = [('bra.1', 'brasileirao', 'Brasileirão Série A', 1), ('bra.copa_do_brazil', 'copa-do-brasil', 'Copa do Brasil', 2), ('conmebol.libertadores', 'libertadores', 'Libertadores', 3), ('conmebol.sudamericana', 'sul-americana', 'Sul-Americana', 4),
  ('bra.camp.paulista', 'paulistao', 'Paulistão', 5), ('bra.camp.carioca', 'carioca', 'Carioca', 6), ('bra.camp.mineiro', 'mineiro', 'Mineiro', 7), ('bra.camp.gaucho', 'gaucho', 'Gaúcho', 8), ('bra.supercopa_do_brazil', 'supercopa-do-brasil', 'Supercopa do Brasil', 9), ('bra.2', 'serie-b', 'Brasileirão Série B', 10),
  ('uefa.champions', 'champions-league', 'Champions League', 11), ('eng.1', 'premier-league', 'Premier League', 12), ('esp.1', 'la-liga', 'La Liga', 13), ('ita.1', 'serie-a-italia', 'Serie A (Itália)', 14), ('ger.1', 'bundesliga', 'Bundesliga', 15), ('fra.1', 'ligue-1', 'Ligue 1', 16),
  ('uefa.europa', 'europa-league', 'Europa League', 17), ('uefa.europa.conf', 'conference-league', 'Conference League', 18), ('por.1', 'liga-portugal', 'Liga Portugal', 19), ('ned.1', 'eredivisie', 'Eredivisie', 20), ('arg.1', 'argentino', 'Campeonato Argentino', 21),
  ('eng.fa', 'fa-cup', 'FA Cup', 22), ('eng.league_cup', 'copa-da-liga-inglesa', 'Copa da Liga Inglesa', 23), ('esp.copa_del_rey', 'copa-do-rei', 'Copa do Rei', 24), ('esp.super_cup', 'supercopa-da-espanha', 'Supercopa da Espanha', 25), ('ita.coppa_italia', 'copa-da-italia', 'Copa da Itália', 26), ('ita.super_cup', 'supercopa-da-italia', 'Supercopa da Itália', 27), ('ger.dfb_pokal', 'copa-da-alemanha', 'Copa da Alemanha', 28), ('fra.coupe_de_france', 'copa-da-franca', 'Copa da França', 29),
  ('ksa.1', 'saudita', 'Campeonato Saudita', 30), ('tur.1', 'turco', 'Campeonato Turco', 31), ('eng.2', 'championship', 'Championship', 32), ('sco.1', 'escoces', 'Campeonato Escocês', 33), ('bel.1', 'belga', 'Campeonato Belga', 34), ('mex.1', 'mexicano', 'Campeonato Mexicano', 35), ('usa.1', 'mls', 'MLS', 36), ('fifa.world', 'copa-do-mundo', 'Copa do Mundo', 37), ('fifa.friendly', 'amistosos', 'Amistosos de seleções', 38),
  ('esp.2', 'la-liga-2', 'La Liga 2', 39), ('ita.2', 'serie-b-italia', 'Serie B (Itália)', 40), ('ger.2', 'bundesliga-2', 'Bundesliga 2', 41), ('fra.2', 'ligue-2', 'Ligue 2', 42), ('eng.3', 'league-one', 'League One (Inglaterra)', 43), ('eng.4', 'league-two', 'League Two (Inglaterra)', 44), ('por.taca.portugal', 'taca-de-portugal', 'Taça de Portugal', 45), ('ned.2', 'holanda-2', 'Segunda divisão holandesa', 46), ('ned.cup', 'copa-da-holanda', 'Copa da Holanda', 47), ('gre.1', 'grego', 'Campeonato Grego', 48), ('aut.1', 'austriaco', 'Campeonato Austríaco', 49), ('den.1', 'dinamarques', 'Campeonato Dinamarquês', 50), ('bra.copa_do_nordeste', 'copa-do-nordeste', 'Copa do Nordeste', 51), ('col.1', 'colombiano', 'Campeonato Colombiano', 52), ('chi.1', 'chileno', 'Campeonato Chileno', 53), ('uru.1', 'uruguaio', 'Campeonato Uruguaio', 54), ('par.1', 'paraguaio', 'Campeonato Paraguaio', 55), ('ecu.1', 'equatoriano', 'Campeonato Equatoriano', 56), ('per.1', 'peruano', 'Campeonato Peruano', 57), ('bol.1', 'boliviano', 'Campeonato Boliviano', 58), ('ven.1', 'venezuelano', 'Campeonato Venezuelano', 59), ('arg.copa', 'copa-argentina', 'Copa Argentina', 60), ('conmebol.recopa', 'recopa', 'Recopa Sul-Americana', 61), ('eng.trophy', 'efl-trophy', 'EFL Trophy (Inglaterra)', 62), ('afc.champions', 'champions-asia', 'Champions da Ásia', 63), ('concacaf.champions', 'champions-concacaf', 'Champions da Concacaf', 64), ('aus.1', 'australiano', 'Campeonato Australiano', 65), ('ind.1', 'indiano', 'Campeonato Indiano', 66), ('rsa.1', 'sul-africano', 'Campeonato Sul-Africano', 67), ('jpn.1', 'japones', 'Campeonato Japonês', 68), ('chn.1', 'chines', 'Campeonato Chinês', 69), ('eng.w.1', 'inglesa-feminina', 'Liga Inglesa Feminina', 70), ('esp.w.1', 'espanhola-feminina', 'Liga Espanhola Feminina', 71), ('uefa.wchampions', 'champions-feminina', 'Champions Feminina', 72)]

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
    ini, fim = AGORA - D.timedelta(days=10), AGORA + D.timedelta(days=38); meses = sorted({x.strftime('%Y%m') for x in (ini + D.timedelta(days=n) for n in range((fim - ini).days + 1))})  # a fonte só aceita consulta por mês
    def liga(l):
        X = [pega(f'{SITE}soccer/{l[0]}/scoreboard?dates={m}&lang=pt&region=br&limit=400') for m in meses]; X = [x for x in X if x]
        return {'events': [e for x in X for e in x.get('events') or [] if ini < quando(e['date']) < fim]} if X else None
    with F.ThreadPoolExecutor(6) as ex: R = list(ex.map(liga, LIGAS))
    for (slug, lid, nome, ordem), x in zip(LIGAS, R):
        ev = (x or {}).get('events') or []; log.append(f"{lid}: {'sem resposta' if x is None else len(ev)}")
        if not ev: continue
        L = d['ligas'].setdefault(lid, {'esp': 'futebol', 'jogos': {}}); L.update(esp='futebol', liga=nome, ord=ordem, sl=slug); usados = set()
        por = {j.get('es'): i for i, j in L['jogos'].items() if j.get('es')}
        for e in ev:
            try:
                c = e['competitions'][0]; T = {t['homeAway']: t for t in c['competitors']}; a, b = T['home'], T['away']; na, nb = (t['team'].get('displayName') or t['team']['name'] for t in (a, b)); dt = quando(e['date'])
                i = por.get(e['id']) or next((i for i, j in L['jogos'].items() if not j.get('es') and i not in usados and abs(quando(j['ini']) - dt) < D.timedelta(hours=40) and parecido(j['casa'], na) and parecido(j['fora'], nb)), None) or 'es-' + e['id']
                usados.add(i); j = L['jogos'].setdefault(i, {'casa': na, 'fora': nb, 'status': 'agendado'}); j['es'] = e['id']; j['t'] = [a['id'], b['id']]; [j.pop(k, None) for k in ('od', 'oem', 'ec', 'ef', 'p')]
                if c.get('neutralSite'): j['neutro'] = 1
                j['ini'] = dt.strftime('%Y-%m-%dT%H:%M:00Z')
                if c.get('timeValid', True): j.pop('semHora', None)
                else: j['semHora'] = True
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
                    j['status'] = 'agendado'; [j.pop(k, None) for k in ('gc', 'gf', 'min')]
            except Exception as er: log.append(f'erro {lid} {e.get("id")}: {er!r}')

def achar(nome, slug, h, times):
    """Acha o time pelo nome quando o jogo não veio da fonte com o código dele."""
    pais = slug.split('.')[0] + '.'; C = [i for i, c in times.items() if any(x.startswith(pais) for x in c)]; n = norm(nome).split()
    for i in C:
        if norm(h['nomes'].get(i, '')).split() == n: return i
    P = [(len(pal(nome) & pal(h['nomes'].get(i, ''))) - .1 * len(pal(nome) ^ pal(h['nomes'].get(i, ''))) + .01 * len(times[i]), i) for i in C if parecido(nome, h['nomes'].get(i, ''))]
    return max(P)[1] if P else None

def chances(d, h, log):
    if not h.get('jogos'): return log.append('sem historico')
    M = Futebol(h); T = Tenis(h); slug = {l[1]: l[0] for l in LIGAS}; times = {}; n = m = 0; faltou = []
    for r in h['jogos'].values(): times.setdefault(r[2], set()).add(r[1]); times.setdefault(r[3], set()).add(r[1])
    for lid, L in d['ligas'].items():
        for i, j in L['jogos'].items():
            if j['status'] != 'agendado': continue
            if L['esp'] == 'futebol' and lid in slug:
                a, b = j.get('t') or [achar(j['casa'], slug[lid], h, times), achar(j['fora'], slug[lid], h, times)]
                if not a or not b: faltou.append(j['casa'] + ' x ' + j['fora'])
                j['m'] = M.prever(slug[lid], a or '?', b or '?', j.get('neutro')); j.pop('p', None); n += 1
            elif L['esp'] == 'tenis':
                q = [(T.n[t + chave(j['casa'])] + T.n[t + chave(j['fora'])], t) for t in ('atp:', 'wta:')]; k, t = max(q)
                if min(T.n[t + chave(j['casa'])], T.n[t + chave(j['fora'])]) >= 3 or not j.get('p'):
                    x = T.chance(t + chave(j['casa']), t + chave(j['fora']))
                    if (j.get('alvo') or 2) == 3: x = min(.98, max(.02, .5 + (x - .5) * 1.12))
                    j['p'] = [round(100 * x, 1), round(100 - 100 * x, 1)]; m += 1
    log.append(f'chances calculadas: {n} de futebol, {m} de tenis' + (f'; sem historico do time: {faltou[:6]}' if faltou else ''))

def tenis(d, log):
    J = [(L, j) for L in d['ligas'].values() if L['esp'] == 'tenis' for j in L['jogos'].values()]; n = novo = 0; lim = AGORA + D.timedelta(days=20)
    for t in ('atp', 'wta'):
        for mes in sorted({x.strftime('%Y%m') for x in (AGORA - D.timedelta(days=9), AGORA, lim)}):
            x = pega(f"{SITE}tennis/{t}/scoreboard?dates={mes}&limit=200") or {}
            for e, c in ((e, c) for e in x.get('events') or [] for g in e.get('groupings') or [] if 'singles' in (g.get('grouping') or {}).get('slug', '') for c in g.get('competitions') or []):
                try:
                    dt = quando(c['date']); P = c['competitors']; N = [(p.get('athlete') or {}).get('displayName', '') for p in P]
                    if len(P) != 2 or not all(N) or any(w in ' '.join(N).upper() for w in ('TBD', 'QUALIFIER', 'BYE')) or not AGORA - D.timedelta(days=10) < dt < lim: continue
                    st = c['status']['type']; j = A = B = None
                    for L, q in J:
                        if abs(dt - quando(q['ini'])) > D.timedelta(hours=30): continue
                        if q.get('es') == c['id'] or pal(q['casa']) <= pal(N[0]) and pal(q['fora']) <= pal(N[1]): j, A, B = q, *P; break
                        if pal(q['casa']) <= pal(N[1]) and pal(q['fora']) <= pal(N[0]): j, A, B = q, *P[::-1]; break
                    if not j:
                        if st.get('state') != 'pre': continue
                        lid = 'tenis-' + '-'.join(norm(e['name']).split())[:40]; L = d['ligas'].setdefault(lid, {'esp': 'tenis', 'liga': e['name'], 'ord': 40, 'jogos': {}})
                        j = {'casa': N[0], 'fora': N[1], 'status': 'agendado', 'es': c['id'], 'alvo': 3 if e.get('major') and t == 'atp' else 2}; L['jogos']['es-t' + c['id']] = j; J.append((L, j)); novo += 1; A, B = P
                    if j['status'] in ('encerrado', 'cancelado'): continue
                    if st.get('state') == 'pre':
                        j['ini'] = dt.strftime('%Y-%m-%dT%H:%M:00Z')
                        if c.get('timeValid', True): j.pop('semHora', None)
                        else: j['semHora'] = True
                    S = [{'a': int(u['value']), 'b': int(v['value'])} for u, v in zip(A.get('linescores') or [], B.get('linescores') or [])]; gs = [sum(bool(s.get('winner')) for s in q.get('linescores') or []) for q in (A, B)]
                    if st.get('completed'):
                        j.update(status='encerrado', gc=gs[0], gf=gs[1], stats={'sets': S}); n += 1
                        if max(gs) < (j.get('alvo') or 2) or re.search('RETIRED|WALKOVER|FORFEIT', st.get('name', '')): j['wo'] = True
                    elif re.search('CANCEL', st.get('name', '')): j['status'] = 'cancelado'
                    elif st.get('state') == 'in': j.update(status='ao_vivo', gc=gs[0], gf=gs[1], stats={'sets': S})
                except Exception as er: log.append(f'tenis: {er!r}')
    log.append(f'tenis: {novo} jogos novos, {n} encerrados')

def main():
    global Futebol, Tenis, chave; from modelo import Futebol, Tenis, chave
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
                if j['status'] != 'agendado' or j.get('es') or i not in M['jogos']: M['jogos'][i] = j if M['jogos'].get(i, {}).get('status') != 'encerrado' else M['jogos'][i]
    log = []; futebol(d, log); tenis(d, log)
    for L in d['ligas'].values():  # o mesmo jogo com nome diferente: some da lista, mas segue o resultado para pagar apostas antigas
        if L['esp'] != 'futebol': continue
        for i, j in L['jogos'].items():
            if j.get('es') and not j.get('dup'): continue
            o = next((k for k in L['jogos'].values() if k is not j and k.get('es') and not k.get('dup') and abs(quando(k['ini']) - quando(j['ini'])) < D.timedelta(hours=3) and (parecido(k['casa'], j['casa']) or parecido(k['fora'], j['fora']))), None)
            if o: n = {k: v for k, v in o.items() if k not in ('casa', 'fora', 'es')}; c, f = j['casa'], j['fora']; j.clear(); j.update(n, casa=c, fora=f, dup=1)
    try: chances(d, json.load(open(sys.argv[3])), log)
    except Exception as er: log.append(f'chances: {er!r}'); raise
    for L in d['ligas'].values(): L['jogos'] = {i: j for i, j in L['jogos'].items() if not (j['status'] in ('encerrado', 'cancelado') and AGORA - quando(j['ini']) > D.timedelta(days=30))}
    d['ligas'] = {k: L for k, L in d['ligas'].items() if L['jogos']}; d['log'] = log
    if sum(len(L['jogos']) for L in d['ligas'].values()) < 5: sys.exit('poucos jogos')
    json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); print('\n'.join(log))
if __name__ == '__main__': main()

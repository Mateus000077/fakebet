# Confere dados/jogos.json antes de publicar: python3 dados/conferir.py
import json, sys, datetime, pathlib
d = json.load(open(pathlib.Path(__file__).parent / 'jogos.json')); erros = []; n = 0
assert isinstance(d['em'], int) and d['ligas']
for lid, L in d['ligas'].items():
    if L.get('esp') not in ('futebol', 'tenis', 'mesa') or not L.get('liga') or not isinstance(L.get('ord'), (int, float)): erros.append(f'{lid}: cabeçalho')
    for i, j in L.get('jogos', {}).items():
        n += 1
        try: datetime.datetime.fromisoformat(j['ini'].replace('Z', '+00:00'))
        except Exception: erros.append(f'{lid}/{i}: ini')
        if not j.get('casa') or not j.get('fora') or j.get('status') not in ('agendado', 'ao_vivo', 'encerrado', 'cancelado'): erros.append(f'{lid}/{i}: times ou status')
        if j.get('status') == 'encerrado' and not (isinstance(j.get('gc'), int) and isinstance(j.get('gf'), int)): erros.append(f'{lid}/{i}: placar')
        if j.get('p') and len(j['p']) != (3 if L.get('esp') == 'futebol' else 2): erros.append(f'{lid}/{i}: p')
print(n, 'jogos;', 'ok' if not erros else erros); sys.exit(bool(erros))

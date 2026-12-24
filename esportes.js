// Futebol, tênis e tênis de mesa: odds, bilhete e liquidação
const ESP = {
  futebol: { t: 'Jogos de futebol', e: '⚽', n: 'Futebol', b: 'Buscar time ou liga...', v: 'futebol' },
  tenis: { t: 'Jogos de tênis', e: '🎾', n: 'Tênis', b: 'Buscar jogador, time ou torneio...', v: 'tênis' },
  mesa: { t: 'Jogos de tênis de mesa', e: '🏓', n: 'Tênis de Mesa', b: 'Buscar jogador, time ou torneio...', v: 'tênis de mesa' }
};
ESP.tenis.e = '🎾';
const fat = [1]; for (let i = 1; i < 90; i++) fat[i] = fat[i - 1] * i;
const poi = (l, k) => Math.exp(-l) * Math.pow(l, k) / fat[k];
const acima = (l, x) => { let s = 0; for (let k = 0; k <= Math.floor(x); k++) s += poi(l, k); return 1 - s; };
const odd = p => Math.round(Math.max(1.01, Math.min(150, .935 / Math.max(p, .0001))) * 100) / 100;
const cacheOdds = {};
function matriz(a, b) { const m = []; for (let i = 0; i < 9; i++) { m[i] = []; for (let j = 0; j < 9; j++) m[i][j] = poi(a, i) * poi(b, j); } return m; }
const soma = (m, f) => { let s = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (f(i, j)) s += m[i][j]; return s; };
function lambdas([h, , a]) {
  let best = [1.4, 1.1], e = 9; const tenta = (x, y) => { const m = matriz(x, y), d = (soma(m, (i, j) => i > j) - h) ** 2 + (soma(m, (i, j) => i < j) - a) ** 2 + .0004 * (x + y - 2.7) ** 2; if (d < e) { e = d; best = [x, y]; } };
  for (let x = .3; x < 4; x += .3) for (let y = .3; y < 4; y += .3) tenta(x, y);
  const [bx, by] = best; for (let x = bx - .25; x < bx + .26; x += .05) for (let y = by - .25; y < by + .26; y += .05) if (x > .1 && y > .1) tenta(x, y);
  return best;
}
const v1 = n => String(n).replace('.', ',');
function mercados(j) {
  const chave = j.id + (j.p || []).join(); if (cacheOdds[chave]) return cacheOdds[chave];
  const C = j.casa, F = j.fora, M = []; const add = (nome, cols, ops) => M.push({ nome, cols, ops: ops.map(([k, n, p]) => ({ k, n, o: odd(p) })) });
  let p = Array.isArray(j.p) && j.p.length >= 2 ? j.p.map(Number) : j.esp === 'futebol' ? [42, 27, 31] : [50, 50];
  const t = p.reduce((a, b) => a + b, 0) || 1; p = p.map(x => x / t);
  if (j.esp === 'futebol') {
    const [a, b] = lambdas(p), m = matriz(a, b), s = f => soma(m, f), h = s((i, k) => i > k), x = s((i, k) => i === k), f = s((i, k) => i < k), z = m[0][0];
    const ou = (pre, l, xs) => xs.flatMap(n => { const o = acima(l, n); return [[pre + 'o' + n, 'Mais de ' + v1(n), o], [pre + 'u' + n, 'Menos de ' + v1(n), 1 - o]]; });
    add('Resultado final', 3, [['r1', '1 · ' + C, h], ['rx', 'X · Empate', x], ['r2', '2 · ' + F, f]]);
    add('Dupla chance', 3, [['d1x', `1X · ${C} ou empate`, h + x], ['d12', '12 · Sem empate', h + f], ['dx2', `X2 · Empate ou ${F}`, x + f]]);
    add('Empate anula aposta', 2, [['n1', C, h / (h + f)], ['n2', F, f / (h + f)]]);
    add('Handicap (vantagem de gols)', 2, [['h1-', C + ' −1,5', s((i, k) => i - k > 1)], ['h2+', F + ' +1,5', s((i, k) => i - k < 2)], ['h1+', C + ' +1,5', s((i, k) => k - i < 2)], ['h2-', F + ' −1,5', s((i, k) => k - i > 1)]]);
    add('Total de gols', 4, ou('g', a + b, [.5, 1.5, 2.5, 3.5]));
    const am = (1 - Math.exp(-a)) * (1 - Math.exp(-b)); add('Ambas as equipes marcam', 2, [['as', 'Sim', am], ['an', 'Não', 1 - am]]);
    add('Gols do ' + C, 4, ou('c', a, [.5, 1.5])); add('Gols do ' + F, 4, ou('f', b, [.5, 1.5]));
    add('Time marca gol', 2, [['mcs', C + ' marca · Sim', 1 - Math.exp(-a)], ['mcn', C + ' marca · Não', Math.exp(-a)], ['mfs', F + ' marca · Sim', 1 - Math.exp(-b)], ['mfn', F + ' marca · Não', Math.exp(-b)]]);
    add('Primeiro a marcar', 3, [['pc', C, (1 - z) * a / (a + b)], ['pn', 'Nenhum gol', z], ['pf', F, (1 - z) * b / (a + b)]]);
    const ec = 5 * Math.pow(a / ((a + b) / 2), .45), ef = 5 * Math.pow(b / ((a + b) / 2), .45);
    add('Total de escanteios', 4, ou('e', ec + ef, [7.5, 8.5, 9.5, 10.5])); add('Escanteios do ' + C, 4, ou('ec', ec, [3.5, 4.5, 5.5])); add('Escanteios do ' + F, 4, ou('ef', ef, [3.5, 4.5, 5.5]));
    add('Total de cartões', 3, ou('k', 4.7, [3.5, 4.5, 5.5])); add('Total de laterais', 3, ou('l', 35.5, [29.5, 34.5, 39.5]));
    add('Placar exato', 5, ['0-0', '1-0', '0-1', '1-1', '2-0', '0-2', '2-1', '1-2', '2-2', '3-0', '0-3', '3-1', '1-3', '3-2', '2-3'].map(q => { const [i, k] = q.split('-'); return ['x' + q, q.replace('-', ' × '), m[i][k]]; }));
  } else {
    const h = p[0], alvo = j.alvo || (j.esp === 'mesa' ? 3 : 2); let lo = .02, hi = .98;
    const comb = (n, k) => fat[n] / fat[k] / fat[n - k], ex = (s, k) => comb(alvo - 1 + k, k) * s ** alvo * (1 - s) ** k, ven = s => { let r = 0; for (let k = 0; k < alvo; k++) r += ex(s, k); return r; };
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; ven(mid) < h ? lo = mid : hi = mid; } const s = lo, un = j.esp === 'mesa' ? 'partidas' : 'sets';
    add('Vencedor', 2, [['v1', '1 · ' + C, h], ['v2', '2 · ' + F, 1 - h]]);
    add(`Placar em ${un}`, alvo === 2 ? 4 : 3, [...Array(alvo).keys()].map(k => [`x${alvo}-${k}`, `${alvo} × ${k}`, ex(s, k)]).concat([...Array(alvo).keys()].reverse().map(k => [`x${k}-${alvo}`, `${k} × ${alvo}`, ex(1 - s, k)])));
    const tot = []; for (let n = alvo; n < 2 * alvo - 1; n++) { let u = 0; for (let k = 0; k <= n - alvo; k++) u += ex(s, k) + ex(1 - s, k); tot.push([`so${n + .5}`, `Mais de ${n},5`, 1 - u], [`su${n + .5}`, `Menos de ${n},5`, u]); }
    add(`Total de ${un}`, tot.length > 2 ? 4 : 2, tot);
    let hc = 0, hf = 0; for (let k = 0; k <= alvo - 2; k++) { hc += ex(s, k); hf += ex(1 - s, k); }
    add(`Handicap de ${un}`, 2, [['h1-', C + ' −1,5', hc], ['h2+', F + ' +1,5', 1 - hc], ['h1+', C + ' +1,5', 1 - hf], ['h2-', F + ' −1,5', hf]]);
    add(j.esp === 'mesa' ? 'Vencedor da 1ª partida' : 'Vencedor do 1º set', 2, [['u1', C, s], ['u2', F, 1 - s]]);
    if (j.esp === 'tenis') {
      const eq = 1 - Math.abs(2 * s - 1), med = alvo === 2 ? 20 + 3.5 * eq : 33 + 6 * eq, base = Math.round(med) - .5, Z = x => 1 / (1 + Math.exp(-1.7 * x / (alvo === 2 ? 4.6 : 8)));
      add('Total de games', 4, [base - 2, base, base + 2].flatMap(n => { const u = Z(n - med); return [[`q${'o'}${n}`, 'Mais de ' + v1(n), 1 - u], [`qu${n}`, 'Menos de ' + v1(n), u]]; }));
      const tb = .2 + .2 * eq; add('Tiebreak no jogo', 2, [['ts', 'Sim', tb], ['tn', 'Não', 1 - tb]]);
    }
  }
  return cacheOdds[chave] = M;
}
const acha = (j, k) => { for (const m of mercados(j)) for (const o of m.ops) if (o.k === k) return { m, o }; };

// g = ganhou, p = perdeu, v = anulada, null = ainda não dá para saber
function resolver(j, k) {
  if (!j) return null; if (j.status === 'cancelado') return 'v';
  if (j.status !== 'encerrado' || !Number.isFinite(j.gc) || !Number.isFinite(j.gf)) return null;
  const a = j.gc, b = j.gf, t = j.stats || {}, r = x => x ? 'g' : 'p', q = parseFloat(k.replace(/^[a-z]+/, '')), ou = (n, pre) => n == null || !Number.isFinite(n) ? 'v' : r(k.startsWith(pre + 'o') ? n > q : n < q), par = x => Array.isArray(x) && x.length === 2 ? x : null;
  if (k[0] === 'x') return r(k === `x${a}-${b}`);
  if (k[0] === 'h') return r({ 'h1-': a - b > 1, 'h2+': a - b < 2, 'h1+': b - a < 2, 'h2-': b - a > 1 }[k]);
  if (j.esp !== 'futebol') {
    if (j.wo) return 'v';
    const sets = Array.isArray(t.sets) && t.sets.length ? t.sets.map(s => Array.isArray(s) ? s : [s.a, s.b]) : null;
    if (k === 'v1' || k === 'v2') return r(k === 'v1' ? a > b : b > a); if (k[0] === 's') return ou(a + b, 's');
    if (k[0] === 'u') return sets ? r(k === 'u1' ? sets[0][0] > sets[0][1] : sets[0][1] > sets[0][0]) : 'v';
    if (k[0] === 'q') return sets ? ou(sets.reduce((n, s) => n + s[0] + s[1], 0), 'q') : 'v';
    if (k[0] === 't') { if (!sets) return 'v'; const tb = sets.some(s => s[0] + s[1] === 13); return r(k === 'ts' ? tb : !tb); }
    return 'v';
  }
  if (k[0] === 'r') return r({ r1: a > b, rx: a === b, r2: a < b }[k]);
  if (k[0] === 'd') return r({ d1x: a >= b, d12: a !== b, dx2: a <= b }[k]);
  if (k[0] === 'n') return a === b ? 'v' : r(k === 'n1' ? a > b : b > a);
  if (k[0] === 'g') return ou(a + b, 'g');
  if (k === 'as' || k === 'an') return r((a > 0 && b > 0) === (k === 'as'));
  if (k[0] === 'm') return r({ mcs: a > 0, mcn: a === 0, mfs: b > 0, mfn: b === 0 }[k]);
  if (k[0] === 'p') { if (a + b === 0) return r(k === 'pn'); if (k === 'pn') return 'p'; if (a === 0 || b === 0) return r(k === (a ? 'pc' : 'pf')); return t.primeiro ? r(k === 'p' + t.primeiro) : 'v'; }
  const e = par(t.escanteios);
  if (k.startsWith('ec')) return ou(e && e[0], 'ec'); if (k.startsWith('ef')) return ou(e && e[1], 'ef'); if (k[0] === 'e') return ou(e && e[0] + e[1], 'e');
  if (k[0] === 'c') return ou(a, 'c'); if (k[0] === 'f') return ou(b, 'f');
  if (k[0] === 'k') return ou(t.cartoes, 'k'); if (k[0] === 'l') return ou(t.laterais, 'l');
  return 'v';
}
const abertoAposta = j => j && j.status === 'agendado' && new Date(j.ini) > Date.now();
const estado = j => j.status === 'encerrado' || j.status === 'cancelado' ? 'encerrados' : j.status === 'ao_vivo' || (new Date(j.ini) <= Date.now() && !j.semHora) ? 'vivo' : 'agendados';

function togSel(jid, k) {
  const j = S.jogos[jid]; if (!abertoAposta(j)) return avisar('Esse jogo já começou. As apostas dele fecharam.', 'ruim');
  const i = S.bilhete.findIndex(s => s.j === jid), mesmo = i >= 0 && S.bilhete[i].k === k;
  if (i >= 0) S.bilhete.splice(i, 1);
  if (!mesmo) { if (S.bilhete.length >= 20) return avisar('O bilhete aceita no máximo 20 seleções.', 'ruim'); S.bilhete.push({ j: jid, k }); }
  render();
}
const linhasBilhete = () => S.bilhete.map(s => { const j = S.jogos[s.j], a = j && acha(j, s.k); return a && { ...s, jogo: j, m: a.m, o: a.o, ok: abertoAposta(j) }; }).filter(Boolean);
const oddTotal = L => Math.round(L.reduce((p, l) => p * l.o.o, 1) * 100) / 100;
async function apostar() {
  const L = linhasBilhete(), v = lerValor(S.valor); if (!L.length) return;
  if (L.some(l => !l.ok)) throw new Error('Um dos jogos já começou. Tire ele do bilhete.');
  if (v < 100) throw new Error('A aposta mínima é R$ 1,00 fake.');
  const o = oddTotal(L); await debitar(S.eu, v, c => ({ apostado: c.apostado + v }));
  await db.collection('apostas').add({ st: 'pendente', conta: S.eu, valor: v, odd: o, ret: Math.round(v * o), em: Date.now(), sels: L.map(l => ({ j: l.j, k: l.k, n: l.o.n, m: l.m.nome, o: l.o.o, jogo: `${l.jogo.casa} × ${l.jogo.fora}`, esp: l.jogo.esp, liga: l.jogo.liga })) });
  S.bilhete = []; avisar(`Aposta de ${real(v)} fake feita! Retorno potencial: ${real(Math.round(v * o))}.`);
}
let liquidando = false, denovo = false;
async function liquidar() {
  if (!S.pronto || S.leitura || !S.eu) return; if (liquidando) { denovo = true; return; } liquidando = true;
  try {
    for (const b of Object.values(S.apostas)) {
      if (b.st !== 'pendente') continue; const rs = b.sels.map(s => resolver(S.jogos[s.j], s.k));
      const perdeu = rs.includes('p'); if (!perdeu && rs.includes(null)) continue;
      const o = b.sels.reduce((p, s, i) => rs[i] === 'g' ? p * s.o : p, 1), pago = perdeu ? 0 : Math.round(b.valor * o), st = perdeu ? 'perdido' : rs.every(r => r === 'v') ? 'anulado' : 'ganho';
      let fiz = false; await mexer('apostas/' + b.id, x => { fiz = false; if (x.st !== 'pendente') return null; fiz = true; return { st, pago, fim: Date.now(), sels: x.sels.map((s, i) => ({ ...s, r: rs[i] || '' })) }; });
      b.st = st; if (fiz) await creditar(b.conta, pago, c => ({ retornado: c.retornado + pago, ganhos: c.ganhos + (st === 'ganho' ? 1 : 0), perdidos: c.perdidos + (st === 'perdido' ? 1 : 0) }));
    }
  } catch (e) { console.warn(e); }
  liquidando = false; if (denovo) { denovo = false; liquidar(); }
}

// Telas
const sigla = n => { const p = n.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(x => x.length > 2 || /^[A-Z]{2}$/.test(x)); return ((p[0] || n)[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
function cardJogo(j) {
  const M = mercados(j), ab = abertoAposta(j), sel = S.bilhete.find(s => s.j === j.id), open = S.abertos[j.id], es = estado(j);
  const op = o => `<button class="odd ${sel && sel.k === o.k ? 'on' : ''}" ${ab ? '' : 'disabled'} data-a="sel" data-v="${esc(j.id)}" data-k="${esc(o.k)}"><b>${esc(o.n)}</b><i>${num2(o.o)}</i></button>`;
  const grade = m => `<div class="odds c${m.cols}">${m.ops.map(op).join('')}</div>`, pl = es !== 'agendados' && Number.isFinite(j.gc);
  const sets = j.stats?.sets && Array.isArray(j.stats.sets) ? `<div class="mono sets">${j.stats.sets.map(s => esc((s.a ?? s[0]) + '-' + (s.b ?? s[1]))).join('  ')}</div>` : '';
  const qd = j.semHora ? dataHora(j.ini, { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + ' · horário a definir' : dataHora(j.ini, { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + ' · ' + dataHora(j.ini, { hour: '2-digit', minute: '2-digit' });
  return `<article class="jogo"><div class="mono quando">${qd}${es === 'vivo' ? '<span class="tag vivo">● AO VIVO</span>' : es === 'encerrados' ? `<span class="tag">${j.status === 'cancelado' ? 'CANCELADO' : 'ENCERRADO'}</span>` : ''}</div>
  ${[[j.casa, j.gc], [j.fora, j.gf]].map(([n, g]) => `<div class="time"><span class="esc">${esc(sigla(n))}</span><b>${esc(n)}</b>${pl ? `<i class="gol">${esc(g)}</i>` : ''}</div>`).join('')}${sets}
  ${grade(M[0])}<button class="link" data-a="abrir" data-v="${esc(j.id)}">${open ? 'Fechar mercados' + IC.cima : `Todos os mercados (${M.length})` + IC.baixo}</button>
  ${open ? `<div class="mercs">${M.slice(1).map(m => `<h4>${esc(m.nome)}</h4>${grade(m)}`).join('')}<p class="mini">Se a estatística do mercado não vier no resultado (escanteios, cartões, laterais, quem marcou primeiro ou, no tênis e no tênis de mesa, games, vencedor do 1º set ou tiebreak), a seleção é anulada e conta odd 1,00.</p></div>` : ''}</article>`;
}
function telaEsporte(e) {
  const E = ESP[e], todos = Object.values(S.jogos).filter(j => j.esp === e), q = slug(S.busca), ligas = [...new Set(todos.sort((a, b) => (a.ord ?? 50) - (b.ord ?? 50)).map(j => j.liga))];
  let L = todos.filter(j => (S.filtro === 'todos' ? estado(j) !== 'encerrados' || Date.now() - new Date(j.ini) < 864e5 : estado(j) === S.filtro) && (!S.liga || j.liga === S.liga) && (!q || slug(j.casa + ' ' + j.fora + ' ' + j.liga).includes(q)));
  const g = {}; L.sort((a, b) => new Date(a.ini) - new Date(b.ini)).forEach(j => (g[j.liga] ||= []).push(j)); if (S.filtro === 'encerrados') for (const k in g) g[k].reverse();
  const prim = l => Math.min(...g[l].map(j => +new Date(j.ini))), ord = Object.keys(g).sort((a, b) => prim(a) - prim(b));
  return `<div class="duas"><section><div class="cab"><h2>${E.e} ${E.t}</h2><span class="mono fraco">Última atualização: ${S.meta ? quando(S.meta.em) + ' (Brasília)' : '—'}</span></div>
  <label class="campo busca">${IC.busca}<input id="busca" data-i="busca" value="${esc(S.busca)}" placeholder="${E.b}" aria-label="${E.b}" autocomplete="off"></label>
  <div class="chips">${[['todos', 'Todos'], ['vivo', 'Ao vivo'], ['agendados', 'Agendados'], ['encerrados', 'Encerrados']].map(([k, n]) => `<button class="chip ${S.filtro === k ? 'br' : ''}" data-a="filtro" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="chips"><button class="chip ${S.liga ? '' : 'vd'}" data-a="liga" data-v="">Todas</button>${ligas.map(l => `<button class="chip ${S.liga === l ? 'vd' : ''}" data-a="liga" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</div>
  ${ord.map(l => `<div class="liga"><b>${esc(l)}</b><span class="mono">${g[l].length}</span></div>${g[l].map(cardJogo).join('')}`).join('') || `<div class="vazio"><span class="gde">${E.e}</span><b>${todos.length ? 'Nenhum jogo com esse filtro.' : `Nenhum jogo de ${E.v} catalogado ainda.`}</b><p>${todos.length ? 'Troque o filtro ou apague a busca.' : 'Os jogos principais entram aqui na atualização de hora em hora. É só voltar daqui a pouco! ⏰'}</p></div>`}
  <div class="rodape"><p>Torneios e campeonatos principais de ${E.v}, agrupados por torneio e dia. Os jogos e resultados são atualizados de hora em hora.</p><p>Odds geradas pela simulação. Jogo encerrado sem a estatística de um mercado anula aquela seleção (odd 1,00).</p></div></section>
  <aside>${painelBilhete()}</aside></div>`;
}
function painelBilhete() {
  const L = linhasBilhete(), v = lerValor(S.valor), o = oddTotal(L), sal = eu().saldo;
  if (!L.length) return `<div class="painel bil"><h3>${IC.bilhete} Bilhete</h3><p class="trac">Toque numa odd para adicionar ao bilhete.</p></div>`;
  return `<div class="painel bil"><h3>${IC.bilhete} Bilhete <span class="n">${L.length}</span><button class="limpar" data-a="limparBil">${IC.lixo} Limpar</button></h3>
  ${L.map(l => `<div class="sel ${l.ok ? '' : 'fech'}"><div><b>${esc(l.o.n)}</b><em>${ESP[l.jogo.esp].e} ${ESP[l.jogo.esp].n} · ${esc(l.jogo.liga)}</em><small>${esc(l.m.nome)} · ${esc(l.jogo.casa)} × ${esc(l.jogo.fora)}${l.ok ? '' : ' · já começou'}</small></div><i>${num2(l.o.o)}</i><button aria-label="Tirar do bilhete" data-a="sel" data-v="${esc(l.j)}" data-k="${esc(l.k)}">${IC.x}</button></div>`).join('')}
  <label class="rot" for="valor">Valor da aposta fake (R$)</label><input id="valor" class="cx" data-i="valor" inputmode="decimal" value="${esc(S.valor)}">
  <div class="chips">${[5, 10, 25, 50].map(n => `<button class="chip mono" data-a="valor" data-v="${n}">R$ ${n}</button>`).join('')}<button class="chip" data-a="valor" data-v="${(sal / 100).toFixed(2).replace('.', ',')}">Tudo (${real(sal)})</button></div>
  <dl class="res"><div><dt>Odd total</dt><dd class="vd">${num2(o)}</dd></div><div><dt>Retorno potencial</dt><dd>${real(Math.round(v * o))}</dd></div><div><dt>Lucro potencial</dt><dd class="vd">${real(Math.round(v * o) - v)}</dd></div></dl>
  <button class="btn" data-a="apostar" ${S.ocupado || !v || v > sal ? 'disabled' : ''}>${v > sal ? 'Saldo fake insuficiente' : `Apostar ${real(v)} fake`}</button><p class="mini c">Dinheiro de mentira. Nada aqui vale de verdade.</p></div>`;
}
function telaMeus() {
  const c = eu(), B = Object.values(S.apostas).filter(b => b.conta === S.eu).sort((a, b) => b.em - a.em), pos = ranking().findIndex(x => x.id === c.id) + 1, lp = c.retornado - c.apostado + B.filter(b => b.st === 'pendente').reduce((s, b) => s + b.valor, 0);
  const R = { g: '✅', p: '❌', v: '➖' }, N = { pendente: 'Pendente', ganho: 'Ganho', perdido: 'Perdido', anulado: 'Anulado' };
  return `<div class="tit">${av(c, 'm')}<div><h2>Meus bilhetes</h2><p>Bilhetes de ${esc(c.nome)} · ${pos}º de ${ranking().length} no ranking</p></div></div>
  <div class="kpis ${[c.saldo, c.apostado, c.retornado, lp].some(v => real(v).length > 15) ? 'largo' : ''}">${[['Saldo atual', real(c.saldo), 'vd'], ['Total apostado', real(c.apostado)], ['Total retornado', real(c.retornado)], ['Lucro/prejuízo', real(lp), lp < 0 ? 'vm' : ''], ['Bilhetes ganhos', c.ganhos, 'vd'], ['Bilhetes perdidos', c.perdidos, 'vm']].map(([a, b, k]) => `<div><small>${a}</small>${cabe(String(b), 17, k || '')}</div>`).join('')}</div>
  <p class="mono fraco">Recargas da banca: ${c.recargas} × R$ 100,00 fake</p>
  ${B.map(b => `<article class="bilh ${b.st}"><header><span class="mono fraco">${quando(b.em)}</span><span class="tag ${b.st}">${N[b.st]}</span></header>${b.sels.map(s => `<div class="lin"><span>${R[s.r] || '⏳'} <b>${esc(s.n)}</b><small>${esc(s.m)} · ${esc(s.jogo)} · ${esc(s.liga)}</small></span><i class="mono">${num2(s.o)}</i></div>`).join('')}<footer class="mono"><span>Aposta ${real(b.valor)}</span><span>Odd ${num2(b.odd)}</span><b class="vd">${b.st === 'pendente' ? 'Retorno ' + real(b.ret) : 'Pago ' + real(b.pago || 0)}</b></footer></article>`).join('') || '<p class="nada">Nenhum bilhete ainda. Escolha uma odd nos jogos para começar.</p>'}`;
}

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
// Arredonda como as casas: degraus maiores conforme a odd cresce
const DEGRAU = [21, 23, 26, 29, 34, 41, 51, 67, 81, 101, 126, 151, 201];
function odd(p, m = .94) { const o = Math.max(1.01, m / Math.max(p, .0001)), q = s => Math.round(Math.round(o / s) * s * 100) / 100; return o < 2 ? q(.01) : o < 3 ? q(.05) : o < 5 ? q(.1) : o < 10 ? q(.25) : o < 12 ? q(.5) : o < 20 ? q(1) : DEGRAU.reduce((a, b) => Math.abs(b - o) < Math.abs(a - o) ? b : a); }
const cacheOdds = {};
const NG = 11;
// Chance de cada placar. O ajuste nos placares baixos (Dixon-Coles) corrige empates, que a conta simples subestima
function matriz(a, b, ro = -.07) { const m = []; let s = 0; for (let i = 0; i < NG; i++) { m[i] = []; for (let j = 0; j < NG; j++) { const x = i + j < 3 && i < 2 && j < 2 ? i ? j ? 1 - ro : 1 + b * ro : j ? 1 + a * ro : 1 - a * b * ro : 1; s += m[i][j] = poi(a, i) * poi(b, j) * x; } } for (const l of m) for (let j = 0; j < NG; j++) l[j] /= s; return m; }
const soma = (m, f) => { let s = 0; for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) if (f(i, j)) s += m[i][j]; return s; };
function lambdas([h, , a]) {
  let best = [1.4, 1.1], e = 9; const tenta = (x, y) => { const m = matriz(x, y), d = (soma(m, (i, j) => i > j) - h) ** 2 + (soma(m, (i, j) => i < j) - a) ** 2 + .0004 * (x + y - 2.7) ** 2; if (d < e) { e = d; best = [x, y]; } };
  for (let x = .3; x < 4; x += .3) for (let y = .3; y < 4; y += .3) tenta(x, y);
  const [bx, by] = best; for (let x = bx - .25; x < bx + .26; x += .05) for (let y = by - .25; y < by + .26; y += .05) if (x > .1 && y > .1) tenta(x, y);
  return best;
}
const v1 = n => String(n).replace('.', ',');
function mercados(j) {
  if (j.esp === 'futebol' && !j.m && !j.p) return [];
  const chave = j.id + JSON.stringify(j.m || j.p || ''); if (cacheOdds[chave]) return cacheOdds[chave];
  const C = j.casa, F = j.fora, M = [], add = (nome, cols, ops, mg) => M.push({ nome, cols, ops: ops.map(([k, n, p]) => ({ k, n, o: odd(p, mg) })) });
  let p = Array.isArray(j.p) && j.p.length >= 2 ? j.p.map(Number) : j.esp === 'futebol' ? [42, 27, 31] : [50, 50];
  const t = p.reduce((a, b) => a + b, 0) || 1; p = p.map(x => x / t);
  if (j.esp === 'futebol') {
    const [a, b] = j.m?.g || lambdas(p), m = matriz(a, b), s = f => soma(m, f), h = s((i, k) => i > k), x = s((i, k) => i === k), f = s((i, k) => i < k), z = m[0][0];
    const tg = n => s((i, k) => i + k > n), ou = (pre, l, xs) => xs.flatMap(n => { const o = acima(l, n); return [[pre + 'o' + n, 'Mais de ' + v1(n), o], [pre + 'u' + n, 'Menos de ' + v1(n), 1 - o]]; });
    add('Resultado final', 3, [['r1', '1 · ' + C, h], ['rx', 'X · Empate', x], ['r2', '2 · ' + F, f]]);
    add('Dupla chance', 3, [['d1x', `1X · ${C} ou empate`, h + x], ['d12', '12 · Sem empate', h + f], ['dx2', `X2 · Empate ou ${F}`, x + f]]);
    add('Empate anula aposta', 2, [['n1', C, h / (h + f)], ['n2', F, f / (h + f)]]);
    add('Handicap (vantagem de gols)', 2, [['h1-', C + ' −1,5', s((i, k) => i - k > 1)], ['h2+', F + ' +1,5', s((i, k) => i - k < 2)], ['h1+', C + ' +1,5', s((i, k) => k - i < 2)], ['h2-', F + ' −1,5', s((i, k) => k - i > 1)]]);
    add('Total de gols', 4, [.5, 1.5, 2.5, 3.5, 4.5].flatMap(n => [['go' + n, 'Mais de ' + v1(n), tg(n)], ['gu' + n, 'Menos de ' + v1(n), 1 - tg(n)]]));
    const am = s((i, k) => i > 0 && k > 0); add('Ambas as equipes marcam', 2, [['as', 'Sim', am], ['an', 'Não', 1 - am]]);
    add('Gols do ' + C, 4, ou('c', a, [.5, 1.5])); add('Gols do ' + F, 4, ou('f', b, [.5, 1.5]));
    add('Time marca gol', 2, [['mcs', C + ' marca · Sim', 1 - Math.exp(-a)], ['mcn', C + ' marca · Não', Math.exp(-a)], ['mfs', F + ' marca · Sim', 1 - Math.exp(-b)], ['mfn', F + ' marca · Não', Math.exp(-b)]]);
    add('Primeiro a marcar', 3, [['pc', C, (1 - z) * a / (a + b)], ['pn', 'Nenhum gol', z], ['pf', F, (1 - z) * b / (a + b)]]);
    const [ec, ef] = j.m?.e || [5.3, 4.7], perto = (v, n) => { const c = Math.round(v) - .5; return [...Array(n).keys()].map(i => c + i - Math.floor((n - 1) / 2)).filter(x => x > 0); };
    add('Total de escanteios', 4, ou('e', ec + ef, perto(ec + ef, 4))); add('Escanteios do ' + C, 4, ou('ec', ec, perto(ec, 3))); add('Escanteios do ' + F, 4, ou('ef', ef, perto(ef, 3)));
    add('Total de cartões', 4, ou('k', j.m?.k || 4.3, perto(j.m?.k || 4.3, 3)));
    add('Placar exato', 5, ['0-0', '1-0', '0-1', '1-1', '2-0', '0-2', '2-1', '1-2', '2-2', '3-0', '0-3', '3-1', '1-3', '3-2', '2-3'].map(q => { const [i, k] = q.split('-'); return ['x' + q, q.replace('-', ' × '), m[i][k]]; }), .82);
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
const abertoAposta = j => j && j.status === 'agendado' && !j.adiado && (j.esp !== 'futebol' || j.m || j.p) && new Date(j.ini) > Date.now();
const DURA = { futebol: 3, tenis: 6, mesa: 1.5 }; // horas depois do início em que um jogo sem placar já é dado como terminado
const estado = j => { const h = (Date.now() - new Date(j.ini)) / 36e5; if (j.status === 'encerrado' || j.status === 'cancelado') return 'encerrados'; if (j.status === 'ao_vivo') return h < 12 ? 'vivo' : 'encerrados'; if (j.semHora) return h < 24 ? 'agendados' : 'encerrados'; return h < 0 ? 'agendados' : h < (DURA[j.esp] || 3) ? 'vivo' : 'encerrados'; };

// Criar aposta: vários palpites no mesmo jogo. A odd sai da chance de tudo acontecer junto, não da multiplicação
const tipoK = k => k[0] === 'n' || k[0] === 'p' || k[0] === 'l' ? null : k[0] === 'e' ? 'e' : k[0] === 'k' ? 'k' : 'g';
const cacheComb = {};
function chanceJunta(m, ks) {
  const ch = JSON.stringify([m, ks]); if (ch in cacheComb) return cacheComb[ch]; const G = { g: [], e: [], k: [] }; for (const k of ks) { const t = tipoK(k); if (!t) return cacheComb[ch] = 0; G[t].push(k); }
  const J = (gc, gf, stats = {}) => ({ esp: 'futebol', status: 'encerrado', gc, gf, stats }), ok = (j, l) => l.every(k => resolver(j, k) === 'g'); let p = 1;
  if (G.g.length) p *= soma(matriz(...m.g), (a, b) => ok(J(a, b), G.g));
  if (G.e.length) { const [x, y] = m.e || [5.3, 4.7]; let s = 0; for (let a = 0; a < 22; a++) for (let b = 0; b < 22; b++) if (ok(J(0, 0, { escanteios: [a, b] }), G.e)) s += poi(x, a) * poi(y, b); p *= s; }
  if (G.k.length) { let s = 0; for (let c = 0; c < 20; c++) if (ok(J(0, 0, { cartoes: c }), G.k)) s += poi(m.k || 4.3, c); p *= s; }
  return cacheComb[ch] = p;
}
const MARG = [1, .94, .92, .9, .88];
const oddJunta = (m, ks, min = 1) => { const p = chanceJunta(m, ks); return p < .0008 ? 0 : Math.round(Math.max(min, 1.01, Math.min(1000, MARG[Math.min(ks.length, 4)] / p)) * 100) / 100; };
const baseM = j => j.m ? { g: j.m.g, e: j.m.e, k: j.m.k } : { g: lambdas(j.p) };
const doJogo = jid => S.bilhete.filter(s => s.j === jid).map(s => s.k);
function togSel(jid, k) {
  const j = S.jogos[jid]; if (!abertoAposta(j)) return avisar('Esse jogo está fechado para apostas.', 'ruim');
  const i = S.bilhete.findIndex(s => s.j === jid && s.k === k); if (i >= 0) { S.bilhete.splice(i, 1); return render(); }
  const nome = acha(j, k)?.m.nome, jun = j.esp === 'futebol' && tipoK(k);
  S.bilhete = S.bilhete.filter(s => s.j !== jid || (jun && tipoK(s.k) && acha(j, s.k)?.m.nome !== nome));
  if (S.bilhete.length >= 20) return avisar('O bilhete aceita no máximo 20 seleções.', 'ruim');
  const ks = [...doJogo(jid), k]; if (ks.length > 1 && !oddJunta(baseM(j), ks)) return avisar('Esses palpites não podem acontecer juntos nesse jogo.', 'ruim');
  S.bilhete.push({ j: jid, k }); render();
}
const linhasBilhete = () => S.bilhete.map(s => { const j = S.jogos[s.j], a = j && acha(j, s.k); return a && { ...s, jogo: j, m: a.m, o: a.o, ok: abertoAposta(j) }; }).filter(Boolean);
// Junta as linhas por jogo: cada grupo tem uma odd só
const grupos = L => { const g = new Map(); for (const l of L) g.has(l.j) ? g.get(l.j).push(l) : g.set(l.j, [l]); return [...g.values()].map(ls => ({ ls, j: ls[0].j, jogo: ls[0].jogo, odd: ls.length === 1 ? ls[0].o.o : oddJunta(baseM(ls[0].jogo), ls.map(l => l.k), Math.max(...ls.map(l => l.o.o))) })); };
const oddTotal = L => Math.round(grupos(L).reduce((p, g) => p * g.odd, 1) * 100) / 100;
async function apostar() {
  const L = linhasBilhete(), v = lerValor(S.valor); if (!L.length) return;
  if (L.some(l => !l.ok)) throw new Error('Um dos jogos já fechou para apostas. Tire ele do bilhete.');
  if (v < 100) throw new Error('A aposta mínima é R$ 1,00 fake.');
  const o = oddTotal(L), G = grupos(L), comb = {}; if (G.some(g => !g.odd)) throw new Error('Há palpites do mesmo jogo que não podem acontecer juntos.');
  for (const g of G) if (g.ls.length > 1) comb[g.j] = { o: g.odd, m: baseM(g.jogo) };
  await debitar(S.eu, v, c => ({ apostado: c.apostado + v }));
  await db.collection('apostas').add({ st: 'pendente', conta: S.eu, valor: v, odd: o, ret: Math.round(v * o), em: Date.now(), ...(Object.keys(comb).length ? { comb } : {}), sels: G.flatMap(g => g.ls).map((l, i, A) => ({ j: l.j, k: l.k, n: l.o.n, m: l.m.nome, o: comb[l.j] ? A[i - 1]?.j === l.j ? 1 : comb[l.j].o : l.o.o, ...(comb[l.j] ? { oi: l.o.o } : {}), jogo: `${l.jogo.casa} × ${l.jogo.fora}`, esp: l.jogo.esp, liga: l.jogo.liga })) });
  S.bilhete = []; S.veio = ''; avisar(`Aposta de ${real(v)} fake feita! Retorno potencial: ${real(Math.round(v * o))}.`);
}
let liquidando = false, denovo = false;
async function liquidar() {
  if (!S.pronto || S.leitura || !S.eu) return; if (liquidando) { denovo = true; return; } liquidando = true;
  try {
    for (const b of Object.values(S.apostas)) {
      if (b.st !== 'pendente') continue; const rs = b.sels.map(s => resolver(S.jogos[s.j], s.k));
      const perdeu = rs.includes('p'); if (!perdeu && rs.includes(null)) continue;
      let o = b.sels.reduce((p, s, i) => rs[i] === 'g' && !b.comb?.[s.j] ? p * s.o : p, 1);
      for (const id in b.comb || {}) { const S1 = b.sels.map((s, i) => [s, rs[i]]).filter(([s]) => s.j === id), bons = S1.filter(x => x[1] === 'g').map(x => x[0]); if (bons.length === S1.length) o *= b.comb[id].o; else if (bons.length === 1) o *= bons[0].oi; else if (bons.length) o *= oddJunta(b.comb[id].m, bons.map(s => s.k), Math.max(...bons.map(s => s.oi))) || 1; }
      const pago = perdeu ? 0 : Math.round(b.valor * o), st = perdeu ? 'perdido' : rs.every(r => r === 'v') ? 'anulado' : 'ganho';
      let fiz = false; await mexer('apostas/' + b.id, x => { fiz = false; if (x.st !== 'pendente') return null; fiz = true; return { st, pago, fim: Date.now(), sels: x.sels.map((s, i) => ({ ...s, r: rs[i] || '' })) }; });
      b.st = st; if (fiz) await creditar(b.conta, pago, c => ({ retornado: c.retornado + pago, ganhos: c.ganhos + (st === 'ganho' ? 1 : 0), perdidos: c.perdidos + (st === 'perdido' ? 1 : 0) }));
    }
  } catch (e) { console.warn(e); }
  liquidando = false; if (denovo) { denovo = false; liquidar(); }
}

// Link do bilhete: as seleções vão no próprio endereço; quem abre vê com as odds do momento
const urlBilhete = (sels, valor) => location.origin + location.pathname + '#bilhete=' + sels.map(s => encodeURIComponent(s.j) + '~' + encodeURIComponent(s.k)).join(',') + '&v=' + encodeURIComponent(valor || '') + (eu()?.adm ? '' : '&de=' + encodeURIComponent(eu()?.nome || ''));
async function compartilhar(sels, valor) {
  if (!sels.length) return; const url = urlBilhete(sels, valor), n = sels.length, text = `🎟️ ${eu()?.adm ? 'Bilhete' : 'Bilhete de ' + eu().nome} no FakeBet (${n} ${n === 1 ? 'seleção' : 'seleções'}). Abra e aposte igual:`;
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Bilhete FakeBet', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + ' ' + url); avisar('Link do bilhete copiado! É só colar na conversa.'); } catch { S.link = url; render(); }
}
function lerLink() {
  if (!location.hash.startsWith('#bilhete=')) return; const q = new URLSearchParams(location.hash.slice(1).replace(/\+/g, '%2B'));
  const s = (location.hash.slice(9).split('&')[0] || '').split(',').slice(0, 20).map(x => x.split('~').map(y => { try { return decodeURIComponent(y); } catch { return ''; } })).filter(x => x[0] && x[1]).map(([j, k]) => ({ j, k }));
  S.pend = s.length ? { s, v: (q.get('v') || '').slice(0, 24), de: (q.get('de') || '').slice(0, 20) } : null; history.replaceState(null, '', location.pathname + location.search);
}
function abrirLink() {
  const p = S.pend; if (!p || !S.eu || !Object.keys(S.jogos).length) return; S.pend = null; const vistos = {};
  const ok = p.s.filter(s => { const j = S.jogos[s.j]; if (!j || !abertoAposta(j) || !acha(j, s.k)) return false; const v = vistos[s.j] ||= []; if (v.includes(s.k) || v.length && (j.esp !== 'futebol' || !oddJunta(baseM(j), [...v, s.k]))) return false; v.push(s.k); return true; }), fora = p.s.length - ok.length;
  S.bilhete = ok; if (lerValor(p.v)) S.valor = p.v; S.aba = 'bilhete'; S.veio = `${p.de ? 'Bilhete de ' + esc(p.de) : 'Bilhete recebido'}, com as odds de agora.${fora ? ` ${fora === 1 ? '1 seleção saiu porque o jogo já fechou' : fora + ' seleções saíram porque os jogos já fecharam'}.` : ''}`;
  if (!ok.length) { S.veio = ''; avisar('Os jogos desse bilhete já fecharam para apostas.', 'ruim'); } render();
}
addEventListener('hashchange', () => { lerLink(); abrirLink(); render(); }); lerLink();

// Telas
const sigla = n => { const p = n.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(x => x.length > 2 || /^[A-Z]{2}$/.test(x)); return ((p[0] || n)[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
function cardJogo(j) {
  const M = mercados(j), ab = abertoAposta(j), ks = doJogo(j.id), open = S.abertos[j.id], es = estado(j);
  const op = o => `<button class="odd ${ks.includes(o.k) ? 'on' : ''}" ${ab ? '' : 'disabled'} data-a="sel" data-v="${esc(j.id)}" data-k="${esc(o.k)}"><b>${esc(o.n)}</b><i>${num2(o.o)}</i></button>`;
  const grade = m => `<div class="odds c${m.cols}">${m.ops.map(op).join('')}</div>`, pl = es !== 'agendados' && Number.isFinite(j.gc);
  const sets = j.stats?.sets && Array.isArray(j.stats.sets) ? `<div class="mono sets">${j.stats.sets.map(s => esc((s.a ?? s[0]) + '-' + (s.b ?? s[1]))).join('  ')}</div>` : '';
  const qd = j.semHora ? dataHora(j.ini, { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + ' · horário a definir' : dataHora(j.ini, { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + ' · ' + dataHora(j.ini, { hour: '2-digit', minute: '2-digit' });
  return `<article class="jogo"><div class="mono quando">${qd}${es === 'vivo' ? `<span class="tag vivo">● AO VIVO ${esc(j.min || '')}</span>` : j.adiado ? '<span class="tag">ADIADO</span>' : ''}</div>
  ${[[j.casa, j.gc], [j.fora, j.gf]].map(([n, g]) => `<div class="time"><span class="esc">${esc(sigla(n))}</span><b>${esc(n)}</b>${pl ? `<i class="gol">${esc(g)}</i>` : ''}</div>`).join('')}${sets}
  ${!M.length ? es === 'agendados' ? '<p class="semod">🔒 Odds deste jogo em cálculo. Elas aparecem aqui sozinhas.</p>' : '' : `${grade(M[0])}<button class="link" data-a="abrir" data-v="${esc(j.id)}">${open ? 'Fechar mercados' + IC.cima : 'Todos os mercados' + IC.baixo}</button>
  ${ks.length ? `<div class="cria"><span><b>${ks.length === 1 ? '1 palpite neste jogo' : `Criar aposta · ${ks.length} palpites`}</b><small>${ks.length === 1 && j.esp === 'futebol' ? 'Toque em outros mercados para juntar.' : ks.map(k => esc(acha(j, k)?.o.n || '')).join(' + ')}</small></span><i class="mono">${num2(ks.length === 1 ? acha(j, ks[0])?.o.o || 1 : oddJunta(baseM(j), ks, Math.max(...ks.map(k => acha(j, k)?.o.o || 1))))}</i></div>` : ''}
  ${open ? `<div class="mercs">${M.slice(1).map(m => `<h4>${esc(m.nome)}</h4>${grade(m)}`).join('')}<p class="mini">${j.m ? `Gols esperados no cálculo: ${esc(j.casa)} ${num2(j.m.g[0])} × ${num2(j.m.g[1])} ${esc(j.fora)}.` : ''} Vale o placar do tempo normal. Se a estatística de um mercado não vier no resultado, a seleção é anulada (odd 1,00).</p></div>` : ''}`}</article>`;
}
function telaEsporte(e) {
  const E = ESP[e], todos = Object.values(S.jogos).filter(j => j.esp === e && !j.dup && estado(j) !== 'encerrados'), q = slug(S.busca), ligas = [...new Set([...todos].sort((a, b) => (a.ord ?? 50) - (b.ord ?? 50)).map(j => j.liga))];
  let L = todos.filter(j => (S.filtro === 'breve' ? !abertoAposta(j) && estado(j) === 'agendados' : S.filtro === 'todos' ? estado(j) === 'vivo' || abertoAposta(j) : estado(j) === S.filtro && (S.filtro !== 'agendados' || abertoAposta(j))) && (!S.liga || j.liga === S.liga) && (!q || slug(j.casa + ' ' + j.fora + ' ' + j.liga).includes(q)));
  L.sort((a, b) => new Date(a.ini) - new Date(b.ini)); const total = L.length; L = L.slice(0, S.max || 40);
  const g = {}; L.forEach(j => (g[j.liga] ||= []).push(j));
  const prim = l => Math.min(...g[l].map(j => +new Date(j.ini))), ord = Object.keys(g).sort((a, b) => prim(a) - prim(b));
  return `<div class="duas"><section><div class="cab"><h2>${E.e} ${E.t}</h2><span class="mono fraco">Última atualização: ${S.meta ? quando(S.meta.em) + ' (Brasília)' : '—'}</span></div>
  <label class="campo busca">${IC.busca}<input id="busca" data-i="busca" value="${esc(S.busca)}" placeholder="${E.b}" aria-label="${E.b}" autocomplete="off"></label>
  <div class="chips">${[['todos', 'Todos'], ['vivo', 'Ao vivo'], ['agendados', 'Agendados'], ...(todos.some(j => !abertoAposta(j) && estado(j) === 'agendados') ? [['breve', 'Em breve']] : [])].map(([k, n]) => `<button class="chip ${S.filtro === k ? 'br' : ''}" data-a="filtro" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="chips lgs" data-keep="lgs"><button class="chip ${S.liga ? '' : 'vd'}" data-a="liga" data-v="">Todas</button>${ligas.map(l => `<button class="chip ${S.liga === l ? 'vd' : ''}" data-a="liga" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</div>
  ${ord.map(l => `<div class="liga"><b>${esc(l)}</b><span class="mono">${g[l].length}</span></div>${g[l].map(cardJogo).join('')}`).join('') || `<div class="vazio"><span class="gde">${E.e}</span><b>${todos.length ? 'Nenhum jogo com esse filtro.' : `Nenhum jogo de ${E.v} catalogado ainda.`}</b><p>${todos.length ? 'Troque o filtro ou apague a busca.' : 'Os jogos principais entram aqui na atualização semanal. ⏰'}</p></div>`}
  ${total > L.length ? `<button class="chip vdt maisj" data-a="maisj">Mostrar mais jogos (${total - L.length})</button>` : ''}
  <div class="rodape"><p>Torneios e campeonatos principais de ${E.v}, agrupados por torneio e dia. Placares de futebol e tênis chegam na hora. Jogo que termina sai da lista sozinho, e o resultado aparece em Meus bilhetes para quem apostou. Jogos novos e odds, uma vez por semana.</p><p>${e === 'futebol' ? 'Odds do cálculo do FakeBet: ataque e defesa de cada time no último ano, mando de campo, nível da liga, escanteios e cartões.' : e === 'tenis' ? 'Odds do cálculo do FakeBet: pontuação de cada jogador pelos resultados do último ano.' : 'Odds estimadas.'} Jogo encerrado sem a estatística de um mercado anula aquela seleção (odd 1,00).</p></div></section>
  <aside>${painelBilhete()}</aside></div>`;
}
function painelBilhete() {
  const L = linhasBilhete(), v = lerValor(S.valor), o = oddTotal(L), sal = eu().saldo;
  if (!L.length) return `<div class="painel bil"><h3>${IC.bilhete} Bilhete</h3><p class="trac">Toque numa odd para adicionar ao bilhete.</p></div>`;
  return `<div class="painel bil"><h3>${IC.bilhete} Bilhete <span class="n">${L.length}</span><button class="limpar" data-a="limparBil">${IC.lixo} Limpar</button></h3>${S.veio ? `<p class="veio">🎟️ ${S.veio}</p>` : ''}
  ${grupos(L).map(g => { const um = g.ls.length === 1; const lin = l => `<div class="sel ${l.ok ? '' : 'fech'}"><div><b>${esc(l.o.n)}</b>${um ? `<em>${ESP[l.jogo.esp].e} ${ESP[l.jogo.esp].n} · ${esc(l.jogo.liga)}</em>` : ''}<small>${esc(l.m.nome)}${um ? ` · ${esc(l.jogo.casa)} × ${esc(l.jogo.fora)}` : ''}${l.ok ? '' : l.jogo.status === 'agendado' && new Date(l.jogo.ini) > Date.now() ? ' · sem odds no momento' : ' · já começou'}</small></div><i>${um ? num2(l.o.o) : ''}</i><button aria-label="Tirar do bilhete" data-a="sel" data-v="${esc(l.j)}" data-k="${esc(l.k)}">${IC.x}</button></div>`; return um ? lin(g.ls[0]) : `<div class="gcria"><header><span><b>Criar aposta</b><small>${esc(g.jogo.casa)} × ${esc(g.jogo.fora)} · ${esc(g.jogo.liga)}</small></span><i class="mono">${num2(g.odd)}</i></header>${g.ls.map(lin).join('')}</div>`; }).join('')}
  <label class="rot" for="valor">Valor da aposta fake (R$)</label><input id="valor" class="cx" data-i="valor" inputmode="decimal" value="${esc(S.valor)}">
  <div class="chips">${[5, 10, 25, 50].map(n => `<button class="chip mono" data-a="valor" data-v="${n}">R$ ${n}</button>`).join('')}<button class="chip" data-a="valor" data-v="${(sal / 100).toFixed(2).replace('.', ',')}">Tudo (${real(sal)})</button></div>
  <dl class="res"><div><dt>Odd total</dt><dd class="vd">${num2(o)}</dd></div><div><dt>Retorno potencial</dt><dd>${real(Math.round(v * o))}</dd></div><div><dt>Lucro potencial</dt><dd class="vd">${real(Math.round(v * o) - v)}</dd></div></dl>
  <button class="btn" data-a="apostar" ${S.ocupado || !v || v > sal ? 'disabled' : ''}>${v > sal ? 'Saldo fake insuficiente' : `Apostar ${real(v)} fake`}</button><button class="compb" data-a="compb">${IC.comp} Mandar link do bilhete</button><p class="mini c">Dinheiro de mentira. Nada aqui vale de verdade.</p></div>`;
}
const placarDe = id => { const j = S.jogos[id]; if (!j) return ''; if (j.status === 'cancelado') return ' · jogo cancelado'; return Number.isFinite(j.gc) && Number.isFinite(j.gf) && (j.status === 'encerrado' || j.status === 'ao_vivo') ? ` · <b class="plf">${j.status === 'encerrado' ? 'Final' : 'Ao vivo'} ${j.gc} × ${j.gf}</b>` : ''; };
function telaMeus() {
  const c = eu(), B = Object.values(S.apostas).filter(b => b.conta === S.eu).sort((a, b) => b.em - a.em), pos = ranking().findIndex(x => x.id === c.id) + 1, lp = c.retornado - c.apostado + B.filter(b => b.st === 'pendente').reduce((s, b) => s + b.valor, 0);
  const R = { g: '✅', p: '❌', v: '➖' }, N = { pendente: 'Pendente', ganho: 'Ganho', perdido: 'Perdido', anulado: 'Anulado' };
  return `<div class="tit">${av(c, 'm')}<div><h2>Meus bilhetes</h2><p>Bilhetes de ${esc(c.nome)} · ${pos}º de ${ranking().length} no ranking</p></div></div>
  <div class="kpis ${[c.saldo, c.apostado, c.retornado, lp].some(v => real(v).length > 15) ? 'largo' : ''}">${[['Saldo atual', real(c.saldo), 'vd'], ['Total apostado', real(c.apostado)], ['Total retornado', real(c.retornado)], ['Lucro/prejuízo', real(lp), lp < 0 ? 'vm' : ''], ['Bilhetes ganhos', c.ganhos, 'vd'], ['Bilhetes perdidos', c.perdidos, 'vm']].map(([a, b, k]) => `<div><small>${a}</small>${cabe(String(b), 17, k || '')}</div>`).join('')}</div>
  <p class="mono fraco">Recargas da banca: ${c.recargas} × R$ 100,00 fake</p>
  ${B.map(b => `<article class="bilh ${b.st}"><header><span class="mono fraco">${quando(b.em)}</span><span class="tag ${b.st}">${N[b.st]}</span></header>${b.sels.map(s => `<div class="lin"><span>${R[s.r] || '⏳'} <b>${esc(s.n)}</b><small>${esc(s.m)} · ${esc(s.jogo)}${placarDe(s.j)} · ${esc(s.liga)}</small></span><i class="mono">${b.comb?.[s.j] ? '' : num2(s.o)}</i></div>`).join('')}${Object.entries(b.comb || {}).map(([id, c]) => `<div class="lin"><span><b>Criar aposta</b><small>${esc(b.sels.find(s => s.j === id)?.jogo || '')} · ${b.sels.filter(s => s.j === id).length} palpites juntos</small></span><i class="mono">${num2(c.o)}</i></div>`).join('')}<footer class="mono"><span>Aposta ${real(b.valor)}</span><span>Odd ${num2(b.odd)}</span><b class="vd">${b.st === 'pendente' ? 'Retorno ' + real(b.ret) : 'Pago ' + real(b.pago || 0)}</b>${b.st === 'pendente' ? `<button class="compb peq2" data-a="compa" data-v="${esc(b.id)}">${IC.comp} Mandar link</button>` : ''}</footer></article>`).join('') || '<p class="nada">Nenhum bilhete ainda. Escolha uma odd nos jogos para começar.</p>'}`;
}

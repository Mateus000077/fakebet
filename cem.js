// 100 pra Cada: saguão, leilão, mercado, escalação e campeonato ao vivo
const CP = { aba: 'saguao', cfg: { camp: 'B', tam: 11, fmt: 'ambos', pen: 5, n: 4, pool: 13, bots: true, ovr: true, moe: true, trocas: true, volta: true, priv: false }, valor: '100', cod: '', busca: '', clube: '', pos: '', liga: '', catCamp: 'T', ordem: 'nota', mostra: 60, sel: null, sala: null, det: null, lance: '', chat: '', verCod: true, jogo: null, som: true, tr: { com: '', dou: '', quero: '', moe: '' }, mira: '' };
const FORM = {
  '4-3-3': [['GOL', 50, 90], ['LD', 85, 73], ['ZAG', 65, 75], ['ZAG', 35, 75], ['LE', 15, 73], ['VOL', 50, 57], ['MC', 50, 47], ['MEI', 50, 35], ['PD', 85, 15], ['ATA', 50, 12], ['PE', 15, 15]],
  '4-4-2': [['GOL', 50, 90], ['LD', 85, 73], ['ZAG', 65, 75], ['ZAG', 35, 75], ['LE', 15, 73], ['MD', 85, 45], ['VOL', 62, 53], ['MC', 38, 50], ['ME', 15, 45], ['ATA', 62, 16], ['SA', 38, 20]],
  '4-2-3-1': [['GOL', 50, 90], ['LD', 85, 73], ['ZAG', 65, 75], ['ZAG', 35, 75], ['LE', 15, 73], ['VOL', 63, 56], ['MC', 37, 56], ['PD', 84, 32], ['MEI', 50, 34], ['PE', 16, 32], ['ATA', 50, 12]],
  '3-5-2': [['GOL', 50, 90], ['ZAG', 75, 74], ['ZAG', 50, 76], ['ZAG', 25, 74], ['LD', 88, 48], ['VOL', 65, 55], ['MC', 35, 55], ['MEI', 50, 36], ['LE', 12, 48], ['ATA', 63, 15], ['SA', 37, 18]],
  '5-3-2': [['GOL', 50, 90], ['LD', 90, 66], ['ZAG', 70, 75], ['ZAG', 50, 77], ['ZAG', 30, 75], ['LE', 10, 66], ['VOL', 50, 53], ['MC', 72, 44], ['MEI', 28, 42], ['ATA', 63, 15], ['SA', 37, 18]],
  '4-5-1': [['GOL', 50, 90], ['LD', 85, 73], ['ZAG', 65, 75], ['ZAG', 35, 75], ['LE', 15, 73], ['VOL', 50, 58], ['MC', 70, 46], ['MEI', 30, 44], ['MD', 87, 33], ['ME', 13, 33], ['ATA', 50, 13]],
  '1-1-2': [['GOL', 50, 88], ['DEF', 50, 66], ['MEIO', 50, 42], ['ATQ', 72, 18], ['ATQ', 28, 18]],
  '1-2-1': [['GOL', 50, 88], ['DEF', 50, 66], ['MEIO', 75, 42], ['MEIO', 25, 42], ['ATQ', 50, 16]],
  '1-3': [['GOL', 50, 88], ['DEF', 50, 62], ['ATQ', 80, 24], ['ATQ', 50, 16], ['ATQ', 20, 24]],
  '2-0-2': [['GOL', 50, 88], ['DEF', 72, 64], ['DEF', 28, 64], ['ATQ', 72, 22], ['ATQ', 28, 22]],
  '2-1-1': [['GOL', 50, 88], ['DEF', 72, 66], ['DEF', 28, 66], ['MEIO', 50, 42], ['ATQ', 50, 16]],
  '3-1': [['GOL', 50, 88], ['DEF', 80, 62], ['DEF', 50, 68], ['DEF', 20, 62], ['ATQ', 50, 20]]
};
const FORMS = { 11: ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2', '4-5-1'], 5: ['2-1-1', '1-2-1', '1-1-2', '2-0-2', '1-3', '3-1'] };
const FNOME = { '1-3': 'Tudo ou nada', '3-1': 'Retranca' };
const VAGA = { ...POS_NOME, DEF: 'Defensor', MEIO: 'Meio-campista', ATQ: 'Atacante' };
const SETOR = { LD: 'DEF', LE: 'DEF', ZAG: 'DEF', VOL: 'MEIO', MC: 'MEIO', MEI: 'MEIO', MD: 'MEIO', ME: 'MEIO', PD: 'ATQ', PE: 'ATQ', ATA: 'ATQ', SA: 'ATQ' };
const POSTURAS = ['Atacar', 'Equilibrado', 'Defender', 'Pressão total'];
const ESTILOS = ['Equilibrado', 'Toque de bola', 'Contra-ataque', 'Bola longa', 'Pelas pontas', 'Chute de fora'];
const FMTS = { pontos: 'Pontos corridos', mata: 'Mata-mata', ambos: 'Pontos corridos + mata-mata' };
const FASES = { liga: 'Pontos corridos', 16: 'Oitavas de final', 8: 'Quartas de final', 4: 'Semifinal', 2: 'Final' };
const PERTO = { LD: 'MD LE ZAG', LE: 'ME LD ZAG', ZAG: 'VOL', VOL: 'MC ZAG', MC: 'VOL MEI', MEI: 'MC SA ME MD', MD: 'PD MEI LD', ME: 'PE MEI LE', PD: 'MD PE SA', PE: 'ME PD SA', ATA: 'SA', SA: 'ATA MEI PE PD', GOL: '' };
const ESCUDOS = [['⚡', '#facc15'], ['🦁', '#f97316'], ['🐺', '#64748b'], ['🦅', '#2563eb'], ['🐊', '#16a34a'], ['🦈', '#0891b2'], ['🐉', '#dc2626'], ['🦂', '#7c2d12'], ['🐂', '#991b1b'], ['🦉', '#7c3aed'], ['🐝', '#ca8a04'], ['🔱', '#0d9488'], ['🌵', '#4d7c0f'], ['🚀', '#4338ca'], ['💀', '#334155'], ['👑', '#be185d']];
const REACOES = ['Boa sorte!', 'Esse é meu', 'Que lance!', 'Tá caro!', 'Golaço', 'GG', 'Vamos!'];

const fator = (j, v) => v in SETOR || v === 'GOL' ? (j.pos.includes(v) ? 1 : v === 'GOL' || j.pos[0] === 'GOL' ? .5 : j.pos.some(p => (PERTO[v] || '').split(' ').includes(p)) ? .9 : .5) : j.pos.some(p => SETOR[p] === v) ? 1 : .5;
const encaixe = (j, v) => Math.round(j.nota * fator(j, v));
const vazio = x => x === null || x === undefined;
function escalar(elenco, form) { const F = FORM[form], r = Array(F.length).fill(null), us = new Set(), P = []; elenco.forEach(id => F.forEach((f, s) => P.push([fator(J[id], f[0]) * 1000 + J[id].nota, id, s]))); P.sort((a, b) => b[0] - a[0]); for (const [, id, s] of P) if (r[s] === null && !us.has(id)) { r[s] = id; us.add(id); } return r; }
const notaTime = t => { const F = FORM[t.form], L = t.esc.map((id, i) => vazio(id) ? 0 : encaixe(J[id], F[i][0])).filter(Boolean); return L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 10) / 10 : 0; };
function setores(t) {
  const F = FORM[t.form], A = [], D = []; t.esc.forEach((id, i) => { const v = vazio(id) ? 45 : encaixe(J[id], F[i][0]); (F[i][2] < 50 ? A : D).push(v); }); const m = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 55;
  let a = m(A), d = m(D); const nA = A.length - F.length * .5, k = F.length === 5 ? 1.6 : .6; a += nA * k; d -= nA * k;
  if (t.post === 'Atacar') { a += 3; d -= 3; } if (t.post === 'Defender') { a -= 3.5; d += 3.5; } if (t.post === 'Pressão total') { a += 6; d -= 7; }
  return [Math.round(a * 10) / 10, Math.round(d * 10) / 10];
}
// Vantagem de estilo: cada um ganha de alguns e perde de outros
const VENCE = { 'Toque de bola': ['Bola longa', 'Chute de fora'], 'Contra-ataque': ['Toque de bola', 'Pelas pontas'], 'Bola longa': ['Contra-ataque'], 'Pelas pontas': ['Bola longa', 'Chute de fora'], 'Chute de fora': ['Contra-ataque'] };
const est = (a, b) => (VENCE[a.est] || []).includes(b.est) ? 2.5 : 0;

const salaMinha = () => S.salas[CP.sala]?.js.some(j => j.id === S.eu) ? S.salas[CP.sala] : Object.values(S.salas).filter(s => s.st !== 'cancelada' && !(s.vistos || []).includes(S.eu) && s.js.some(j => j.id === S.eu)).sort((a, b) => b.em - a.em)[0];
const fase = s => !s || s.st === 'aberta' ? 'saguao' : s.st === 'leilao' ? 'leilao' : s.st === 'mercado' ? 'mercado' : 'camp';
const mexSala = (id, fn) => mexer('salas/' + id, fn);
const meuT = s => s?.js.find(j => j.id === S.eu);
const tecnico = (id, nome, tam, esc, bot) => ({ id, nome, bot: !!bot, pronto: !!bot, moedas: 100, elenco: [], form: FORMS[tam][0], est: 'Equilibrado', post: 'Equilibrado', esc: Array(tam).fill(null), escudo: esc });
const livreEsc = js => { const L = ESCUDOS.map((_, i) => i).filter(i => !js.some(j => j.escudo === i)); return L[rnd(L.length)] ?? 0; };
const BOTS = ['Bot Titinho', 'Bot Professor', 'Bot Retranca', 'Bot Joga 10', 'Bot Prancheta', 'Bot Gegenpress', 'Bot Tiki-Taka', 'Bot Boleiro', 'Bot Cartola', 'Bot Mister', 'Bot Raçudo', 'Bot Estrategista', 'Bot Catenaccio', 'Bot Resenha', 'Bot Vestiário'];
const PMIN = t => t === 5 ? 5 : 11, PMAX = t => t === 5 ? 14 : 16, PBOM = t => t === 5 ? 7 : 13;
const lotes = c => c.n * c.pool;
const minutos = c => { const l = Math.ceil(lotes(c) * 9 / 60), r = c.fmt === 'mata' ? Math.ceil(Math.log2(c.n)) : (c.n - 1 + c.n % 2) * (c.volta && c.n <= 4 ? 2 : 1) + (c.fmt === 'ambos' ? 2 : 0); return [l, Math.ceil(r * 57 / 60)]; };

async function criarSala(base) {
  const v = base ? base.entrada : CP.valor.trim() === '0' || !CP.valor.trim() ? 0 : lerValor(CP.valor), s = salaMinha(), cfg = { ...(base ? base.cfg : CP.cfg) }; if (s && !base && s.st !== 'fim') throw new Error('Você já está em uma sala. Saia dela antes de criar outra.');
  if (v) await debitar(S.eu, v); const cod = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join('');
  const t = tecnico(S.eu, nomePub(eu()), cfg.tam, rnd(16)); t.pronto = true;
  await db.doc('salas/' + cod).set({ cv: CATV, st: 'aberta', cod, cfg, n: cfg.n, trava: false, entrada: v, lider: S.eu, pote: v, em: Date.now(), chat: [], vistos: [], rev: '', js: [t] }); CP.sala = cod; CP.aba = 'saguao'; return cod;
}
async function entrarSala(id) {
  id = String(id).trim().toUpperCase(); const s = S.salas[id], m = salaMinha(); if (!s || s.st !== 'aberta') throw new Error('Não achei uma sala aberta com esse código.'); if (m && m.st !== 'fim') throw new Error('Você já está em uma sala.'); if (s.trava) throw new Error('O líder trancou essa sala.');
  if (s.entrada) await debitar(S.eu, s.entrada); let ok = false;
  try { await mexSala(id, x => { ok = false; if (x.st !== 'aberta' || x.trava || x.js.length >= x.n || x.js.some(j => j.id === S.eu)) return null; ok = true; return { js: [...x.js, tecnico(S.eu, nomePub(eu()), x.cfg.tam, livreEsc(x.js))], pote: x.pote + x.entrada }; }); } finally { if (!ok && s.entrada) await creditar(S.eu, s.entrada); }
  if (!ok) throw new Error('A sala encheu ou já começou. Sua entrada voltou.'); CP.sala = id; CP.aba = 'saguao'; CP.cod = '';
}
async function sairSala(id, todos, quem = S.eu) {
  let dev = []; await mexSala(id, x => { dev = []; if (x.st !== 'aberta') return null; if (quem !== S.eu && x.lider !== S.eu) return null; if (todos) { if (x.lider !== S.eu) return null; dev = x.js.map(j => j.id); return { st: 'cancelada', js: [], pote: 0 }; } if (!x.js.some(j => j.id === quem)) return null; dev = [quem]; const js = x.js.filter(j => j.id !== quem); return { js, pote: x.pote - x.entrada, lider: x.lider === quem ? js[0]?.id || '' : x.lider, ...(js.length ? {} : { st: 'cancelada' }) }; });
  const v = S.salas[id]?.entrada || 0; if (v) for (const c of dev) await creditar(c, v); if (dev.length && (todos || quem === S.eu)) { avisar(v ? `${real(v)} de entrada voltou para ${dev.length > 1 ? 'cada técnico' : 'o seu saldo'}.` : 'Você saiu da sala.'); CP.sala = null; }
}
// ---------- Leilão ----------
const vagasDe = t => t.esc.length - t.elenco.length;
const maxLance = t => vagasDe(t) > 0 ? t.moedas - (vagasDe(t) - 1) : 0;
function tetoBot(s, t, j) {
  if (vagasDe(t) <= 0) return 0; const F = FORM[t.form], livre = F.map((f, i) => vazio(t.esc[i]) ? fator(j, f[0]) : 0), enc = Math.max(...livre); if (enc < .9) return Math.random() < .12 ? 1 : 0;
  const N = s.fila.map(i => J[i].nota), q = N.filter(n => n < j.nota).length / N.length, media = t.moedas / vagasDe(t), sobra = (s.fila.length - (s.idx || 0)) / Math.max(1, s.js.reduce((a, x) => a + Math.max(0, vagasDe(x)), 0));
  return Math.max(1, Math.min(maxLance(t), Math.round(media * (.35 + 1.9 * q * q) * (sobra < 1.15 ? 1.5 : 1) * (.7 + Math.random() * .6))));
}
const abrirLote = (s, i) => ({ idx: i, lance: { v: 0, por: '' }, lances: [], passou: [], tetos: s.js.map(t => t.bot ? tetoBot({ ...s, idx: i }, t, J[s.fila[i]]) : 0), ate: Date.now() + 11000 });
function sortearFila(cfg) {
  const L = doCamp(cfg.camp), n = cfg.n, q = lotes(cfg), us = new Set(), fila = [], pega = (f, k) => L.filter(j => !us.has(j.id) && f(j)).map(j => [j.nota + Math.random() * 13, j]).sort((a, b) => b[0] - a[0]).slice(0, k).forEach(([, j]) => { us.add(j.id); fila.push(j.id); });
  if (cfg.tam === 5) [['GOL', 1], ['DEF', 1.5], ['MEIO', 1], ['ATQ', 1.5]].forEach(([s, k]) => pega(j => (SETOR[j.pos[0]] || 'GOL') === s, Math.round(k * n * .99)));
  else [['GOL', 1], ['LD', 1], ['ZAG', 2], ['LE', 1], ['VOL', 1], ['MC', 1], ['MEI', 1], ['PD', 1], ['PE', 1], ['ATA', 1]].forEach(([p, k]) => pega(j => j.pos[0] === p, k * n));
  pega(j => j.pos[0] !== 'GOL' || Math.random() < .15, q - fila.length); return embaralhar(fila).slice(0, q);
}
async function comecarLeilao(id) {
  await mexSala(id, s => {
    if (s.st !== 'aberta' || s.lider !== S.eu) return null; const js = [...s.js]; if (s.cfg.bots) embaralhar(BOTS).slice(0, s.n - js.length).forEach((n, i) => js.push(tecnico('bot.' + i, n, s.cfg.tam, livreEsc(js), 1))); if (js.length < 2) throw new Error('Precisa de pelo menos 2 técnicos. Ligue os bots ou espere alguém entrar.'); if (!s.js.every(j => j.pronto || j.id === S.eu)) throw new Error('Ainda tem técnico que não está pronto.');
    js.forEach(t => { if (t.bot) t.form = FORMS[s.cfg.tam][rnd(FORMS[s.cfg.tam].length)]; t.pronto = false; }); const cfg = { ...s.cfg, n: js.length }, x = { js, cfg, n: js.length, fila: sortearFila(cfg), st: 'leilao', vendas: [], trocas: [] }; return { ...x, ...abrirLote(x, 0) };
  }); CP.aba = 'leilao';
}
function vender(s) {
  const js = s.js, j = s.fila[s.idx], t = js.find(x => x.id === s.lance.por), vendas = [{ j, v: s.lance.v, por: t ? t.id : '' }, ...(s.vendas || [])];
  if (t) { t.moedas -= s.lance.v; t.elenco.push(j); t.esc = escalar(t.elenco, t.form); }
  if (s.idx + 1 >= s.fila.length || js.every(x => vagasDe(x) <= 0)) return { js: js.map(x => ({ ...x, pronto: x.bot })), vendas, st: 'mercado', ate: Date.now() + 300000 };
  return { js, vendas, ...abrirLote({ ...s, js }, s.idx + 1) };
}
const novoLance = (s, v, por) => ({ lance: { v, por }, lances: [{ v, por }, ...(s.lances || [])].slice(0, 6), ate: Math.max(s.ate, Date.now() + 4500) });
async function darLance(id, mais, fixo) { await mexSala(id, s => { const t = meuT(s); if (s.st !== 'leilao' || !t || s.lance.por === S.eu || s.passou.includes(S.eu)) return null; if (vagasDe(t) <= 0) throw new Error('Seu time já está fechado.'); const mx = maxLance(t), v = mais === 'tudo' ? mx : fixo ? mais : s.lance.v + mais; if (v > mx) throw new Error(`Seu lance máximo agora é ${mx}: guarde 1 moeda para cada vaga que falta.`); if (v <= s.lance.v) throw new Error('O lance precisa ser maior que o atual.'); return novoLance(s, v, S.eu); }); CP.lance = ''; }
async function passar(id) { await mexSala(id, s => s.st !== 'leilao' || s.passou.includes(S.eu) || s.lance.por === S.eu ? null : { passou: [...s.passou, S.eu] }); }

// ---------- Mercado ----------
const maxElenco = s => s.cfg.tam + (s.cfg.tam === 5 ? 3 : 7);
async function comprar(id, jid) { await mexSala(id, s => { const t = meuT(s), p = preco(J[jid].nota); if (s.st !== 'mercado' || s.js.some(x => x.elenco.includes(jid))) throw new Error('Esse jogador já tem dono.'); if (t.moedas < p) throw new Error('Faltam moedas para esse jogador.'); if (t.elenco.length >= maxElenco(s)) throw new Error('Seu elenco está cheio.'); t.moedas -= p; t.elenco.push(jid); t.esc = escalar(t.elenco, t.form); return { js: s.js }; }); }
function trocar(s, x) { const a = s.js.find(j => j.id === x.de), b = s.js.find(j => j.id === x.para); if (!a?.elenco.includes(x.dou) || !b?.elenco.includes(x.quero) || a.moedas < x.moe || b.moedas < -x.moe) return false; a.elenco = a.elenco.filter(i => i !== x.dou).concat(x.quero); b.elenco = b.elenco.filter(i => i !== x.quero).concat(x.dou); a.moedas -= x.moe; b.moedas += x.moe; [a, b].forEach(t => t.esc = escalar(t.elenco, t.form)); return true; }
async function proporTroca(id) {
  const T = CP.tr, x = { id: novoId(), de: S.eu, para: T.com, dou: +T.dou, quero: +T.quero, moe: parseInt(T.moe, 10) || 0, st: 'pendente' }; if (!T.com || T.dou === '' || T.quero === '') throw new Error('Escolha o técnico, quem você dá e quem você quer.'); let r = '';
  await mexSala(id, s => {
    if (s.st !== 'mercado' || !s.cfg.trocas) return null; const b = s.js.find(j => j.id === x.para), a = meuT(s); if (a.moedas < x.moe || x.moe < 0 && b.moedas < -x.moe) throw new Error('Não tem moeda para essa troca.');
    if (b.bot) { const n0 = notaTime(b) * b.esc.length, el = b.elenco.filter(i => i !== x.quero).concat(x.dou), n1 = notaTime({ ...b, esc: escalar(el, b.form) }) * b.esc.length; x.st = n1 + x.moe * .4 >= n0 + 1 && trocar(s, x) ? 'aceita' : 'recusada'; r = x.st; }
    return { js: s.js, trocas: [x, ...(s.trocas || [])].slice(0, 12) };
  }); avisar(r === 'aceita' ? 'Troca fechada!' : r === 'recusada' ? 'O bot recusou. Ofereça um jogador melhor ou mais moedas.' : 'Proposta enviada.'); if (r !== 'recusada') CP.tr = { com: '', dou: '', quero: '', moe: '' };
}
async function respTroca(id, tid, ok) { let fez = false; await mexSala(id, s => { const x = (s.trocas || []).find(t => t.id === tid); if (!x || x.st !== 'pendente' || (x.para !== S.eu && x.de !== S.eu)) return null; if (ok && x.para !== S.eu) return null; x.st = ok ? (trocar(s, x) ? 'aceita' : 'cancelada') : 'recusada'; fez = x.st === 'aceita'; return { js: s.js, trocas: s.trocas }; }); if (ok) avisar(fez ? 'Troca fechada!' : 'A troca não vale mais: alguém já mudou o time.', fez ? '' : 'ruim'); }
async function mudarTime(id, fn) { await mexSala(id, s => { const t = meuT(s); if (!t || s.st === 'fim') return null; fn(t); return { js: s.js }; }); }
async function pronto(id) { await mexSala(id, s => { const t = meuT(s); if (!t || (s.st !== 'mercado' && s.st !== 'aberta')) return null; t.pronto = !t.pronto; if (s.st === 'mercado' && s.js.every(j => j.pronto)) return comecarCamp(s); return { js: s.js }; }); CP.aba = fase(salaMinha()); }

// ---------- Campeonato ----------
const SEG = 7500;
function rodizio(L) { L = [...L]; if (L.length % 2) L.push(-1); const N = L.length, R = []; for (let r = 0; r < N - 1; r++) { const P = []; for (let k = 0; k < N / 2; k++) { const a = L[k], b = L[N - 1 - k]; if (a >= 0 && b >= 0) P.push(r % 2 ? [b, a] : [a, b]); } R.push(P); L = [L[0], L[N - 1], ...L.slice(1, N - 1)]; } return R; }
function comecarCamp(s) {
  const donos = new Set(s.js.flatMap(j => j.elenco)), sobra = s.fila.concat(embaralhar(doCamp(s.cfg.camp)).slice(0, 400).map(j => j.id)); // vaga vazia recebe de graça quem sobrou
  s.js.forEach(j => { j.esc = j.esc.map(x => vazio(x) ? null : x); if (j.esc.some(vazio)) FORM[j.form].forEach(([p], i) => { if (j.esc[i] !== null) return; const res = j.elenco.find(id => !j.esc.includes(id)); const c = res ?? sobra.filter(i => !donos.has(i)).map(i => [fator(J[i], p) * 1000 - J[i].nota, i]).sort((a, b) => b[0] - a[0])[0][1]; donos.add(c); if (res === undefined) j.elenco.push(c); j.esc[i] = c; }); if (j.bot) { j.est = ESTILOS[rnd(6)]; } });
  const n = s.js.length, idx = s.js.map((_, i) => i), c = { fase: 'liga', r: 0, seg: 0, em: 0, dur: SEG, rods: [], gr: s.js.map(() => ''), res: [], jogos: [], chave: '' };
  if (s.cfg.fmt === 'mata') return { js: s.js, st: 'camp', c: abrirChave(s, c, idx.sort((a, b) => notaTime(s.js[b]) - notaTime(s.js[a]))) };
  let gs = [embaralhar(idx)]; if (s.cfg.fmt === 'ambos' && n >= 10) { const e = embaralhar(idx); gs = [e.filter((_, i) => i % 2 === 0), e.filter((_, i) => i % 2)]; gs.forEach((g, k) => g.forEach(i => c.gr[i] = 'AB'[k])); }
  const RR = gs.map(rodizio); for (let r = 0; r < Math.max(...RR.map(x => x.length)); r++) c.rods.push(RR.flatMap(x => x[r] || []).map(p => p.join('-')).join(',')); if (s.cfg.volta && n <= 4) c.rods.push(...c.rods.map(r => r.split(',').map(p => p.split('-').reverse().join('-')).join(',')));
  return { js: s.js, st: 'camp', c: abrirRodada(c, c.rods[0]) };
}
const abrirRodada = (c, txt) => ({ ...c, seg: 0, em: Date.now() + 12000, jogos: txt.split(',').filter(p => !p.includes('x')).map(p => { const [a, b] = p.split('-').map(Number); return { a, b, ga: 0, gb: 0, ca: 0, cb: 0, ps: 50, ev: [], pen: null }; }) });
function abrirChave(s, c, seeds) { let t = 2; while (t < seeds.length) t *= 2; let o = [0]; while (o.length < t) { const m = o.length * 2; o = o.flatMap(x => [x, m - 1 - x]); } const v = o.map(i => seeds[i] ?? 'x'), P = []; for (let i = 0; i < t; i += 2) P.push(v[i] + '-' + v[i + 1]); return abrirRodada({ ...c, fase: String(t), r: c.r + (c.fase === 'liga' && !c.res.length ? 0 : 1), chave: P.join(',') }, P.join(',')); }
function tabela(s, g = '') {
  const T = s.js.map((j, i) => ({ i, id: j.id, nome: j.nome, nota: notaTime(j), pts: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
  (s.c?.res || []).filter(x => x.f === 'liga').forEach(x => { const A = T[x.a], B = T[x.b]; A.j++; B.j++; A.gp += x.ga; A.gc += x.gb; B.gp += x.gb; B.gc += x.ga; if (x.ga > x.gb) { A.pts += 3; A.v++; B.d++; } else if (x.gb > x.ga) { B.pts += 3; B.v++; A.d++; } else { A.pts++; B.pts++; A.e++; B.e++; } });
  return T.filter(x => !g || s.c.gr[x.i] === g).sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || b.nota - a.nota);
}
const poisson = l => { let k = 0, p = Math.exp(-l), q = p; const u = Math.random(); while (u > q && k < 6) { k++; p *= l / k; q += p; } return k; };
function quemFaz(t, tipo) { const F = FORM[t.form], P = t.esc.map((id, i) => vazio(id) || F[i][0] === 'GOL' ? [0, id] : [Math.pow(encaixe(J[id], F[i][0]) / 60, 3) * (tipo === 'a' ? (F[i][2] > 50 ? 3 : 1) : F[i][2] < 25 ? 6 : F[i][2] < 50 ? 2.6 : .7), id]); let x = Math.random() * P.reduce((a, b) => a + b[0], 0); for (const [p, id] of P) if ((x -= p) <= 0 && p) return id; return P.at(-1)[1]; }
function jogarSeg(s, g, seg) {
  const A = s.js[g.a], B = s.js[g.b], [aa, ad] = setores(A), [ba, bd] = setores(B), base = s.cfg.tam === 5 ? .24 : .17, la = base * Math.exp((aa - bd + est(A, B)) / 13), lb = base * Math.exp((ba - ad + est(B, A)) / 13), m0 = seg * 15, ev = [], M = () => m0 + 1 + rnd(15);
  for (const [L, l, t, x] of [['a', la, A, 'ca'], ['b', lb, B, 'cb']]) { const gols = poisson(Math.min(1.4, l)), ch = poisson(Math.min(2.2, l * 5)); g[x] += gols + ch; for (let i = 0; i < gols; i++) ev.push([M(), 'g', L, quemFaz(t)]); for (let i = 0; i < Math.min(2, ch); i++) ev.push([M(), 'cde'[rnd(3)], L, quemFaz(t)]); if (Math.random() < .16) ev.push([M(), 'i', L, quemFaz(t)]); if (Math.random() < .13) ev.push([M(), 'a', L, quemFaz(t, 'a')]); L === 'a' ? g.ga += gols : g.gb += gols; }
  g.ps = Math.round(Math.max(22, Math.min(78, 50 + (aa + ad - ba - bd) * .6 + (A.est === 'Toque de bola' ? 7 : 0) - (B.est === 'Toque de bola' ? 7 : 0) - (A.est === 'Contra-ataque' ? 5 : 0) + (B.est === 'Contra-ataque' ? 5 : 0) + rnd(7) - 3)));
  g.ev = g.ev.concat(ev.sort((a, b) => a[0] - b[0]).map(e => e.join('|'))); return g;
}
function taticaBot(s, g, seg) { for (const [i, eu2, ele] of [[g.a, g.ga, g.gb], [g.b, g.gb, g.ga]]) { const t = s.js[i]; if (t.bot) t.post = seg >= 5 && eu2 < ele ? 'Pressão total' : seg >= 3 && eu2 < ele ? 'Atacar' : seg >= 4 && eu2 > ele ? 'Defender' : 'Equilibrado'; } }
// Pênaltis: cobrador escolhe canto e força; o goleiro escolhe o lado
const novoPen = () => ({ a: '', b: '', vez: 'a', lado: '', forca: 0, def: '', ult: '', mostra: Date.now() + 1500, ate: Date.now() + 16000 });
function fimPen(p, N) { const s = x => [...x].filter(k => k === '1').length, a = s(p.a), b = s(p.b), na = p.a.length, nb = p.b.length; if (na <= N && nb <= N) return a > b + (N - nb) ? 'a' : b > a + (N - na) ? 'b' : ''; return na === nb && a !== b ? (a > b ? 'a' : 'b') : ''; }
function baterPen(s, g) {
  const p = g.pen, bt = s.js[p.vez === 'a' ? g.a : g.b], go = s.js[p.vez === 'a' ? g.b : g.a], L = ['esq', 'meio', 'dir'], lado = p.lado || L[rnd(3)], def = p.def || L[rnd(3)], f = p.lado ? p.forca : 45 + rnd(50), gk = vazio(go.esc[0]) ? 50 : encaixe(J[go.esc[0]], 'GOL');
  const fora = f > 92 ? Math.random() < .6 : f > 84 ? Math.random() < .15 : false, pega = !fora && lado === def && Math.random() < (f > 60 ? .5 : .85) * (gk / 82), ok = !fora && !pega, n = p[p.vez].length, L2 = bt.esc.filter((x, i) => i && !vazio(x)).sort((x, y) => J[y].nota - J[x].nota), quem = L2[n % L2.length] ?? 0;
  p[p.vez] += ok ? '1' : '0'; p.ult = [p.vez, ok ? 'gol' : fora ? 'fora' : 'defesa', lado, def, quem].join('|'); p.vez = p.vez === 'a' ? 'b' : 'a'; p.lado = ''; p.def = ''; p.forca = 0; const hum = !bt.bot || !go.bot; p.mostra = Date.now() + (hum ? 2600 : 900); p.ate = p.mostra + 14000;
}
function fecharRodada(s) {
  const c = s.c; c.jogos.forEach(g => c.res.push({ f: c.fase, r: c.r, a: g.a, b: g.b, ga: g.ga, gb: g.gb, pa: g.pen ? [...g.pen.a].filter(x => x === '1').length : -1, pb: g.pen ? [...g.pen.b].filter(x => x === '1').length : -1, gs: g.ev.filter(e => e.split('|')[1] === 'g').map(e => { const x = e.split('|'); return x[2] + x[3]; }).join(',') }));
  if (c.fase === 'liga') {
    if (c.r + 1 < c.rods.length) return { js: s.js, c: abrirRodada({ ...c, r: c.r + 1 }, c.rods[c.r + 1]) }; if (s.cfg.fmt === 'pontos') return { js: s.js, c: { ...c, jogos: [] }, st: 'fim', camp: tabela(s)[0].i };
    let q; if (c.gr.some(Boolean)) { const A = tabela(s, 'A'), B = tabela(s, 'B'); q = [A[0].i, B[0].i, A[1].i, B[1].i]; } else q = tabela(s).slice(0, s.js.length >= 4 ? 4 : 2).map(x => x.i); return { js: s.js, c: abrirChave(s, { ...c, jogos: [] }, q) };
  }
  const V = c.chave.split(',').map(p => { const [a, b] = p.split('-'); if (a === 'x') return b; if (b === 'x') return a; const x = [...c.res].reverse().find(r => r.f === c.fase && r.a === +a && r.b === +b); return x.ga > x.gb || x.ga === x.gb && x.pa > x.pb ? a : b; });
  if (V.length === 1) return { js: s.js, c: { ...c, jogos: [] }, st: 'fim', camp: +V[0] }; const P = []; for (let i = 0; i < V.length; i += 2) P.push(V[i] + '-' + V[i + 1]);
  return { js: s.js, c: abrirRodada({ ...c, fase: String(V.length), r: c.r + 1, chave: P.join(',') }, P.join(',')) };
}
const bate = (s, g) => { const p = g.pen, b = s.js[p.vez === 'a' ? g.a : g.b], d = s.js[p.vez === 'a' ? g.b : g.a]; return Date.now() > p.mostra && ((b.bot || p.lado) && (d.bot || p.def) || Date.now() > p.ate); };
const acabouPen = (s, g) => !g.pen || fimPen(g.pen, s.cfg.pen) && Date.now() > g.pen.mostra;
function passoCamp(s) {
  const c = s.c, ag = Date.now(); if (ag < c.em) return null;
  if (c.seg < 6) { c.jogos.forEach(g => { taticaBot(s, g, c.seg); jogarSeg(s, g, c.seg); }); return { js: s.js, c: { ...c, seg: c.seg + 1, em: ag + c.dur } }; }
  if (c.fase !== 'liga') { const E = c.jogos.filter(g => g.ga === g.gb); if (E.length) { let m = false; E.forEach(g => { if (!g.pen) { g.pen = novoPen(); m = true; } else if (!fimPen(g.pen, s.cfg.pen) && bate(s, g)) { baterPen(s, g); m = true; } }); if (m) return { c }; if (E.some(g => !acabouPen(s, g))) return null; } }
  return fecharRodada(s);
}
const pago100 = new Set();
async function pagarCamp(s) { if (s.st !== 'fim' || s.pago || S.leitura || pago100.has(s.id)) return; pago100.add(s.id); let v = 0, q = ''; try { await mexSala(s.id, x => { v = 0; if (x.st !== 'fim' || x.pago) return null; const t = x.js[x.camp]; if (!t.bot && x.pote) { v = x.pote; q = t.id; } return { pago: true }; }); if (v) await creditar(q, v); } catch (e) { console.warn(e); pago100.delete(s.id); } }
// Motor da sala: o líder toca; se ele sumir, outro técnico assume
let motorOn = false;
async function motor() {
  const s = S.eu && !S.leitura && salaMinha(); if (!s || motorOn) return; if (s.st === 'fim') return pagarCamp(s); if (!['leilao', 'mercado', 'camp'].includes(s.st)) return;
  const ord = s.js.filter(j => !j.bot), i = ord.findIndex(j => j.id === S.eu), lid = s.lider === S.eu, atraso = lid ? 0 : 3500 + i * 1500, ag = Date.now(); motorOn = true;
  try {
    if (s.st === 'leilao') {
      const hum = ord.filter(j => j.id !== s.lance.por && !s.passou.includes(j.id) && maxLance(j) > s.lance.v), bots = s.js.map((t, k) => ({ t, teto: s.tetos[k] || 0 })).filter(x => x.t.bot && x.t.id !== s.lance.por && x.teto > s.lance.v), vence = ag > s.ate + atraso, rapido = !hum.length;
      if (vence || lid && (rapido || bots.length && Math.random() < .4)) await mexSala(s.id, x => {
        if (x.st !== 'leilao' || x.idx !== s.idx || x.lance.v !== s.lance.v) return null; if (vence) return vender(x);
        if (rapido) { const T = x.js.map((t, k) => [t.bot ? x.tetos[k] : t.id === x.lance.por ? x.lance.v : 0, t.id]).filter(a => a[0] >= Math.max(1, x.lance.v)).sort((a, c) => c[0] - a[0]); if (T.length && T[0][0] > x.lance.v && T[0][1] !== x.lance.por) x.lance = { v: Math.min(T[0][0], Math.max(x.lance.v + 1, (T[1] ? T[1][0] : 0) + 1)), por: T[0][1] }; return vender(x); }
        const b = bots[rnd(bots.length)], pulo = b.teto - x.lance.v > 8 && Math.random() < .35 ? 5 : 1; return novoLance(x, Math.min(b.teto, x.lance.v + pulo), b.t.id); });
    } else if (s.st === 'mercado') { if (ag > s.ate + atraso) await mexSala(s.id, x => x.st === 'mercado' && Date.now() > x.ate ? comecarCamp(x) : null); }
    else { const c = s.c, pen = c.seg >= 6 && c.fase !== 'liga'; if (ag > c.em + atraso && (!pen || c.jogos.every(g => g.ga !== g.gb || acabouPen(s, g)) || c.jogos.some(g => g.ga === g.gb && (!g.pen || !acabouPen(s, g) && !fimPen(g.pen, s.cfg.pen) && bate(s, g))))) await mexSala(s.id, x => x.st === 'camp' && x.c.r === c.r && x.c.seg === c.seg ? passoCamp(x) : null); }
  } catch (e) { console.warn(e); } motorOn = false;
}
setInterval(motor, 600);

// ---------- Desenho dos cards ----------
const claro = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 165; };
const inic = n => { const p = n.split(' ').filter(x => /^[A-ZÀ-ÝŠŽĆČŁØÖ]/.test(x)); return ((p[0] || n)[0] + (p.length > 1 ? p.at(-1)[0] : (p[0] || n)[1] || '')).toUpperCase(); };
function camisa(j) { const k = j.cor, t = claro(k) ? '#14213d' : '#fff', l = claro(k) ? '#0003' : '#ffffff40', v = j.id % 4; return `<svg viewBox="0 0 120 104" aria-hidden="true"><path d="M40 10 18 20 4 46l17 9 7-11v54h64V44l7 11 17-9-14-26-22-10q-20 14-40 0Z" fill="${k}" stroke="#0005" stroke-width="1.500"/>${v === 0 ? `<path d="M28 44h64v13H28Z" fill="${l}"/>` : v === 1 ? `<path d="M41 13v85h10V17M69 17v81h10V13" fill="${l}"/>` : v === 2 ? `<path d="M28 82 92 38v16L28 98Z" fill="${l}"/>` : `<path d="M60 17h32v81H60Z" fill="${l}"/>`}<path d="M40 10q20 14 40 0" fill="none" stroke="${t}" stroke-width="3.500"/><text x="60" y="78" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="${(j.num || inic(j.nome)).length > 1 ? 34 : 40}" fill="${t}">${esc(j.num || inic(j.nome))}</text></svg>`; }
const ultimo = n => { const p = n.split(' '); return p.length > 1 && /^(Jr\.?|Júnior|Filho|Neto)$/.test(p.at(-1)) ? p.slice(-2).join(' ') : p.at(-1); };
const mostraNota = s => !s || s.cfg.ovr || s.st === 'camp' || s.st === 'fim';
const cardJ = (j, pe, s) => `<article class="cj"><button class="cf" data-a="cpdet" data-v="${j.id}" aria-label="Ver ficha de ${esc(j.nome)}" style="--k:${j.cor}">${camisa(j)}<b class="nt mono">${mostraNota(s) ? j.nota : '?'}</b><i class="pa">${band(j.iso)}</i><em class="mono">${j.pos[0]}</em></button><b>${esc(j.nome)}</b><small>${j.pos.join('/')} · ${esc(j.clube)}</small><small>${esc(pais(j.iso))}</small>${pe}</article>`;
const escudo = (t, cl = '') => { const [e, c] = ESCUDOS[t.escudo] || ESCUDOS[0]; return `<svg class="esd ${cl}" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 7v17c0 10-7 16-17 20C10 40 3 34 3 24V7Z" fill="${c}" stroke="#fff" stroke-width="2"/><text x="20" y="28" text-anchor="middle" font-size="17">${e}</text></svg>`; };
function campo(t, cl, clic, s) {
  const F = FORM[t.form], nota = mostraNota(s) || t.id === S.eu; return `<div class="gram ${cl} ${F.length === 5 ? 'g5' : ''}"><svg viewBox="0 0 100 133" preserveAspectRatio="none"><g fill="none" stroke="#dff5e3" stroke-opacity=".8" stroke-width=".5"><path d="M3.500 4.500h93v124h-93ZM3.500 66.500h93M24 4.500v17h52v-17M24 128.500v-17h52v17"/><ellipse cx="50" cy="66.500" rx="17" ry="17"/></g></svg>${F.map(([p, x, y], i) => { const id = t.esc[i], j = vazio(id) ? null : J[id], tag = clic ? 'button' : 'span', f = j ? fator(j, p) : 1; return `<${tag} class="vaga ${j ? 'tem' : ''} ${CP.sel === i && clic ? 'on' : ''} ${f < .9 ? 'ruim' : f < 1 ? 'meia' : ''}" style="left:${x}%;top:${y}%;${j ? `--k:${j.cor};--t:${claro(j.cor) ? '#111' : '#fff'}` : ''}" ${clic ? `data-a="cpvaga" data-v="${i}"` : ''} title="${esc(j ? `${j.nome} · ${VAGA[p]}` : VAGA[p])}"><b>${j ? nota ? encaixe(j, p) : '?' : p}</b>${j ? `<small>${esc(ultimo(j.nome))}</small>` : ''}</${tag}>`; }).join('')}</div>`;
}
const chipsForm = t => `<div class="chips">${FORMS[t.esc.length].map(f => `<button class="chip mono ${t.form === f ? 'amb' : ''}" data-a="cpform" data-v="${f}">${f}${FNOME[f] ? ` <small>${FNOME[f]}</small>` : ''}</button>`).join('')}</div>`;
const moeda = (s, x) => s.cfg.moe || x.id === S.eu ? `<s class="mo"></s> ${x.moedas}` : '<s class="mo"></s> •••';
const idade = d => { if (!d) return ''; const n = new Date(d.length === 4 ? d + '-07-01' : d); return Math.floor((Date.now() - n) / 31557600000); };
function ficha() {
  const j = J[CP.det]; if (!j) return ''; const L = [['Posição', j.pos.map(p => POS_NOME[p]).join(' / ') + (j.est ? ' (estimada)' : '')], [j.liga === 'Lendas' ? 'Clube marcante' : 'Clube', j.clube], ['País', `${band(j.iso)} ${pais(j.iso)}`], j.liga && ['Liga', j.liga], j.num && ['Camisa', j.num], j.nasc && ['Nascimento', j.nasc.length === 4 ? `${j.nasc}` : `${j.nasc.split('-').reverse().join('/')} · ${idade(j.nasc)} anos`], j.alt && ['Altura', `${(j.alt / 100).toFixed(2).replace('.', ',')} m`], j.caps && ['Pela seleção', `${plural(+j.caps, 'jogo')} · ${plural(+j.gols, 'gol')}`], ['Preço no mercado', `<s class="mo"></s> ${preco(j.nota)}`], ['Campeonatos', [...j.camp].map(k => CAMPS[k][1]).join(', ')]].filter(Boolean), s = salaMinha();
  return `<div class="modal" role="dialog" aria-label="Ficha do jogador"><div class="fch"><button class="red" data-a="cpdet" data-v="" aria-label="Fechar">${IC.x}</button><div class="fcam" style="--k:${j.cor}">${camisa(j)}</div><h2>${esc(j.nome)}</h2><p class="nt2 mono">${mostraNota(s) || !s?.fila?.includes(j.id) ? j.nota : '?'}<small>NOTA${j.est ? ' ESTIMADA' : ''}</small></p><dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></div>`;
}

// ---------- Telas ----------
function telaCem() {
  const s = salaMinha(), t = meuT(s), f = fase(s), tabs = [['saguao', 'Saguão'], ['leilao', 'Leilão'], ['mercado', 'Mercado'], ['escala', 'Escalação'], ['camp', 'Campeonato'], ['cat', 'Jogadores']];
  const corpo = { saguao: cpSaguao, leilao: cpLeilao, mercado: cpMercado, escala: cpEscala, camp: cpCamp, cat: cpCat }[CP.aba](s, t);
  return `<div class="cem"><header>${btMenu}<b class="lg">100<i>praCada</i></b><div class="eta" data-keep="eta">${tabs.map(([k, n]) => `<button class="${CP.aba === k ? 'on' : ''} ${s && k === f && CP.aba !== k ? 'agora' : ''}" data-a="cpaba" data-v="${k}">${n}</button>`).join('')}</div><span class="mono moe">${t ? `<s class="mo"></s> ${t.moedas}` : real(eu().saldo)}</span></header><div class="cpc">${S.avisos.map(a => `<p class="aviso ${a.tipo}" role="status">${esc(a.t)}</p>`).join('')}${corpo}</div>${ficha()}</div>`;
}
const op = (k, v, txt, sub = '') => `<button class="opc ${CP.cfg[k] === v ? 'on' : ''}" data-a="cpcfg" data-k="${k}" data-v="${v}" aria-pressed="${CP.cfg[k] === v}"><b>${txt}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const passo = (k, v, rot, min, max) => `<div class="passo"><span>${rot}</span><button data-a="cpnum" data-k="${k}" data-v="-1" ${v <= min ? 'disabled' : ''} aria-label="Menos">−</button><b class="mono">${v}</b><button data-a="cpnum" data-k="${k}" data-v="1" ${v >= max ? 'disabled' : ''} aria-label="Mais">+</button></div>`;
const resumoCfg = c => `${CAMPS[c.camp][0]} ${CAMPS[c.camp][1]} · times de ${c.tam} · ${FMTS[c.fmt]}`;
function cpSaguao(s, t) { return s && s.st !== 'fim' ? cpSala(s, t) : cpCriar(); }
function cpCriar() {
  const c = CP.cfg, v = CP.valor.trim() === '0' || !CP.valor.trim() ? 0 : lerValor(CP.valor), sal = eu().saldo, ab = Object.values(S.salas).filter(x => x.st === 'aberta' && !x.cfg.priv), [tl, tc] = minutos(c);
  return `<div class="hcem"><h1>Cada técnico tem <i>100 moedas</i>. Quem monta o melhor time?</h1><p>Leilão ao vivo, trocas, escalação e campeonato com partidas narradas. O campeão leva o pote.</p></div>
  <div class="cp2"><div class="cx2 cria"><h3>Criar sala</h3>
  <span class="rot">Campeonato</span><div class="opcs o3">${Object.entries(CAMPS).map(([k, [e, n]]) => op('camp', k, `${e} ${n}`, `${doCamp(k).length.toLocaleString('pt-BR')} jogadores`)).join('')}</div>
  <span class="rot">Tamanho do time</span><div class="opcs">${op('tam', 5, '5 jogadores', 'Rápido, por setor')}${op('tam', 11, '11 jogadores', 'Time completo')}</div>
  <span class="rot">Formato</span><div class="opcs o3">${op('fmt', 'pontos', 'Pontos corridos', 'Todos contra todos')}${op('fmt', 'mata', 'Mata-mata', 'Perdeu, saiu')}${op('fmt', 'ambos', 'Os dois', 'Tabela e depois finais')}</div>
  <div class="passos">${passo('n', c.n, 'Técnicos', 2, 16)}${passo('pool', c.pool, 'Jogadores no leilão por técnico', PMIN(c.tam), PMAX(c.tam))}</div>
  <span class="rot">Pênaltis no mata-mata</span><div class="opcs">${op('pen', 3, '3 cobranças')}${op('pen', 5, '5 cobranças')}</div>
  <div class="chaves">${[['bots', 'Completar com bots', 'Eles entram nas vagas que sobrarem'], ['ovr', 'Mostrar a nota dos jogadores', 'Desligado, só aparece no campeonato'], ['moe', 'Mostrar as moedas de todos', 'Desligado, cada um só vê as suas'], ['trocas', 'Trocas entre técnicos', 'No mercado, depois do leilão'], ['volta', 'Turno e returno', 'Só até 4 técnicos'], ['priv', 'Sala privada', 'Só entra quem tem o código']].map(([k, n, d]) => `<button role="switch" aria-checked="${c[k]}" class="chave ${c[k] ? 'on' : ''}" data-a="cpcfg" data-k="${k}" data-v="${!c[k]}"><span><b>${n}</b><small>${d}</small></span><i></i></button>`).join('')}</div>
  <label class="rot" for="cpvalor">Entrada de cada técnico (vai para o pote)</label><div class="chips">${[['0', 'Grátis'], ['100', '100'], ['1000', '1 mil'], ['10000', '10 mil'], ['100000', '100 mil'], ['1000000', '1 mi']].map(([k, l]) => `<button class="chip mono ${v === +k * 100 ? 'amb' : ''}" data-a="cpv" data-v="${k}">${l}</button>`).join('')}</div><input id="cpvalor" class="cx" data-i="cpvalor" inputmode="decimal" value="${esc(CP.valor)}">
  <div class="nota"><b>${lotes(c)} jogadores no leilão</b><p>Leilão: uns ${tl} min · Campeonato: uns ${tc} min · Entrada ${real(v)} (seu saldo: ${real(sal)})</p></div>
  <button class="bt am2 gg" data-a="cpcria" ${S.ocupado || v > sal ? 'disabled' : ''}>${v > sal ? 'Saldo fake insuficiente' : v ? `Criar sala por ${real(v)}` : 'Criar sala grátis'}</button></div>
  <div><form class="cx2" data-f="cpcod"><h3>Entrar com código</h3><div class="vl2"><input id="cpcod" class="cx mono" data-i="cpcod" maxlength="5" placeholder="ABC12" value="${esc(CP.cod)}" aria-label="Código da sala" autocomplete="off"><button class="bt am2">Entrar</button></div></form>
  <h3>Salas abertas</h3>${ab.map(x => `<div class="cx2 sala"><h4><span class="mono">${esc(x.cod)}</span><span class="pil">${x.js.length}/${x.n} técnicos</span></h4><p>${resumoCfg(x.cfg)}</p><p class="fraco">Líder: ${esc(x.js.find(j => j.id === x.lider)?.nome || '?')} · Pote ${real(x.pote)}${x.cfg.bots ? ' · completa com bots' : ''}</p><button class="bt vd2" data-a="cpentra" data-v="${esc(x.id)}" ${S.ocupado || x.trava || x.js.length >= x.n || x.entrada > sal ? 'disabled' : ''}>${x.trava ? 'Sala trancada' : x.js.length >= x.n ? 'Sala cheia' : x.entrada > sal ? 'Saldo insuficiente' : x.entrada ? `Entrar por ${real(x.entrada)}` : 'Entrar grátis'}</button></div>`).join('') || '<div class="cx2"><p class="fraco">Nenhuma sala pública aberta. Crie a primeira e mande o código para os amigos.</p></div>'}</div></div>`;
}
const chat = s => `<div class="cx2 chat"><h3>Bate-papo</h3><div class="msgs">${(s.chat || []).slice(0, 14).map(m => `<p><b>${esc(m.n)}</b> ${esc(m.t)}</p>`).join('') || '<p class="fraco">Ninguém falou nada ainda.</p>'}</div><div class="chips">${REACOES.map(r => `<button class="chip" data-a="cpfala" data-v="${r}">${r}</button>`).join('')}</div><form class="vl2" data-f="cpchat"><input id="cpchat" class="cx" data-i="cpchat" maxlength="120" value="${esc(CP.chat)}" placeholder="Escreva para a sala" aria-label="Mensagem" autocomplete="off"><button class="bt">Enviar</button></form></div>`;
async function falar(id, t) { t = t.trim().slice(0, 120); if (!t) return; CP.chat = ''; await mexSala(id, s => ({ chat: [{ n: meuT(s)?.nome || '?', t }, ...(s.chat || [])].slice(0, 30) })); }
function cpSala(s, t) {
  const L = s.lider === S.eu, [tl, tc] = minutos(s.cfg), c = s.cfg, fal = s.js.filter(j => !j.pronto && j.id !== s.lider).length;
  if (s.st !== 'aberta') return `<div class="cp2"><div class="cx2 vz"><h3>Sua sala já começou</h3><p>${resumoCfg(c)}</p><button class="bt am2" data-a="cpaba" data-v="${fase(s)}">Ir para ${s.st === 'leilao' ? 'o leilão' : s.st === 'mercado' ? 'o mercado' : 'o campeonato'}</button></div>${chat(s)}</div>`;
  return `<div class="cp2"><div><div class="cx2"><span class="rot">Código da sala</span><div class="codg"><b class="mono">${CP.verCod ? esc(s.cod) : '•••••'}</b><button class="chip" data-a="cpver">${CP.verCod ? 'Esconder' : 'Mostrar'}</button><button class="chip amb" data-a="cpcopia">Copiar convite</button></div><p>${resumoCfg(c)}</p><p class="fraco">${s.n} técnicos · ${lotes(c)} jogadores no leilão · uns ${tl + tc} min · pênaltis: ${c.pen}${c.trocas ? ' · com trocas' : ''}${c.ovr ? '' : ' · nota escondida'}${c.moe ? '' : ' · moedas escondidas'}</p><p class="mono">Entrada ${real(s.entrada)} · Pote ${real(s.pote)}</p></div>
  <div class="cx2"><h3>Técnicos <span class="pil">${s.js.length}/${s.n}</span></h3>${s.js.map(j => `<div class="tec ${j.id === S.eu ? 'eu2' : ''}">${escudo(j)}<span><b>${esc(j.nome)}${j.id === S.eu ? ' (você)' : ''}</b><small>${j.id === s.lider ? '👑 Líder' : j.pronto ? '✅ Pronto' : '⏳ Ainda não está pronto'}</small></span>${L && j.id !== S.eu ? `<button class="chip" data-a="cpcoroa" data-v="${esc(j.id)}">Passar a coroa</button><button class="chip" data-a="cptira" data-v="${esc(j.id)}">Tirar</button>` : ''}</div>`).join('')}${c.bots && s.js.length < s.n ? `<p class="fraco">🤖 ${plural(s.n - s.js.length, 'vaga')} fica${s.n - s.js.length > 1 ? 'm' : ''} com bots se ninguém entrar.</p>` : ''}</div>
  <div class="par">${L ? `<button class="bt am2 gg" data-a="cpcomeca" ${S.ocupado || fal ? 'disabled' : ''}>${fal ? `Falta${fal > 1 ? 'm' : ''} ${fal} ficar pronto` : 'Começar leilão'}</button><button class="bt" data-a="cptrava">${s.trava ? '🔓 Destrancar sala' : '🔒 Trancar sala'}</button>` : `<button class="bt ${t.pronto ? '' : 'am2'} gg" data-a="cppronto">${t.pronto ? 'Não estou pronto' : 'Estou pronto'}</button>`}<button class="bt vm" data-a="cpsai">Sair${s.entrada ? ` e receber ${real(s.entrada)}` : ''}</button>${L ? `<button class="bt rx" data-a="cpcancela">Fechar a sala</button>` : ''}</div></div>
  <div><div class="cx2"><h3>Seu escudo</h3><div class="escs">${ESCUDOS.map((_, i) => { const d = s.js.find(j => j.escudo === i); return `<button class="${t.escudo === i ? 'on' : ''}" data-a="cpescudo" data-v="${i}" ${d && d.id !== S.eu ? 'disabled' : ''} aria-label="Escudo ${i + 1}">${escudo({ escudo: i })}</button>`; }).join('')}</div></div>${chat(s)}</div></div>`;
}
const semSala = `<div class="cx2 vz"><h3>Você não está em nenhuma sala</h3><p>Crie uma sala ou entre com um código para jogar.</p><button class="bt am2" data-a="cpaba" data-v="saguao">Ir para o Saguão</button></div>`;
const naoAgora = (s, txt) => `<div class="cx2 vz"><h3>${txt}</h3><button class="bt am2" data-a="cpaba" data-v="${fase(s)}">Ir para onde a sala está</button></div>`;
const rival = (s, x) => `<div class="riv"><div class="tec">${escudo(x)}<span><b>${esc(x.nome)}</b><small class="mono">${moeda(s, x)} · ${x.elenco.length}/${s.cfg.tam}${vagasDe(x) <= 0 ? ' · time fechado' : ''}</small></span><i class="mono am">${mostraNota(s) ? notaTime(x).toFixed(1) : '?'}<small>NOTA</small></i></div>${campo(x, 'mini', false, s)}</div>`;
function cpLeilao(s, t) {
  if (!s) return semSala; if (s.st === 'aberta') return naoAgora(s, 'O leilão ainda não começou'); if (s.st !== 'leilao') return `<div class="cp2"><div class="cx2 vz"><h3>O leilão terminou</h3><button class="bt am2" data-a="cpaba" data-v="${fase(s)}">Continuar</button></div>${historico(s)}</div>`;
  const j = J[s.fila[s.idx]], lid = s.js.find(x => x.id === s.lance.por), mx = maxLance(t), falta = vagasDe(t), passou = s.passou.includes(S.eu), pode = lid?.id !== S.eu && !passou && falta > 0 && !S.ocupado, F = FORM[t.form], cab = F.map((f, i) => vazio(t.esc[i]) ? [fator(j, f[0]), f[0]] : [0]).sort((a, b) => b[0] - a[0])[0], ult = s.vendas[0], ud = ult && s.js.find(x => x.id === ult.por);
  return `<div class="cp3"><div><div class="tec eu2">${escudo(t)}<span><b>${esc(t.nome)}</b><small class="mono">${falta > 0 ? `${t.moedas} moedas para ${plural(falta, 'vaga')} · média ${Math.floor(t.moedas / falta)}` : 'time fechado'}</small></span><i class="mono am">${notaTime(t).toFixed(1)}<small>NOTA</small></i></div>${campo(t, '', true, s)}${chipsForm(t)}</div>
  <div class="lote"><p class="mono fraco">Jogador ${s.idx + 1} de ${s.fila.length}</p><div class="rel" id="cprel"><i id="cpbar"></i><b class="mono" id="cpt"></b><span id="cpdou"></span></div>
  <div class="gcard" style="--k:${j.cor}"><button class="chip infob" data-a="cpdet" data-v="${j.id}">Ver ficha</button><span class="gn mono">${mostraNota(s) ? j.nota : '?'}<small>NOTA</small></span>${camisa(j)}<h2>${esc(j.nome)}</h2><p>${j.pos.map(p => POS_NOME[p]).join(' / ')}</p><p class="fraco">${band(j.iso)} ${esc(pais(j.iso))} · ${esc(j.clube)}${j.alt ? ` · ${j.alt} cm` : ''}</p></div>
  <p class="lance ${lid?.id === S.eu ? 'meu2' : ''}" role="status">${lid ? `<b class="mono"><s class="mo"></s> ${s.lance.v}</b> ${lid.id === S.eu ? 'O maior lance é seu' : esc(lid.nome)}` : 'Sem lances ainda. Quem abre?'}</p>
  <div class="lbs">${[1, 5, 10].map((n, i) => `<button data-a="cplance" data-v="${n}" ${pode && s.lance.v + n <= mx ? '' : 'disabled'}><b>+${n}</b><small>tecla ${i + 1}</small></button>`).join('')}<button class="tudo" data-a="cplance" data-v="tudo" ${pode && mx > s.lance.v ? '' : 'disabled'}><b>Tudo</b><small><s class="mo"></s> ${Math.max(0, mx)} · T</small></button><button data-a="cppassa" ${pode ? '' : 'disabled'}><b>Passar</b><small>tecla P</small></button></div>
  <form class="vl2" data-f="cplance"><input id="cplance" class="cx mono" data-i="cplance" inputmode="numeric" value="${esc(CP.lance)}" placeholder="Outro valor" aria-label="Valor do lance" autocomplete="off" ${pode ? '' : 'disabled'}><button class="bt am2" ${pode && +CP.lance > s.lance.v ? '' : 'disabled'}>Dar lance</button></form>
  <p class="stl">${falta <= 0 ? 'Seu time está fechado. Agora é só assistir.' : passou ? 'Você passou esse jogador.' : cab[0] >= .9 ? `Entra bem na sua vaga de ${VAGA[cab[1]].toLowerCase()}${cab[0] < 1 ? ' (90% da nota)' : ''}.` : 'Você não tem vaga na posição dele: jogaria com metade da nota.'}</p>
  ${ult ? `<p class="vendido"><b>${ud?.id === S.eu ? 'É SEU!' : ud ? 'VENDIDO' : 'SEM DONO'}</b> ${esc(J[ult.j].nome)}${ud ? ` para ${ud.id === S.eu ? 'você' : esc(ud.nome)} por <s class="mo"></s> ${ult.v}` : ''}</p>` : ''}
  ${s.lances?.length ? `<div class="ulan"><span class="rot">Últimos lances</span>${s.lances.map(l => `<span class="mono">${esc(s.js.find(x => x.id === l.por)?.nome || '?')} <s class="mo"></s>${l.v}</span>`).join('')}</div>` : ''}</div>
  <div class="rivs">${s.js.filter(x => x.id !== S.eu).map(x => rival(s, x)).join('')}</div></div>${historico(s)}`;
}
const historico = s => `<details class="cx2 histo" ${CP.hist ? 'open' : ''}><summary data-a="cphist">Histórico do leilão (${(s.vendas || []).length})</summary>${(s.vendas || []).map(v => { const d = s.js.find(x => x.id === v.por); return `<p><b>${esc(J[v.j].nome)}</b><span>${d ? `${esc(d.nome)} · <s class="mo"></s> ${v.v}` : 'sem dono'}</span></p>`; }).join('')}</details>`;
const sel = (id, i, rot, ops, v, d = '') => `<div><label class="rot" for="${id}">${rot}</label><select id="${id}" class="cx" data-i="${i}" ${d}><option value="">Escolha</option>${ops.map(([k, n]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
function cpMercado(s, t) {
  if (!s) return semSala; if (s.st !== 'mercado') return naoAgora(s, s.st === 'camp' || s.st === 'fim' ? 'O mercado já fechou' : 'O mercado abre depois do leilão');
  const dono = new Set(s.js.flatMap(x => x.elenco)), L = s.fila.filter(i => !dono.has(i)).map(i => J[i]).filter(j => !CP.pos || j.pos.includes(CP.pos)).sort((a, b) => b.nota - a.nota), T = CP.tr, com = s.js.find(x => x.id === T.com), nm = i => `${J[i].nome} · ${J[i].pos.join('/')}${mostraNota(s) ? ' · ' + J[i].nota : ''}`, nd = id => s.js.find(x => x.id === id)?.nome || '?';
  return `<div class="cx2 faixa"><p>Você tem <b class="am"><s class="mo"></s> ${t.moedas}</b> e ${plural(t.elenco.length, 'jogador').replace('jogadors', 'jogadores')}. Vaga vazia é completada de graça com quem sobrar. <b class="mono" id="cpmt"></b></p><button class="bt ${t.pronto ? '' : 'am2'}" data-a="cppronto" ${S.ocupado ? 'disabled' : ''}>${t.pronto ? 'Esperar, ainda não' : 'Pronto para o campeonato'}</button></div>
  <div class="cpm"><div>${s.cfg.trocas ? `<div class="cx2"><h3>Propor troca</h3>${sel('trcom', 'trcom', 'Com quem', s.js.filter(x => x.id !== S.eu).map(x => [x.id, `${x.nome}${s.cfg.moe ? ` (${x.moedas} moedas)` : ''}`]), T.com)}<div class="par">${sel('trdou', 'trdou', 'Você dá', t.elenco.map(i => [i, nm(i)]), T.dou)}${sel('trquero', 'trquero', 'Você recebe', (com?.elenco || []).map(i => [i, nm(i)]), T.quero, com ? '' : 'disabled')}</div><label class="rot" for="trmoe">Moedas que você paga a mais (use − para receber)</label><input id="trmoe" class="cx mono" data-i="trmoe" value="${esc(T.moe)}" placeholder="0" autocomplete="off"><button class="bt am2" data-a="cptroca" ${S.ocupado ? 'disabled' : ''}>Enviar proposta</button>
  ${(s.trocas || []).filter(x => x.de === S.eu || x.para === S.eu).map(x => `<div class="trc"><p><b>${esc(nd(x.de))}</b> dá ${esc(J[x.dou].nome)}${x.moe > 0 ? ` + <s class="mo"></s> ${x.moe}` : ''} por ${esc(J[x.quero].nome)}${x.moe < 0 ? ` + <s class="mo"></s> ${-x.moe}` : ''} de <b>${esc(nd(x.para))}</b></p>${x.st === 'pendente' ? x.para === S.eu ? `<button class="chip amb" data-a="cpsim" data-v="${x.id}">Aceitar</button> <button class="chip" data-a="cpnao" data-v="${x.id}">Recusar</button>` : `<button class="chip" data-a="cpnao" data-v="${x.id}">Cancelar proposta</button>` : `<small class="${x.st === 'aceita' ? 'vd' : 'fraco'}">${{ aceita: 'Aceita', recusada: 'Recusada', cancelada: 'Não vale mais' }[x.st]}</small>`}</div>`).join('')}</div>` : ''}
  <div class="cx2"><h3>Técnicos</h3>${s.js.map(x => `<div class="tec">${escudo(x)}<span><b>${esc(x.nome)}</b><small class="mono">${moeda(s, x)} · ${x.elenco.length} jogadores</small></span><small>${x.pronto ? '✅' : '⏳'}</small></div>`).join('')}</div></div>
  <div><h3>Sobraram do leilão</h3><div class="chips"><button class="chip ${CP.pos ? '' : 'amb'}" data-a="cppos" data-v="">Todas</button>${Object.keys(POS_NOME).filter(p => s.fila.some(i => J[i].pos.includes(p))).map(p => `<button class="chip ${CP.pos === p ? 'amb' : ''}" data-a="cppos" data-v="${p}">${p}</button>`).join('')}</div><div class="cjs">${L.map(j => cardJ(j, `<button class="pm mono ok" data-a="cpcompra" data-v="${j.id}" ${t.moedas < preco(j.nota) || t.elenco.length >= maxElenco(s) || S.ocupado ? 'disabled' : ''}>Comprar por <s class="mo"></s> ${preco(j.nota)}</button>`, s)).join('') || '<p class="fraco">Ninguém sobrou com esse filtro.</p>'}</div></div></div>`;
}
const taticas = t => `<span class="rot">Postura</span><div class="chips">${POSTURAS.map(p => `<button class="chip ${t.post === p ? 'amb' : ''}" data-a="cppost" data-v="${p}">${p}</button>`).join('')}</div><span class="rot">Estilo de jogo</span><div class="chips">${ESTILOS.map(p => `<button class="chip ${t.est === p ? 'amb' : ''}" data-a="cpest" data-v="${p}">${p}</button>`).join('')}</div>`;
function cpEscala(s, t) {
  if (!s) return semSala; if (s.st === 'aberta') return naoAgora(s, 'Você ainda não tem time'); const [a, d] = setores(t), res = t.elenco.filter(i => !t.esc.includes(i)), ed = s.st !== 'fim' && s.st !== 'leilao';
  return `<div class="cpe"><div>${campo(t, 'gde2', ed, s)}<div class="ntt"><b class="mono">${notaTime(t).toFixed(1)}</b> NOTA${ed ? '<small>Toque em dois jogadores para trocar de lugar.</small>' : ''}</div></div><div><div class="cx2"><span class="rot">Formação</span>${chipsForm(t)}${taticas(t)}<div class="forca"><span>Ataque<b class="mono">${a.toFixed(1)}</b></span><span>Defesa<b class="mono">${d.toFixed(1)}</b></span></div><p class="mini">Na posição dele, o jogador rende 100%. Em posição vizinha (amarelo), 90%. Longe dela (vermelho), 50%.</p></div>${res.length ? `<div class="cx2"><h3>Reservas</h3>${res.map(i => `<button class="resv ${CP.sel === 'r' + i ? 'on' : ''}" data-a="cpvaga" data-v="r${i}"><b class="mono am">${J[i].nota}</b> ${esc(J[i].nome)} <small>${J[i].pos.join('/')}</small></button>`).join('')}</div>` : ''}${s.st === 'mercado' ? `<button class="bt ${t.pronto ? '' : 'am2'} gg" data-a="cppronto">${t.pronto ? 'Esperar, ainda não' : 'Pronto para o campeonato'}</button>` : ''}</div></div>`;
}
// Minuto que está passando agora, igual para todo mundo
const minuto = c => c.seg === 0 ? 0 : Math.max(0, Math.min(90, Math.floor((c.seg - 1) * 15 + 15 * Math.min(1, Math.max(0, 1 - (c.em - Date.now()) / c.dur)))));
const vistos = (g, m) => g.ev.map(e => { const [q, t, l, j] = e.split('|'); return { m: +q, t, l, j: +j }; }).filter(e => e.m <= m);
const placar = V => [V.filter(e => e.t === 'g' && e.l === 'a').length, V.filter(e => e.t === 'g' && e.l === 'b').length];
const NARRA = { g: (j, t) => `GOOOL do ${t}! ${j} manda para a rede.`, c: j => `${j} bate de longe e a bola passa raspando.`, d: (j, t, o) => `${j} finaliza e o goleiro do ${o} salva.`, e: (j, t) => `Escanteio para o ${t} depois da jogada de ${j}.`, i: j => `${j} estava impedido.`, a: (j, t) => `Cartão amarelo para ${j}, do ${t}.` };
function telaPen(s, g) {
  const p = g.pen, A = s.js[g.a], B = s.js[g.b], fim = fimPen(p, s.cfg.pen), bt = p.vez === 'a' ? A : B, go = p.vez === 'a' ? B : A, esp = Date.now() < p.mostra, bol = x => [...x].map(k => `<i class="${k === '1' ? 'ok' : 'er'}"></i>`).join('') + '<i></i>'.repeat(Math.max(0, s.cfg.pen - x.length)), u = p.ult.split('|'), nl = { esq: 'na esquerda', meio: 'no meio', dir: 'na direita' }, L = [['esq', '⬅ Esquerda'], ['meio', '⬆ Meio'], ['dir', 'Direita ➡']];
  const txt = fim ? `${esc((fim === 'a' ? A : B).nome)} venceu nos pênaltis!` : esp && p.ult ? { gol: `GOL! ${esc(J[u[4]].nome)} bateu ${nl[u[2]]}.`, fora: `${esc(J[u[4]].nome)} mandou para fora!`, defesa: `Defendeu! ${esc(J[u[4]].nome)} bateu ${nl[u[2]]} e o goleiro foi junto.` }[u[1]] : bt.id === S.eu ? (p.lado ? 'Cobrança escolhida. Esperando o goleiro.' : CP.mira ? 'Agora toque em Chutar na força certa. Passou de 85, pode ir para fora.' : 'Sua vez: escolha o canto.') : go.id === S.eu ? (p.def ? 'Você já escolheu. Esperando o cobrador.' : 'Seu goleiro: para que lado ele pula?') : `${esc(bt.nome)} vai cobrar.`;
  const bot = fim || esp ? '' : bt.id === S.eu && !p.lado ? (CP.mira ? `<div class="barra"><i id="cpf"></i></div><button class="bt am2 gg" data-a="cpchuta">Chutar!</button>` : `<div class="cantos">${L.map(([k, n]) => `<button class="bt am2" data-a="cpmira" data-v="${k}">${n}</button>`).join('')}</div>`) : go.id === S.eu && !p.def ? `<div class="cantos">${L.map(([k, n]) => `<button class="bt" data-a="cpdefende" data-v="${k}">${n}</button>`).join('')}</div>` : '';
  const anim = esp && p.ult; return `<div class="pen"><h3>Disputa de pênaltis</h3><div class="penl"><span>${esc(A.nome)}</span><div>${bol(p.a)}</div></div><div class="penl"><span>${esc(B.nome)}</span><div>${bol(p.b)}</div></div><div class="trave ${anim ? 'b' + u[2] + ' g' + u[3] + ' r' + u[1] : ''}"><u>🧤</u><s>⚽</s></div><p role="status">${txt}</p>${bot}</div>`;
}
function partida(s, g) {
  const c = s.c, m = minuto(c), V = vistos(g, m), [x, y] = placar(V), A = s.js[g.a], B = s.js[g.b], k = c.seg ? Math.min(1, m / Math.max(1, c.seg * 15)) : 0, meu = A.id === S.eu ? A : B.id === S.eu ? B : null, fimJ = c.seg >= 6 && m >= 90, F = [...V].reverse().slice(0, 9), G = V.filter(e => e.t === 'g');
  return `<div class="cx2 part"><div class="plc"><div>${escudo(A, 'gg2')}<b>${esc(A.nome)}</b><small>${A.form} · ${A.post}</small></div><div class="pn"><span class="mono" id="cpmin"></span><strong class="mono">${x} – ${y}</strong><small>${c.seg === 0 ? 'Vai começar' : fimJ ? 'Fim de jogo' : m < 45 ? '1º tempo' : '2º tempo'}</small></div><div>${escudo(B, 'gg2')}<b>${esc(B.nome)}</b><small>${B.form} · ${B.post}</small></div></div>
  <div class="cmp"><span class="mono">${Math.round(g.ca * k)}</span><em>Finalizações</em><span class="mono">${Math.round(g.cb * k)}</span></div><div class="cmp"><span class="mono">${c.seg ? g.ps : 50}%</span><em>Posse de bola</em><span class="mono">${100 - (c.seg ? g.ps : 50)}%</span></div><div class="pbar"><i style="width:${c.seg ? g.ps : 50}%"></i></div>
  ${G.length ? `<p class="gols">${G.map(e => `⚽ ${e.m}' ${esc(J[e.j].nome)}`).join(' · ')}</p>` : ''}${g.pen && fimJ ? telaPen(s, g) : ''}
  ${meu && !fimJ ? `<div class="tatv"><b>Mexa no time ao vivo</b>${taticas(meu)}<span class="rot">Formação</span>${chipsForm(meu)}</div>` : ''}
  <div class="narr" role="log">${F.map(e => { const t = e.l === 'a' ? A : B, o = e.l === 'a' ? B : A; return `<p class="${e.t === 'g' ? 'gol2' : ''}"><b class="mono">${e.m}'</b> ${esc(NARRA[e.t](J[e.j].nome, t.nome, o.nome))}</p>`; }).join('') || `<p class="fraco">${c.seg ? 'A bola está rolando.' : 'Os times estão entrando em campo. Dá tempo de mudar a tática.'}</p>`}</div>
  <details class="duelo" ${CP.duelo ? 'open' : ''}><summary data-a="cpduelo">Comparar os times</summary><div class="par"><div><p class="mono am">${notaTime(A).toFixed(1)} nota</p>${campo(A, '', false, s)}</div><div><p class="mono am">${notaTime(B).toFixed(1)} nota</p>${campo(B, '', false, s)}</div></div></details></div>`;
}
const tabHtml = (s, g) => { const T = tabela(s, g); return `<div class="cx2"><h3>${g ? 'Grupo ' + g : 'Classificação'}</h3><div class="rolx"><table class="tbl"><thead><tr><th></th><th>Técnico</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr></thead><tbody>${T.map((x, i) => `<tr class="${x.id === S.eu ? 'eu3' : ''}"><td class="mono">${i + 1}</td><td><span>${escudo(s.js[x.i])}<b>${esc(x.nome)}</b></span></td><td class="mono am">${x.pts}</td><td class="mono">${x.j}</td><td class="mono">${x.v}</td><td class="mono">${x.e}</td><td class="mono">${x.d}</td><td class="mono">${x.gp - x.gc}</td></tr>`).join('')}</tbody></table></div></div>`; };
function artilheiros(s) { const C = {}; s.c.res.forEach(r => r.gs.split(',').filter(Boolean).forEach(x => { const k = (x[0] === 'a' ? r.a : r.b) + ':' + x.slice(1); C[k] = (C[k] || 0) + 1; })); const L = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 6); return L.length ? `<div class="cx2"><h3>Artilheiros</h3>${L.map(([k, n]) => { const [t, j] = k.split(':'); return `<div class="lin"><span><b>${esc(J[j].nome)}</b><small>${esc(s.js[t].nome)}</small></span><i class="mono am">${plural(n, 'gol')}</i></div>`; }).join('')}</div>` : ''; }
function cpCamp(s, t) {
  if (!s) return semSala; if (!s.c) return naoAgora(s, 'O campeonato começa depois do leilão e do mercado'); const c = s.c, fim = s.st === 'fim', mi = s.js.indexOf(t), g = c.jogos.find((x, i) => CP.jogo === `${c.r}.${i}`) || c.jogos.find(x => x.a === mi || x.b === mi) || c.jogos[0], m = fim ? 90 : minuto(c), V = s.js[s.camp];
  const nl = c.res.length ? [...new Set(c.res.map(x => x.r + '|' + x.f))].reverse() : [], ini = c.seg === 0;
  return `${fim ? `<div class="cx2 vz campeao"><div class="gde">🏆</div>${escudo(V, 'gg3')}<h2>${esc(V.nome)} é o campeão!</h2><p>${V.id === S.eu ? (s.pote ? `O pote de ${real(s.pote)} entrou no seu saldo.` : 'Título na conta!') : s.pote ? V.bot ? `Um bot ganhou, então o pote de ${real(s.pote)} ficou com a banca.` : `Levou o pote de ${real(s.pote)}.` : ''}</p><div class="par">${s.rev ? `<button class="bt am2" data-a="cpreventra" data-v="${esc(s.rev)}">Entrar na revanche</button>` : s.lider === S.eu ? `<button class="bt am2" data-a="cprevanche" ${S.ocupado || s.entrada > eu().saldo ? 'disabled' : ''}>Revanche${s.entrada ? ` (${real(s.entrada)})` : ''}</button>` : ''}<button class="bt" data-a="cpnova">Voltar ao saguão</button></div></div>` : ''}
  <div class="cpcamp"><div>${!fim && g ? `<div class="rodc"><b>${c.fase === 'liga' ? `Rodada ${c.r + 1} de ${c.rods.length}` : FASES[c.fase]}</b><span class="mono" id="cpini"></span>${s.lider === S.eu ? `<div class="vel"><span>Velocidade</span>${[1, 2, 4].map(v => `<button class="chip mono ${Math.round(SEG / c.dur) === v ? 'amb' : ''}" data-a="cpvel" data-v="${v}">${v}x</button>`).join('')}</div>` : ''}</div>${partida(s, g)}` : ''}${fim ? artilheiros(s) : ''}
  ${nl.map(k => { const [r, f] = k.split('|'); return `<div class="cx2"><h3>${f === 'liga' ? `Rodada ${+r + 1}` : FASES[f]}</h3>${c.res.filter(x => x.r === +r && x.f === f).map(x => `<p class="pl"><span>${esc(s.js[x.a].nome)}</span><b class="mono">${x.ga} × ${x.gb}${x.pa >= 0 ? ` <small>(${x.pa}×${x.pb} pên.)</small>` : ''}</b><span>${esc(s.js[x.b].nome)}</span></p>`).join('')}</div>`; }).join('')}</div>
  <div>${!fim && c.jogos.length > 1 ? `<div class="cx2"><h3>Jogos ao vivo</h3>${c.jogos.map((x, i) => { const [a, b] = placar(vistos(x, m)); return `<button class="jv ${x === g ? 'on' : ''}" data-a="cpjogo" data-v="${c.r}.${i}"><span>${esc(s.js[x.a].nome)}</span><b class="mono">${ini ? '×' : `${a} – ${b}`}</b><span>${esc(s.js[x.b].nome)}</span></button>`; }).join('')}</div>` : ''}${s.cfg.fmt === 'mata' ? '' : c.gr.some(Boolean) ? tabHtml(s, 'A') + tabHtml(s, 'B') : tabHtml(s, '')}${chat(s)}</div></div>`;
}
let clubesDe = {}; const clubesCamp = k => clubesDe[k] ||= [...new Set(doCamp(k).map(j => j.clube))].sort((a, b) => a.localeCompare(b));
function cpCat(s) {
  const q = slug(CP.busca), L = doCamp(CP.catCamp).filter(j => (!CP.clube || j.clube === CP.clube) && (!CP.pos || j.pos.includes(CP.pos)) && (!q || (j.busca ||= slug(`${j.nome} ${j.clube} ${pais(j.iso)}`)).includes(q))); if (CP.ordem === 'nome') L.sort((a, b) => a.nome.localeCompare(b.nome)); const C = clubesCamp(CP.catCamp), f = !mostraNota(s) ? s : null;
  return `<h2>Catálogo de jogadores</h2><p class="sub">${J.length.toLocaleString('pt-BR')} jogadores de ${CLUBES_L.length} clubes. Toque na camisa para abrir a ficha.</p><div class="chips cmps">${['T', 'B', 'E', 'S', 'A', 'L'].map(k => `<button class="chip ${CP.catCamp === k ? 'amb' : ''}" data-a="cpcat" data-v="${k}">${k === 'T' ? 'Todos' : CAMPS[k].join(' ')} <span class="mono">${doCamp(k).length.toLocaleString('pt-BR')}</span></button>`).join('')}</div>
  <div class="filt"><input id="cpbusca" class="cx" data-i="cpbusca" value="${esc(CP.busca)}" placeholder="Buscar jogador, clube ou país" aria-label="Buscar jogador, clube ou país" autocomplete="off"><select class="cx" id="cpclube" data-i="cpclube" aria-label="Clube"><option value="">Todos os clubes</option>${C.map(c => `<option ${c === CP.clube ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><select class="cx" id="cpordem" data-i="cpordem" aria-label="Ordem"><option value="nota">Maior nota</option><option value="nome" ${CP.ordem === 'nome' ? 'selected' : ''}>Nome de A a Z</option></select></div>
  <div class="chips"><button class="chip ${CP.pos ? '' : 'amb'}" data-a="cppos" data-v="">Todas</button>${Object.keys(POS_NOME).map(p => `<button class="chip ${CP.pos === p ? 'amb' : ''}" data-a="cppos" data-v="${p}" title="${POS_NOME[p]}">${p}</button>`).join('')}</div><p class="mono fraco">${L.length.toLocaleString('pt-BR')} encontrados</p><div class="cjs">${L.slice(0, CP.mostra).map(j => cardJ(j, '', f)).join('') || '<p class="fraco">Ninguém com esse filtro. Tente outro nome.</p>'}</div>${L.length > CP.mostra ? '<button class="bt" data-a="cpmais">Mostrar mais</button>' : ''}
  <p class="mini">Elencos do Brasileirão: Wikipédia (CC BY-SA), set. a nov. de 2026. Europa: estatísticas do FBref 2026/27, reunidas no Kaggle por hubertsidorowicz. Seleções: base aberta da Copa de 2026 (CC0). As notas são do FakeBet; onde aparece "estimada", nota ou posição foi calculada, não conferida uma a uma.</p>`;
}
// Relógios e barras, sem redesenhar a tela
let bip = 0, ctxS; function som(f, d = .09) { if (!CP.som) return; try { ctxS ||= new AudioContext(); const o = ctxS.createOscillator(), g = ctxS.createGain(); o.frequency.value = f; g.gain.value = .05; g.gain.exponentialRampToValueAtTime(.001, ctxS.currentTime + d); o.connect(g).connect(ctxS.destination); o.start(); o.stop(ctxS.currentTime + d); } catch { } }
const forca = () => { const x = (Date.now() / 11) % 200; return Math.round(x > 100 ? 200 - x : x); };
let chaveV = '';
function cemTick() {
  const s = salaMinha(); if (!s) return; const ag = Date.now();
  if (s.st === 'leilao' && $('#cpt')) { const r = Math.max(0, s.ate - ag), n = Math.ceil(r / 1000), d = !s.lance.v ? (n <= 3 ? 'Ninguém vai querer?' : '') : n <= 1 ? 'Dou-lhe três!' : n <= 2 ? 'Dou-lhe duas...' : n <= 3 ? 'Dou-lhe uma...' : ''; setT('cpt', n + ' s'); setT('cpdou', d); $('#cpbar').style.width = Math.min(100, r / 110) + '%'; $('#cprel').classList.toggle('pressa', n <= 3); }
  if (s.st === 'mercado') setT('cpmt', `Fecha em ${Math.max(0, Math.floor((s.ate - ag) / 60000))}:${String(Math.max(0, Math.floor((s.ate - ag) / 1000)) % 60).padStart(2, '0')}`);
  if (s.st === 'camp') { const c = s.c, m = minuto(c); setT('cpmin', c.seg ? m + "'" : "0'"); setT('cpini', c.seg ? '' : `Começa em ${Math.max(0, Math.ceil((c.em - ag) / 1000))} s`); const f = $('#cpf'); if (f) f.style.width = forca() + '%'; }
}
let faseV = '';
setInterval(() => {
  if (!S.eu || S.aba !== 'cem') return; const s = salaMinha(); if (!s) return; cemTick(); const f = s.id + fase(s) + s.st; if (faseV !== f) { const mudou = faseV.startsWith(s.id); faseV = f; if (mudou && CP.aba !== 'cat') { CP.aba = fase(s); scrollTo(0, 0); render(); } }
  if (s.st === 'camp') { const m = minuto(s.c), k = s.c.r + ':' + s.c.seg + ':' + s.c.jogos.reduce((a, g) => a + vistos(g, m).length, 0) + ':' + Math.floor(m / 5) + ':' + s.c.jogos.map(g => g.pen ? Date.now() < g.pen.mostra : '').join(''); if (k !== chaveV) { chaveV = k; render(); } }
  if (s.st === 'leilao') { const k = s.idx + ':' + s.lance.v; if (bip !== k) { if (bip) som(s.lance.v ? 660 : 440); bip = k; } }
}, 100);
document.addEventListener('keydown', e => { if (S.aba !== 'cem' || CP.aba !== 'leilao' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = { 1: ['cplance', '1'], 2: ['cplance', '5'], 3: ['cplance', '10'], t: ['cplance', 'tudo'], p: ['cppassa', ''] }[e.key.toLowerCase()]; if (!k) return; const b = [...document.querySelectorAll(`.lbs [data-a=${k[0]}]`)].find(x => (x.dataset.v || '') === k[1]); if (b && !b.disabled) b.click(); });

const sm = () => salaMinha();
const lider = fn => seguro(() => mexSala(sm().id, s => s.lider === S.eu ? fn(s) : null));
const penMeu = fn => seguro(() => mexSala(sm().id, s => { const i = s.js.findIndex(j => j.id === S.eu), g = s.c?.jogos.find(x => x.pen && (x.a === i || x.b === i)); if (!g || Date.now() < g.pen.mostra) return null; fn(g.pen, (g.pen.vez === 'a' ? g.a : g.b) === i); return { c: s.c }; }));
const A_CEM = {
  cpaba: v => { CP.aba = v; CP.sel = null; CP.det = null; if (v === 'cat') { CP.pos = CP.clube = ''; } scrollTo(0, 0); }, cpdet: v => CP.det = v === '' ? null : +v,
  cpcfg: (v, k) => { const c = CP.cfg; c[k] = v === 'true' ? true : v === 'false' ? false : k === 'tam' || k === 'pen' ? +v : v; if (k === 'tam') c.pool = PBOM(c.tam); }, cpnum: (v, k) => { const c = CP.cfg, [a, b] = k === 'n' ? [2, 16] : [PMIN(c.tam), PMAX(c.tam)]; c[k] = Math.max(a, Math.min(b, c[k] + +v)); }, cpv: v => CP.valor = v,
  cpcria: () => seguro(() => criarSala()), cpentra: v => seguro(() => entrarSala(v)), cpsai: () => seguro(() => sairSala(sm().id)), cpcancela: () => seguro(() => sairSala(sm().id, true)), cptira: v => seguro(() => sairSala(sm().id, false, v)), cpcoroa: v => lider(s => ({ lider: v })), cptrava: () => lider(s => ({ trava: !s.trava })), cpver: () => CP.verCod = !CP.verCod,
  cpcopia: async () => { const s = sm(), t = `Entra na minha sala do 100 pra Cada no FakeBet! Código: ${s.cod}`; try { await navigator.clipboard.writeText(t); avisar('Convite copiado. É só colar no grupo.'); } catch { avisar(`Não deu para copiar. O código é ${s.cod}.`); } },
  cpescudo: v => seguro(() => mexSala(sm().id, s => { if (s.js.some(j => j.escudo === +v)) return null; meuT(s).escudo = +v; return { js: s.js }; })), cpfala: v => seguro(() => falar(sm().id, v)), cpcomeca: () => seguro(() => comecarLeilao(sm().id)), cppronto: () => seguro(() => pronto(sm().id)),
  cplance: v => seguro(() => darLance(sm().id, v === 'tudo' ? v : +v)), cppassa: () => seguro(() => passar(sm().id)), cphist: () => CP.hist = !CP.hist, cpduelo: () => CP.duelo = !CP.duelo, cppos: v => { CP.pos = v; CP.mostra = 60; }, cpcat: v => { CP.catCamp = v; CP.clube = ''; CP.mostra = 60; }, cpmais: () => CP.mostra += 60,
  cpcompra: v => seguro(() => comprar(sm().id, +v)), cptroca: () => seguro(() => proporTroca(sm().id)), cpsim: v => seguro(() => respTroca(sm().id, v, true)), cpnao: v => seguro(() => respTroca(sm().id, v, false)),
  cpform: v => { CP.sel = null; seguro(() => mudarTime(sm().id, t => { t.form = v; t.esc = escalar(t.elenco, v); })); }, cppost: v => seguro(() => mudarTime(sm().id, t => { t.post = v; })), cpest: v => seguro(() => mudarTime(sm().id, t => { t.est = v; })),
  cpvaga: v => { const x = v[0] === 'r' ? v : +v; if (CP.sel === null) { CP.sel = x; return; } const a = CP.sel; CP.sel = null; if (a === x || (typeof a === 'string' && typeof x === 'string')) return; seguro(() => mudarTime(sm().id, t => { if (typeof a === 'number' && typeof x === 'number') [t.esc[a], t.esc[x]] = [t.esc[x], t.esc[a]]; else { const [r, i] = typeof a === 'string' ? [a, x] : [x, a]; t.esc[i] = +r.slice(1); } })); },
  cpjogo: v => CP.jogo = v, cpvel: v => lider(s => ({ c: { ...s.c, dur: SEG / v } })), cpmira: v => CP.mira = v, cpchuta: () => { const f = forca(), l = CP.mira; CP.mira = ''; penMeu((p, bt) => { if (bt && !p.lado) { p.lado = l; p.forca = f; } }); }, cpdefende: v => penMeu((p, bt) => { if (!bt && !p.def) p.def = v; }),
  cpnova: () => seguro(async () => { const id = sm().id; await mexSala(id, s => ({ vistos: [...(s.vistos || []), S.eu] })); CP.sala = null; CP.aba = 'saguao'; }),
  cprevanche: () => seguro(async () => { const s = sm(), cod = await criarSala(s); await mexSala(s.id, x => ({ rev: cod, vistos: [...(x.vistos || []), S.eu] })); }), cpreventra: v => seguro(async () => { const id = sm().id; await entrarSala(v); await mexSala(id, s => ({ vistos: [...(s.vistos || []), S.eu] })); })
};
const C_CEM = { cpvalor: v => CP.valor = v, cpcod: v => CP.cod = v.toUpperCase(), cpbusca: v => { CP.busca = v; CP.mostra = 60; }, cpclube: v => CP.clube = v, cpordem: v => CP.ordem = v, cplance: v => CP.lance = v.replace(/\D/g, ''), cpchat: v => CP.chat = v, trcom: v => { CP.tr.com = v; CP.tr.quero = ''; }, trdou: v => CP.tr.dou = v, trquero: v => CP.tr.quero = v, trmoe: v => CP.tr.moe = v };
const F_CEM = { cpcod: () => entrarSala(CP.cod), cplance: () => darLance(sm().id, +CP.lance, true), cpchat: () => falar(sm().id, CP.chat) };

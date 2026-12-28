// Base: utilidades, banco de dados e contas
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
// A partir de 1 quatrilhão, o valor vem com a unidade certa: R$ 10 quatrilhões, R$ 5 quintilhões
const UNID = [[1e21, 'sextilhão', 'sextilhões', 'sexti'], [1e18, 'quintilhão', 'quintilhões', 'quinti'], [1e15, 'quatrilhão', 'quatrilhões', 'quatri'], [1e12, 'trilhão', 'trilhões', 'tri'], [1e9, 'bilhão', 'bilhões', 'bi'], [1e6, 'milhão', 'milhões', 'mi']];
const emUnid = (c, curto) => { const n = Math.abs(c) / 100, u = UNID.find(x => n >= x[0]), q = Math.floor(n / u[0] * 100 + 1e-6) / 100; return (c < 0 ? '-' : '') + 'R$ ' + q.toLocaleString('pt-BR') + ' ' + (curto ? u[3] : q < 2 ? u[1] : u[2]); };
const real = c => Math.abs(c) >= 1e17 ? emUnid(c) : (c < 0 ? '-' : '') + 'R$ ' + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Versão curta para cabeçalhos apertados: R$ 1,71 bi
const realC = c => Math.abs(c) >= 1e9 ? emUnid(c, true) : real(c);
// Pódio: valor grande em duas linhas, número em cima e unidade embaixo
const realP = c => { const t = real(c); if (t.length <= 13 || Math.abs(c) < 1e8) return t; const [r, n, ...u] = emUnid(c).split(' '); return `${r} ${n}<br>${u.join(' ')}`; };
const cabeR = c => { const t = real(c); return t.length > 17 ? realC(c) : t; };
// Valor que encolhe a letra até caber na caixa
const cabe = (t, max, cl = '') => `<span class="fit" style="--n:${t.length};--m:${max}px"><b class="mono ${cl}">${t}</b></span>`;
const num2 = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const lerValor = t => { t = String(t).trim(); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); const n = parseFloat(t); return isFinite(n) && n > 0 ? Math.round(n * 100) : 0; };
const TZ = 'America/Sao_Paulo';
const dataHora = (d, o) => new Date(d).toLocaleString('pt-BR', { timeZone: TZ, ...o });
const quando = d => dataHora(d, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rnd = n => Math.floor(Math.random() * n);
const novoId = () => Date.now().toString(36) + rnd(1e9).toString(36);
const TAB = novoId();
const plural = (n, s) => n + ' ' + s + (n === 1 ? '' : 's');

const I = (p, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC = {
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2-1.200.500-2 2-2 3.800M14 14.700V17c0 .6.5 1 1 1.200 1.200.5 2 2 2 3.800M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  carteira: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  att: '<path d="M3 12a9 9 0 0 1 15-6.700L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.700L3 16M3 21v-5h5"/>',
  troca: '<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>',
  bilhete: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 17v2M13 11v2"/>',
  busca: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.300-4.300"/>',
  mais: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  entrar: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
  pessoa: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  medalha: '<path d="M7.200 15 2.700 7.100a2 2 0 0 1 .1-2.200L4.400 2.800A2 2 0 0 1 6 2h12a2 2 0 0 1 1.600.8l1.600 2.100a2 2 0 0 1 .1 2.200L16.800 15M11 12 5.100 2.200M13 12l5.900-9.800M8 7h8"/><circle cx="12" cy="17" r="5"/>',
  coroa: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7ZM5 20h14"/>',
  config: '<path d="M12.200 2h-.400a2 2 0 0 0-2 2v.200a2 2 0 0 1-1 1.700l-.400.300a2 2 0 0 1-2 0l-.200-.100a2 2 0 0 0-2.700.700l-.200.400a2 2 0 0 0 .700 2.700l.200.100a2 2 0 0 1 1 1.700v.600a2 2 0 0 1-1 1.700l-.200.100a2 2 0 0 0-.700 2.700l.200.400a2 2 0 0 0 2.700.700l.200-.100a2 2 0 0 1 2 0l.400.300a2 2 0 0 1 1 1.700v.200a2 2 0 0 0 2 2h.400a2 2 0 0 0 2-2v-.200a2 2 0 0 1 1-1.700l.400-.300a2 2 0 0 1 2 0l.200.100a2 2 0 0 0 2.700-.700l.200-.400a2 2 0 0 0-.700-2.700l-.200-.100a2 2 0 0 1-1-1.700v-.600a2 2 0 0 1 1-1.700l.200-.100a2 2 0 0 0 .700-2.700l-.200-.400a2 2 0 0 0-2.700-.700l-.200.100a2 2 0 0 1-2 0l-.400-.300a2 2 0 0 1-1-1.700V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
  setas: '<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4"/>',
  lixo: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  comp: '<path d="M12 3v13M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', baixo: '<path d="m6 9 6 6 6-6"/>', cima: '<path d="m18 15-6-6-6 6"/>',
  hist: '<path d="M3 12a9 9 0 1 0 9-9 9.700 9.700 0 0 0-6.700 2.700L3 8M3 3v5h5M12 7v5l4 2"/>',
  volta: '<path d="m12 19-7-7 7-7M19 12H5"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', cadeado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
};
for (const k in IC) IC[k] = I(IC[k]);

const AVATARES = ['⚽', '🔥', '🦁', '🐺', '🚀', '👑', '💎', '🎯', '🐯', '🦅', '⚡', '🎲'];
const CORES = ['#a3e635', '#facc15', '#22d3ee', '#f472b6', '#a78bfa', '#fb923c', '#fb7185', '#2dd4bf'];

// Estado
const S = { contas: {}, fora: {}, excl: '', jogos: {}, apostas: {}, transf: [], mesas: {}, salas: {}, bacap: {}, bacrod: {}, rolap: {}, rolrod: {}, menu: false, meta: null, eu: null, aba: 'futebol', auth: 'criar', avisos: [], pronto: false, erro: '', leitura: false,
  form: { avatar: '⚽', cor: CORES[0] }, bilhete: [], valor: '10', filtro: 'todos', liga: '', busca: '', abertos: {}, ocupado: false };
let db = null;
const eu = () => S.contas[S.eu];
const contaDe = s => S.contas[s] && slug(S.contas[s].nome) === s ? S.contas[s] : Object.values(S.contas).find(c => slug(c.nome) === s) || S.contas[s]; // nome reaproveitado de conta excluída ganha outro código
const visiveis = () => Object.values(S.contas).filter(c => !c.adm);
const nomePub = c => c?.adm ? 'Convidado' : c?.nome || '?';
const avPub = c => c?.adm ? { avatar: '🎩', cor: '#94a3b8' } : c;
const ranking = () => visiveis().sort((a, b) => b.saldo - a.saldo || a.criada - b.criada);

let avisoN = 0;
function avisar(t, tipo = '') { const id = ++avisoN; S.avisos.push({ id, t, tipo }); if (S.avisos.length > 2) S.avisos.shift(); render(); setTimeout(() => { S.avisos = S.avisos.filter(a => a.id !== id); render(); }, 7000); }

// Altera um documento sem atropelar outra pessoa: leitura e gravação na mesma transação
const filas = {};
function mexer(caminho, fn) {
  const roda = () => db.runTransaction(async t => {
    const ref = db.doc(caminho), s = await t.get(ref), d = s.data(); if (!d || (!d.nome && !d.st && d.r === undefined)) return null;
    const patch = await fn(JSON.parse(JSON.stringify(d))); if (patch) t.update(ref, patch); return patch ? { ...d, ...patch } : null;
  });
  const p = (filas[caminho] || Promise.resolve()).then(roda, roda); filas[caminho] = p.catch(() => {}); return p;
}
const creditar = (conta, cent, extra) => mexer('contas/' + conta, c => ({ saldo: c.saldo + cent, ...(extra ? extra(c) : {}) }));
async function debitar(conta, cent, extra) {
  let ok = false;
  const r = await mexer('contas/' + conta, c => { ok = false; if (c.saldo < cent) return null; ok = true; return { saldo: c.saldo - cent, ...(extra ? extra(c) : {}) }; });
  if (!ok) throw new Error('Saldo fake insuficiente.'); return r;
}
// Saldo na tela durante os jogos: muda na hora do toque e não pisca enquanto o banco confirma
const VO = { n: 0, v: 0, base: 0, id: null };
const saldoVivo = () => VO.n && VO.id === S.eu ? VO.base - VO.v : eu()?.saldo ?? 0;
async function mover(cent) { // positivo gasta, negativo recebe
  const id = S.eu; if (!cent) return; if (!VO.n || VO.id !== id) Object.assign(VO, { n: 0, v: 0, base: S.contas[id].saldo, id }); VO.n++; VO.v += cent;
  try { const r = await (cent > 0 ? debitar(id, cent) : creditar(id, -cent)); if (VO.id === id) VO.fim = r?.saldo; } catch (e) { if (VO.id === id) VO.v -= cent; throw e; }
  finally { if (VO.id === id && --VO.n === 0) { if (VO.fim !== undefined && S.contas[id]) S.contas[id].saldo = VO.fim; VO.v = 0; VO.fim = undefined; } }
}
async function seguro(fn) {
  if (S.ocupado) return; if (S.leitura) return avisar('Você só pode ver. Peça ao dono permissão de edição para jogar.', 'ruim');
  S.ocupado = true; render();
  try { await fn(); } catch (e) { avisar(typeof e.code !== 'string' ? e.message : e.code === 'resource-exhausted' ? 'O limite grátis de hoje acabou. O jogo volta de madrugada.' : 'O banco de dados não respondeu. Tente de novo.', 'ruim'); if (e.code) console.warn(e); }
  S.ocupado = false; render();
}

// Senhas: só o resumo (PBKDF2) vai para o banco
async function resumo(senha, sal) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 100000 }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function criarConta() {
  const f = S.form, nome = (f.nome || '').trim().replace(/\s+/g, ' '), s0 = slug(nome), id = S.fora[s0] ? s0 + '-' + novoId().slice(-6) : s0;
  if (nome.length < 2 || nome.length > 20 || !id) throw new Error('Escolha um nome de 2 a 20 letras.');
  if (contaDe(s0)) throw new Error('Esse nome já existe. Escolha outro ou entre na conta.');
  if (visiveis().length >= 50) throw new Error('As 50 vagas já foram preenchidas.');
  if ((f.senha || '').length < 3) throw new Error('A senha precisa ter pelo menos 3 caracteres.');
  if (f.senha !== f.senha2) throw new Error('As duas senhas não são iguais.');
  const sal = novoId();
  const c = { nome, avatar: f.avatar, cor: f.cor, saldo: 10000, aj: 1, recargas: 0, apostado: 0, retornado: 0, ganhos: 0, perdidos: 0, criada: Date.now(), sal, senha: await resumo(f.senha, sal) };
  if (!(await criarSe('contas/' + id, c)).novo) throw new Error('Esse nome acabou de ser usado. Escolha outro.'); S.contas[id] = { id, ...c }; abrirConta(id, `Conta criada, ${nome}! Sua banca fake é ${real(10000)}.`);
}
async function entrar() {
  const f = S.form, s0 = slug(f.nome || ''), c = contaDe(s0);
  if (!c && S.fora[s0]) throw new Error('Essa conta foi excluída pelo administrador.');
  if (!c) throw new Error('Não achei essa conta. Confira o nome ou crie uma.');
  if (await resumo(f.senha || '', c.sal) !== c.senha) throw new Error('Senha errada. Contas antigas começam com 123.');
  abrirConta(c.id, `Bem-vindo de volta, ${c.nome}! Sua banca fake é ${real(c.saldo)}.`);
}
function abrirConta(id, msg) { S.eu = id; S.excl = ''; entrou(); S.aba = 'futebol'; S.form = { avatar: '⚽', cor: CORES[0] }; S.bilhete = []; S.veio = ''; avisar(msg); abrirLink(); }
async function trocarSenha() {
  const f = S.form, c = eu();
  if (await resumo(f.atual || '', c.sal) !== c.senha) throw new Error('A senha atual está errada.');
  if ((f.nova || '').length < 3) throw new Error('A senha nova precisa ter pelo menos 3 caracteres.');
  if (f.nova !== f.nova2) throw new Error('As duas senhas novas não são iguais.');
  const sal = novoId(), senha = await resumo(f.nova, sal);
  await mexer('contas/' + c.id, () => ({ sal, senha })); f.atual = f.nova = f.nova2 = ''; avisar('Senha trocada! Use a nova na próxima vez que entrar.');
}

const av = (c, cl = '') => `<span class="av ${cl}" style="--c:${/^#[0-9a-f]{6}$/i.test(c?.cor) ? c.cor : '#a3e635'}">${esc(c?.avatar || '⚽')}</span>`;

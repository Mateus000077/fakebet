// Pênaltis x1: 5 cobranças para cada um, alternando chute e defesa; empatou, morte súbita.
// As duas escolhas são secretas: primeiro vai só o embaralhado (hash) de cada uma e, com as duas travadas, elas são reveladas.
const PN = { m: null, id: null, ab: {}, criando: false, valor: '50', vis: 0, an: null, z: -1, trav: false, esc: null, t0: 0, b0: 0, som: true, ajuda: false, sair: false, convite: null, rev: null, conf: [], ult: 0, quem: null, ocup: {} };
const ZN = ['alto na esquerda', 'alto no meio', 'alto na direita', 'baixo na esquerda', 'baixo no meio', 'baixo na direita'];
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const chutaP = (m, t = m.ks.length) => (t + m.ini) % 2; // quem chuta nesta cobrança: 0 ou 1
const placarP = (m, n = m.ks.length) => { const g = [0, 0], c = [0, 0]; m.ks.slice(0, n).forEach((k, t) => { const q = chutaP(m, t); c[q]++; g[q] += k.r === 'gol' ? 1 : 0; }); return { g, c }; };
function vencP(m) { const { g, c } = placarP(m), n = m.ks.length; if (n < 10) { for (const i of [0, 1]) if (g[i] > g[1 - i] + 5 - c[1 - i]) return i; return -1; } return n % 2 === 0 && g[0] !== g[1] ? +(g[1] > g[0]) : -1; }
const forcaP = q => q < .2 ? 'fraco' : q > .8 ? 'forte' : Math.abs(q - .5) <= .075 ? 'perfeito' : 'normal';
// z: canto do chute, k: canto do goleiro, q: ponto da barra de força, u e v: sorteios que vêm das duas escolhas juntas
function resolverP(z, k, q, u, v) {
  const f = forcaP(q), alto = z < 3, dc = Math.abs(z % 3 - k % 3), fora = f === 'forte' ? alto ? .8 : .4 : f === 'normal' ? alto ? .1 : .03 : 0;
  if (u < fora) return v < .35 ? 'trave' : 'fora';
  const def = z === k ? { perfeito: alto ? .65 : .78, normal: .95, fraco: 1, forte: .8 }[f] : dc === 0 ? { perfeito: .1, normal: .4, fraco: 1, forte: .3 }[f] : f === 'fraco' && dc === 1 ? .35 : 0;
  return v < def ? 'defesa' : 'gol';
}
const sorteP = h => [parseInt(h.slice(0, 8), 16) / 4294967296, parseInt(h.slice(8, 16), 16) / 4294967296];
const lerEsc = s => { const [z, q] = String(s).split('|'); return { z: Math.max(0, Math.min(5, +z || 0)), q: Math.max(0, Math.min(1, +q || 0)) }; };
const euP = m => m ? m.treino ? 0 : m.js.findIndex(j => j.id === S.eu) : -1;
let pnMsg = ''; function avisoPn(t) { pnMsg = t; clearTimeout(PN.mt); PN.mt = setTimeout(() => { pnMsg = ''; penTick(); }, 3500); penTick(); }
async function tentaP(fn) { if (PN.ocup.x) return; if (S.leitura) return avisoPn('Você só pode ver.'); PN.ocup.x = 1; penTick(); try { await fn(); } catch (e) { avisoPn(typeof e.code === 'string' ? 'O banco não respondeu. Tente de novo.' : e.message); console.warn(e); } PN.ocup.x = 0; penTick(); }

// Partida: criar, entrar, acompanhar, sair
async function ligarPen() {
  uma('pen', () => ouvir(db.collection('salas').where('pl', '==', 'pen').limit(20), s => { PN.ab = {}; s.docs.forEach(d => PN.ab[d.id] = { ...d.data(), id: d.id }); }));
  if (PN.quem === S.eu) return; PN.quem = S.eu; soltarP();
  try { for (const k of ['jog0', 'jog1']) { const s = await db.collection('salas').where(k, '==', S.eu).where('pv', '==', true).get(), d = s.docs[0]; if (d && !PN.id) seguirP(d.id); } } catch (e) { console.warn(e); }
  if (PN.pedido) { const id = PN.pedido; PN.pedido = null; try { const d = (await db.doc('salas/' + id).get()).data(); if (d?.st === 'pab' && d.jog0 !== S.eu) PN.convite = { ...d, id }; else if (d?.jog0 !== S.eu) avisoPn('Esse desafio já acabou ou foi aceito por outra pessoa.'); } catch (e) { console.warn(e); } }
  penTick();
}
function soltarP() { PN.parar?.(); PN.pararRev?.(); Object.assign(PN, { m: null, id: null, parar: null, pararRev: null, rev: null, an: null, vis: 0, z: -1, trav: false, esc: null, sair: false, conf: [], festa: false }); }
function chegouP(m) { const novo = !PN.m || PN.m.id !== m.id, comecou = PN.m?.st === 'pab' && m.st === 'pjo'; PN.m = m; PN.ult = Date.now(); if (novo) { PN.vis = m.ks.length; prontoP(); } if (comecou) { prontoP(); if (S.aba !== 'penalti') { S.aba = 'penalti'; render(); } penSom('apito'); } if (m.st === 'pca') { soltarP(); if (m.semjogo) avisoPn('A partida não começou. As apostas voltaram.'); } penTick(); }
function seguirP(id) { soltarP(); PN.id = id; PN.criando = false; PN.convite = null; try { PN.esc = JSON.parse(localStorage.getItem('fb_pen')); } catch { } if (PN.esc?.id !== id) PN.esc = null; PN.parar = db.doc('salas/' + id).onSnapshot(s => { const d = s.data(); if (d && PN.id === id) chegouP({ ...d, id }); }, e => { console.warn(e); avisoPn('A conexão caiu. Volte para a tela inicial e entre de novo.'); }); }
const eleP = () => { const c = eu(); return { id: c.id, nome: nomePub(c) }; };
async function criarP(v, id, para) {
  if (v < 100) throw new Error('Coloque uma aposta de pelo menos R$ 1,00.'); await mover(v);
  const d = { st: 'pab', pl: para ? '' : 'pen', pv: true, valor: v, ini: rnd(2), js: [eleP(), {}], jog0: S.eu, jog1: '', ks: [], h0: '', h1: '', r0: '', r1: '', em: Date.now(), ...(para ? { para } : {}) };
  let r; try { r = await criarSe('salas/' + id, d); } catch (e) { await mover(-v); throw e; } if (!r.novo) { await mover(-v); return false; } seguirP(id); return true;
}
async function entrarP(id, v) {
  await mover(v); let ok = false; const c = eleP();
  try { await mexer('salas/' + id, x => { ok = false; if (x.st !== 'pab' || x.jog0 === S.eu || (x.para && x.para !== S.eu)) return null; ok = true; return { st: 'pjo', pl: '', js: [x.js[0], c], jog1: S.eu, em: Date.now() }; }); } finally { if (!ok) await mover(-v); }
  if (!ok) throw new Error('Esse desafio já foi aceito ou cancelado. Sua aposta voltou.'); seguirP(id);
}
async function sairP() {
  const m = PN.m; if (!m || m.treino) { soltarP(); return; } let dev = 0; const i = euP(m), id = m.id;
  await mexer('salas/' + id, x => { dev = 0; if (x.st === 'pab') { dev = x.valor; return { st: 'pca', pl: '', pv: false }; } if (x.st === 'pjo') return { st: 'pfi', venc: 1 - i, saiu: x.js[i].nome }; return null; }); if (dev) await mover(-dev); else if (m.st === 'pjo') await pagarP(id); soltarP();
}
async function pagarP(id) { let m = null; await mexer('salas/' + id, x => { m = null; if (x.st !== 'pfi' || x.pago) return null; m = x; return { pago: true, pv: false }; }); if (m) { const g = m.js[m.venc].id; await (g === S.eu ? mover(-m.valor * 2) : creditar(g, m.valor * 2)); } }
// Quem criou nem chegou a jogar: cancela e devolve para os dois
async function semJogoP() { const m = PN.m, i = euP(m); let ok = false; await mexer('salas/' + m.id, x => { ok = x.st === 'pjo' && !x.ks.length && !x['h' + (1 - i)]; return ok ? { st: 'pca', pv: false, semjogo: true } : null; }); if (ok) { await mover(-m.valor); await creditar(m.js[1 - i].id, m.valor); } }
async function revancheP() {
  const m = PN.m; if (m.treino) return treinoP(); const id = m.id + 'r', o = m.js[1 - euP(m)].id; const d = (await db.doc('salas/' + id).get()).data();
  if (d?.st === 'pab' && d.jog0 !== S.eu) return entrarP(id, d.valor); if (d) throw new Error('A revanche já foi usada. Crie um desafio novo.'); if (!await criarP(m.valor, id, o)) await entrarP(id, m.valor);
}
function treinoP() { soltarP(); PN.criando = false; PN.id = 'treino'; chegouP({ id: 'treino' + Date.now(), treino: true, st: 'pjo', valor: 0, ini: rnd(2), js: [eleP(), { id: '', nome: 'Robô' }], ks: [], h0: '', h1: '', r0: '', r1: '' }); }

// Uma cobrança
function prontoP() { PN.z = -1; PN.trav = false; PN.t0 = Date.now(); PN.b0 = performance.now(); PN.an = null; }
const TEMPO = 15000;
async function travarP(z, q) {
  const m = PN.m, t = m.ks.length, i = euP(m); if (PN.trav || PN.an || m.st !== 'pjo') return; PN.trav = true; PN.z = z; const sal = [...crypto.getRandomValues(new Uint32Array(4))].map(x => x.toString(36)).join(''), str = `${z}|${q.toFixed(3)}|${sal}`; penSom('toque');
  if (m.treino) {
    await wait(350 + rnd(500)); const r = roboP(m), a = i === chutaP(m) ? [z, r.z, q] : [r.z, z, r.q], [u, v] = [Math.random(), Math.random()]; if (PN.m !== m) return; const ks = [...m.ks, { z: a[0], k: a[1], q: a[2], r: resolverP(a[0], a[1], a[2], u, v) }], n = { ...m, ks }, w = vencP(n); chegouP({ ...n, ...(w >= 0 ? { st: 'pfi', venc: w, pago: true } : {}) }); return;
  }
  PN.esc = { id: m.id, t, str }; try { localStorage.setItem('fb_pen', JSON.stringify(PN.esc)); } catch { }
  try { const h = await sha(str); await mexer('salas/' + m.id, x => x.st !== 'pjo' || x.ks.length !== t || x['h' + i] ? null : { ['h' + i]: h }); } catch (e) { console.warn(e); PN.trav = false; PN.t0 = Date.now(); avisoPn('Não deu para enviar. Escolha de novo.'); }
}
// Robô do treino: varia os cantos e às vezes adivinha o seu favorito
function roboP(m) { const seus = m.ks.map((k, t) => chutaP(m, t) === 0 ? k.z : -1).filter(x => x >= 0); const z = seus.length > 1 && Math.random() < .28 ? seus[rnd(seus.length)] : [0, 2, 3, 3, 5, 5, 1, 4][rnd(8)]; return { z, q: Math.max(0, Math.min(1, .5 + (Math.random() + Math.random() - 1) * .42)) }; }
async function andarP() {
  const m = PN.m; if (!m || m.treino || !S.eu || S.leitura) return; const i = euP(m), t = m.ks.length, o = PN.ocup; if (i < 0) return;
  if (m.st === 'pfi' && !m.pago && !o.pg) { o.pg = 1; pagarP(m.id).catch(console.warn).finally(() => setTimeout(() => o.pg = 0, 1500)); }
  if (m.st !== 'pjo') return;
  if (m.h0 && m.h1 && !m['r' + i] && PN.esc?.id === m.id && PN.esc.t === t && !o.rv) { o.rv = 1; const str = PN.esc.str; mexer('salas/' + m.id, x => x.ks.length === t && x.h0 && x.h1 && !x['r' + i] ? { ['r' + i]: str } : null).catch(console.warn).finally(() => setTimeout(() => o.rv = 0, 900)); }
  if (m.r0 && m.r1 && !o.rs && (i === chutaP(m) || Date.now() - PN.ult > 1800)) {
    o.rs = 1; try {
      const c = chutaP(m), R = [m.r0, m.r1], ok = [await sha(m.r0) === m.h0, await sha(m.r1) === m.h1], ch = lerEsc(R[c]), go = lerEsc(R[1 - c]), [u, v] = sorteP(await sha(m.r0 + m.r1)), r = !ok[c] ? 'fora' : !ok[1 - c] ? 'gol' : resolverP(ch.z, go.z, ch.q, u, v);
      await mexer('salas/' + m.id, x => { if (x.st !== 'pjo' || x.ks.length !== t || x.r0 !== m.r0 || x.r1 !== m.r1) return null; const ks = [...x.ks, { z: ch.z, k: go.z, q: ch.q, r }], w = vencP({ ...x, ks }); return { ks, h0: '', h1: '', r0: '', r1: '', ...(w >= 0 ? { st: 'pfi', venc: w } : {}) }; });
    } catch (e) { console.warn(e); } setTimeout(() => o.rs = 0, 700);
  }
}
const travado = m => PN.trav || !m.treino && !!m['h' + euP(m)];
const esperando = m => m.st === 'pjo' && !PN.an && PN.vis === m.ks.length;
const barraP = () => { const m = PN.m, v = m && m.ks.length >= 10 ? 720 : 900, x = ((performance.now() - PN.b0) / v) % 2; return x < 1 ? x : 2 - x; };
setInterval(() => {
  andarP(); if (S.aba !== 'penalti' || !PN.m) return; const m = PN.m;
  if (!PN.an && PN.vis < m.ks.length) { PN.an = { k: m.ks[PN.vis], n: PN.vis, t0: performance.now(), s: 0 }; penSom('apito'); }
  if (esperando(m) && !travado(m) && !m.treino && Date.now() - PN.t0 > TEMPO && !(document.hidden && !m.ks.length)) travarP(PN.z >= 0 ? PN.z : rnd(6), PN.z >= 0 && euP(m) === chutaP(m) ? barraP() : .3 + Math.random() * .4);
  if (m.st === 'pfi' && !m.treino && !PN.pararRev && PN.vis === m.ks.length) PN.pararRev = db.doc('salas/' + m.id + 'r').onSnapshot(s => { const d = s.data(); PN.rev = d?.st === 'pab' && d.jog0 !== S.eu ? d : null; penTick(); }, () => { });
  penTick();
}, 150);

// Sons
let pnCtx, ruido; function penSom(t) {
  if (!PN.som || S.aba !== 'penalti') return; try {
    pnCtx ||= new AudioContext(); const A = pnCtx, n = A.currentTime, tom = (a, b, d, v = .05, tp = 'sine', at = 0) => { const o = A.createOscillator(), g = A.createGain(); o.type = tp; o.frequency.setValueAtTime(a, n + at); o.frequency.exponentialRampToValueAtTime(b, n + at + d); g.gain.setValueAtTime(v, n + at); g.gain.exponentialRampToValueAtTime(.0008, n + at + d); o.connect(g).connect(A.destination); o.start(n + at); o.stop(n + at + d); };
    const torc = (f1, f2, d, v) => { if (!ruido) { ruido = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f1, n); f.frequency.linearRampToValueAtTime(f2, n + d); g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(v, n + d * .2); g.gain.exponentialRampToValueAtTime(.0008, n + d); s.connect(f).connect(g).connect(A.destination); s.start(n); s.stop(n + d); };
    if (t === 'toque') tom(520, 640, .07, .04, 'triangle'); if (t === 'apito') { tom(2300, 2250, .13, .025, 'square'); tom(2300, 2200, .3, .025, 'square', .17); } if (t === 'chute') { tom(170, 45, .16, .35); torc(900, 300, .12, .12); } if (t === 'gol') { torc(500, 1000, 1.9, .22); tom(523, 523, .15, .04, 'triangle'); tom(784, 784, .4, .04, 'triangle', .15); } if (t === 'defesa') { tom(120, 60, .15, .3); torc(700, 350, 1.2, .13); } if (t === 'fora') torc(600, 260, 1.3, .12); if (t === 'trave') { tom(900, 760, .5, .16, 'triangle'); torc(600, 300, 1.2, .12); } if (t === 'vitoria') [523, 659, 784, 1047].forEach((f, i) => tom(f, f, .35, .06, 'triangle', i * .13));
  } catch { }
}

// Tela
const RES = { gol: ['GOOOL!', 'g'], defesa: ['DEFENDEU!', 'd'], fora: ['PRA FORA!', 'f'], trave: ['NA TRAVE!', 'f'] };
function telaPen() {
  return `<div class="pnx" id="pen"><header><span class="bdupla">${btMenu}<button class="voltar" data-a="pnvolta" aria-label="Voltar">${IC.volta}</button></span><b class="pnn">Pênaltis<em> x1</em></b><span class="bsal mono"><b id="pnsal"></b></span><button class="red2" data-a="pnsom" id="pnsom" aria-label="Som"></button><button class="red2" data-a="pnajuda" aria-label="Como jogar">?</button></header>
  <div id="pnlob"><section class="pnhero"><div><h2>Um chuta, o outro defende</h2><p>5 cobranças para cada. Quem vence leva o dobro da aposta.</p></div><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 66V8H112V66" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="${[20, 32, 44, 56, 68, 80, 92, 104].map(x => `M${x} 11V58`).join('')}${[22, 34, 46, 58].map(y => `M11 ${y}H109`).join('')}" stroke="#ffffff55" stroke-width="1"/><circle cx="93" cy="26" r="9" fill="#fff"/><path d="m93 21 4.500 3.300-1.700 5.300h-5.600l-1.700-5.300Z" fill="#14202b"/></svg></section>
  <div id="pnconv"></div><section class="pncria" id="pncria"><button class="btn" data-a="pnnovo">Criar desafio</button><button class="btn esc" data-a="pntreino">Treinar contra o robô</button></section>
  <section class="painel pnform" id="pnform"><h3>Quanto vale?</h3><div class="chips">${[10, 50, 100, 500, 1000].map(n => `<button class="chip mono" data-a="pnval" data-v="${n}">R$ ${n.toLocaleString('pt-BR')}</button>`).join('')}</div><label class="rot" for="pnvalor">Outro valor (R$)</label><input id="pnvalor" class="cx am" data-i="pnvalor" inputmode="decimal" autocomplete="off"><div class="tkres"><span><small>Você aposta</small><b class="mono" id="pnv1"></b></span><i>→</i><span><small>O vencedor recebe</small><b class="mono vd" id="pnv2"></b></span></div><button class="btn" id="pnok" data-a="pncriar"></button><button class="btn esc" data-a="pncancela">Cancelar</button></section>
  <h3 class="tkcab">Desafios abertos</h3><div id="pnlist"></div></div>
  <div id="pnjog"><div class="pnplaca" id="pnplaca"></div><div class="pncampo"><canvas id="pncv"></canvas><div id="pnalvo">${ZN.map((n, i) => `<button data-a="pnz" data-v="${i}" aria-label="${n}"></button>`).join('')}</div><div class="pntxt" id="pntxt" role="status"></div><div id="pnfim"></div></div>
  <div class="pnctl"><p id="pnmsg" role="status"></p><div class="pnbar" id="pnbar"><i></i><span>fraco</span><span>perfeito</span><span>forte</span></div><button class="btn" id="pnbt" data-a="pnbt"></button></div></div><div id="pnmod"></div></div>`;
}
const corP = (m, i) => { const c = m.js.map(j => S.contas[j.id] ? avPub(S.contas[j.id]).cor : '#94a3b8'); return i === 1 && c[0] === c[1] ? c[0] === '#fb923c' ? '#22d3ee' : '#fb923c' : c[i]; };
const avPn = (m, i, cl = '') => m.js[i].id ? jav(m.js[i], cl) : `<span class="av ${cl}" style="--c:#94a3b8">🤖</span>`;
function penTick() {
  if (S.aba !== 'penalti' || !$('#pen') || !eu()) return; if (!PN.raf) PN.raf = requestAnimationFrame(desenhaP); const m = PN.m, sal = saldoVivo(), jogo = !!m; setT('pnsal', realC(sal)); setH('pnsom', PN.som ? '🔊' : '🔇'); $('#pen').classList.toggle('emj', jogo); $('#pnlob').hidden = jogo; $('#pnjog').hidden = !jogo;
  setH('pnmod', PN.ajuda ? `<div class="modal"><div class="painel"><h3>Como jogar<button class="limpar" data-a="pnajuda" aria-label="Fechar">${IC.x}</button></h3><ul><li><b>Na sua vez de chutar:</b> toque num canto do gol e depois em Chutar, parando a barra no verde.</li><li><b>Na vez de defender:</b> toque no canto onde o goleiro vai pular. Ele só pega bem no canto certo; no mesmo lado, em outra altura, pega às vezes.</li><li>Chute alto é mais difícil de defender, mas erra mais. Forte demais vai para fora; fraco o goleiro alcança.</li><li>São 5 cobranças para cada. Empatou, é morte súbita.</li><li>As duas escolhas ficam escondidas até os dois decidirem. Cada um tem 15 segundos.</li><li>Sair no meio perde a partida e a aposta.</li></ul></div></div>` : PN.sair ? `<div class="modal"><div class="painel c"><h3 class="c">Sair da partida?</h3><p>${m?.st === 'pab' ? 'O desafio é cancelado e sua aposta volta.' : 'Se sair agora, você perde a partida e a aposta.'}</p><button class="btn vermelho" data-a="pnsai">Sair mesmo</button><button class="btn esc" data-a="pnfica">Continuar jogando</button></div></div>` : '');
  if (!jogo) {
    const v = lerValor(PN.valor), c = PN.convite; $('#pncria').hidden = PN.criando || !!PN.id; $('#pnform').hidden = !PN.criando; const inp = $('#pnvalor'); if (document.activeElement !== inp && inp.value !== PN.valor) inp.value = PN.valor; setT('pnv1', cabeR(v)); setT('pnv2', cabeR(v * 2)); setT('pnok', v > sal ? 'Saldo fake insuficiente' : 'Criar desafio'); $('#pnok').disabled = !v || v > sal || !!PN.ocup.x; document.querySelectorAll('[data-a=pnval]').forEach(b => b.classList.toggle('amb', b.dataset.v * 100 === v));
    setH('pnconv', (pnMsg ? `<p class="aviso ruim" role="status">${esc(pnMsg)}</p>` : '') + (c ? `<section class="painel pnch"><div>${jav(c.js[0], 'm')}<span><b>${esc(c.js[0].nome)} te desafiou!</b><small>Aposta de ${real(c.valor)}. O vencedor leva ${real(c.valor * 2)}.</small></span></div><div class="par"><button class="btn" data-a="pnentra" data-v="${esc(c.id)}" data-k="${c.valor}" ${c.valor > sal || PN.ocup.x ? 'disabled' : ''}>${c.valor > sal ? 'Saldo insuficiente' : 'Aceitar'}</button><button class="btn esc" data-a="pnrecusa">Agora não</button></div></section>` : ''));
    const L = Object.values(PN.ab).filter(x => x.jog0 !== S.eu && x.st === 'pab').sort((a, b) => b.em - a.em); setH('pnlist', L.map(x => `<div class="pnit">${jav(x.js[0], 'm')}<span><b>${esc(x.js[0].nome)}</b><small>aposta <i class="mono am">${cabeR(x.valor)}</i> · leva <i class="mono vd">${cabeR(x.valor * 2)}</i></small></span><button class="btn" data-a="pnentra" data-v="${esc(x.id)}" data-k="${x.valor}" ${x.valor > sal || PN.ocup.x ? 'disabled' : ''}>${x.valor > sal ? 'Sem saldo' : 'Jogar'}</button></div>`).join('') || '<p class="tkvazio">Nenhum desafio aberto agora. Crie um e mande o link para um amigo.</p>'); return;
  }
  const i = euP(m), n = PN.vis, { g } = placarP(m, n), chuto = chutaP(m, n) === i, esp = esperando(m), tr = travado(m), P = [0, 1].map(q => m.ks.slice(0, n).filter((_, t) => chutaP(m, t) === q).map(k => k.r === 'gol'));
  const lado = q => { const l = P[q], ex = Math.max(0, l.length - 5), v = [...l.slice(ex)]; while (v.length < 5) v.push(null); return `<div class="pl ${m.st === 'pjo' && chutaP(m, n) === q ? 'vez' : ''}" style="--k:${corP(m, q)}">${avPn(m, q)}<span><b>${q === i ? 'Você' : esc(m.js[q].nome || 'Aguardando')}</b><i>${v.map(x => `<u class="${x === null ? '' : x ? 'ok' : 'no'}"></u>`).join('')}</i></span></div>`; };
  setH('pnplaca', `${lado(i)}<strong class="mono">${g[i]}<em>×</em>${g[1 - i]}</strong>${lado(1 - i)}`);
  const abre = m.st === 'pab', fim = m.st === 'pfi' && !PN.an && PN.vis === m.ks.length, resta = Math.max(0, Math.ceil((TEMPO - (Date.now() - PN.t0)) / 1000)), o = m.js[1 - i].nome;
  $('#pnalvo').hidden = !(esp && !tr); document.querySelectorAll('#pnalvo button').forEach((b, k) => b.classList.toggle('on', k === PN.z)); $('#pnalvo').classList.toggle('def', !chuto);
  const wo = esp && !m.treino && tr && !m['h' + (1 - i)] && Date.now() - PN.ult > (m.ks.length ? 32000 : 45000) || m.st === 'pjo' && !m.treino && m.h0 && m.h1 && m['r' + i] && !m['r' + (1 - i)] && Date.now() - PN.ult > 25000;
  setT('pnmsg', pnMsg || (abre ? m.para ? `Esperando ${o || 'seu amigo'} aceitar a revanche...` : 'Esperando alguém aceitar o desafio...' : PN.an ? '' : fim ? '' : wo ? `${o} não respondeu.` : tr ? m.treino ? '...' : `Pronto! Esperando ${o}...` : `${n >= 10 ? 'MORTE SÚBITA · ' : ''}${chuto ? PN.z < 0 ? 'Você chuta: escolha o canto' : 'Pare a barra no verde!' : PN.z < 0 ? 'Você é o goleiro: onde vai pular?' : 'Confirme o pulo'}${m.treino ? '' : ` · ${resta}s`}`));
  $('#pnbar').classList.toggle('ver', esp && !tr && chuto && PN.z >= 0); const bt = $('#pnbt'), t = abre ? 'Mandar link do desafio' : wo ? m.ks.length ? 'Vencer por abandono' : 'Cancelar e receber de volta' : esp && !tr ? chuto ? 'CHUTAR' : 'PULAR' : ''; if (bt.textContent !== t) bt.textContent = t; bt.classList.toggle('some', !t); bt.disabled = !abre && !wo && PN.z < 0;
  setH('pntxt', PN.an?.res ? `<b class="${RES[PN.an.k.r][1]}">${RES[PN.an.k.r][0]}</b><small>${{ perfeito: 'Chute perfeito', forte: 'Forte demais', fraco: 'Fraco demais', normal: '' }[forcaP(PN.an.k.q)]}</small>` : abre ? `<div class="pnesp">${avPn(m, 0, 'g')}<strong>VS</strong><span class="av g vazio2">?</span></div><small>Aposta de ${real(m.valor)}</small>` : '');
  if (fim && !PN.festa) { PN.festa = true; if (m.venc === i) { festaP(160); penSom('vitoria'); } }
  setH('pnfim', fim ? `<div class="pncard ${m.venc === i ? 'v' : ''}"><small>${m.saiu ? esc(m.saiu) + ' saiu da partida' : m.wo ? esc(m.wo) + ' abandonou' : m.ks.length > 10 ? 'Na morte súbita' : 'Fim das cobranças'}</small><h2>${m.venc === i ? 'Você venceu!' : 'Você perdeu'}</h2><strong class="mono">${g[i]} × ${g[1 - i]}</strong>${m.treino ? '<p>Treino, sem aposta.</p>' : `<p class="mono ${m.venc === i ? 'vd' : 'vm'}">${m.venc === i ? '+' + cabeR(m.valor * 2) : '-' + cabeR(m.valor)}</p>`}<button class="btn" data-a="pnrev" ${PN.ocup.x || !m.treino && m.valor > sal ? 'disabled' : ''}>${m.treino ? 'Jogar de novo' : PN.rev ? 'Aceitar revanche' : 'Pedir revanche'}</button><button class="btn esc" data-a="pnlobby">Voltar aos desafios</button></div>` : '');
}
function festaP(n) { for (let i = 0; i < n; i++) PN.conf.push({ x: Math.random(), y: -.1 - Math.random() * .5, vx: (Math.random() - .5) * .15, vy: .25 + Math.random() * .35, r: Math.random() * 6, w: 4 + Math.random() * 5, c: ['#a3e635', '#facc15', '#38bdf8', '#f472b6', '#fff'][rnd(5)] }); PN.conf = PN.conf.slice(-240); }

// Desenho: estádio, gol com rede, goleiro e batedor articulados
const mix = (a, b, t) => a + (b - a) * t, lim01 = t => Math.max(0, Math.min(1, t)), suave = t => (t = lim01(t), t * t * (3 - 2 * t)), sai = t => 1 - (1 - lim01(t)) ** 2.4;
const POSE = (() => { const p = (hip, chest, head, lk, lf, rk, rf, le, lh, re, rh) => ({ hip, chest, head, lk, lf, rk, rf, le, lh, re, rh }); return {
  pronto: p([0, -39], [0, -66], [0, -84], [-13, -22], [-16, 0], [13, -22], [16, 0], [-21, -55], [-29, -42], [21, -55], [29, -42]), pula: p([0, -46], [0, -73], [0, -90], [-6, -24], [-11, -3], [8, -31], [3, -12], [-10, -94], [-6, -114], [10, -93], [7, -115]), alto: p([0, -46], [0, -73], [0, -91], [-6, -23], [-7, 0], [6, -23], [7, 0], [-11, -94], [-6, -113], [11, -94], [6, -113]), baixo: p([0, -26], [0, -49], [0, -66], [-18, -20], [-14, 0], [18, -20], [14, 0], [-13, -35], [-6, -20], [13, -35], [6, -20]),
  parado: p([0, -43], [0, -70], [0, -88], [-6, -22], [-7, 0], [6, -22], [7, 0], [-15, -56], [-16, -40], [15, -56], [16, -40]), c1: p([0, -43], [0, -70], [0, -88], [-7, -27], [-8, -13], [6, -21], [8, 3], [-16, -58], [-12, -46], [17, -60], [21, -47]), c2: p([0, -43], [0, -70], [0, -88], [-6, -21], [-8, 3], [7, -27], [8, -13], [-17, -60], [-21, -47], [16, -58], [12, -46]), arma: p([-2, -42], [-6, -68], [-7, -86], [-8, -21], [-8, 0], [12, -24], [25, -9], [-24, -66], [-37, -60], [13, -58], [23, -48]), chuta: p([0, -44], [-4, -70], [-3, -88], [-7, -22], [-8, 0], [6, -32], [-3, -27], [-21, -58], [-33, -51], [15, -62], [28, -68]), festa: p([0, -43], [0, -70], [0, -88], [-7, -22], [-10, 0], [7, -22], [10, 0], [-19, -84], [-25, -104], [19, -84], [25, -104]) }; })();
const mixPose = (a, b, t) => { const o = {}; for (const k in a) o[k] = [mix(a[k][0], b[k][0], t), mix(a[k][1], b[k][1], t)]; return o; };
const escura = (h, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
function bonecoP(g, x, y, s, p, { cor, costas, luva, rot = 0, num = '', calcao = '#f8fafc', pele = '#c98f63' }) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round'; const om = '#0b1220', L = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const oE = [p.chest[0] - 9, p.chest[1] + 1], oD = [p.chest[0] + 9, p.chest[1] + 1], qE = [p.hip[0] - 5, p.hip[1]], qD = [p.hip[0] + 5, p.hip[1]], meia = escura(cor, .8), mg = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const perna = (q, k, f) => { L([q, k, f], 11, om); L([q, k], 8.5, pele); L([q, mg(q, k, .55)], 10, calcao); L([mg(k, f, .25), f], 7.6, meia); L([k, mg(k, f, .22)], 7.2, pele); const d = f[0] >= q[0] ? 1 : -1; g.fillStyle = om; g.beginPath(); g.ellipse(f[0] + d * (costas ? 0 : 1.5), f[1] + 1, 6, 4.200, 0, 0, 7); g.fill(); };
  const braco = (q, e, h) => { L([q, e, h], 9, om); L([e, h], 5.800, pele); L([q, mg(q, e, .9)], 7.6, cor); if (luva) { L([mg(e, h, .5), h], 6.600, cor); g.fillStyle = om; g.beginPath(); g.arc(h[0], h[1], 6.600, 0, 7); g.fill(); g.fillStyle = '#fdfdfd'; g.beginPath(); g.arc(h[0], h[1], 5.300, 0, 7); g.fill(); g.fillStyle = '#a3e635'; g.beginPath(); g.arc(h[0], h[1], 2.400, 0, 7); g.fill(); } else { g.fillStyle = pele; g.beginPath(); g.arc(h[0], h[1], 3.300, 0, 7); g.fill(); } };
  perna(qE, p.lk, p.lf); perna(qD, p.rk, p.rf); if (!costas) { /* braços na frente */ } else { braco(oE, p.le, p.lh); braco(oD, p.re, p.rh); }
  const T = new Path2D(); T.moveTo(p.chest[0] - 11, p.chest[1] - 3); T.quadraticCurveTo(p.chest[0], p.chest[1] - 8, p.chest[0] + 11, p.chest[1] - 3); T.lineTo(p.hip[0] + 8.5, p.hip[1] + 2); T.lineTo(p.hip[0] - 8.5, p.hip[1] + 2); T.closePath(); g.strokeStyle = om; g.lineWidth = 4; g.stroke(T); const G = g.createLinearGradient(-12, 0, 12, 0); G.addColorStop(0, cor); G.addColorStop(1, escura(cor, .72)); g.fillStyle = G; g.fill(T); L([[p.hip[0] - 7, p.hip[1] + 2], [p.hip[0] + 7, p.hip[1] + 2]], 5, calcao);
  if (num) { g.save(); const my = (p.chest[1] + p.hip[1]) / 2; g.translate((p.chest[0] + p.hip[0]) / 2, my + 3); g.fillStyle = '#fff'; g.strokeStyle = '#0008'; g.lineWidth = 1.5; g.font = '900 15px Archivo,sans-serif'; g.textAlign = 'center'; g.strokeText(num, 0, 0); g.fillText(num, 0, 0); g.restore(); }
  L([p.chest, p.head], 6, pele); g.fillStyle = om; g.beginPath(); g.arc(p.head[0], p.head[1], 9.800, 0, 7); g.fill(); g.fillStyle = pele; g.beginPath(); g.arc(p.head[0], p.head[1], 8.400, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); if (costas) g.arc(p.head[0], p.head[1] - .8, 8.300, Math.PI * .92, Math.PI * 2.080); else { g.arc(p.head[0], p.head[1] - .5, 8.400, Math.PI * 1.050, Math.PI * 1.950); } g.closePath(); g.fill(); if (costas) { g.beginPath(); g.arc(p.head[0], p.head[1] - 1, 8, 0, 7); g.fill(); } else { g.fillStyle = '#1b1b1b'; for (const d of [-3, 3]) { g.beginPath(); g.arc(p.head[0] + d, p.head[1] + 1, 1.150, 0, 7); g.fill(); } }
  if (!costas) { braco(oE, p.le, p.lh); braco(oD, p.re, p.rh); } g.restore();
}
function bolaP(g, x, y, r, a) { g.save(); g.translate(x, y); const G = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); G.addColorStop(0, '#fff'); G.addColorStop(.7, '#e8edf2'); G.addColorStop(1, '#9aa6b2'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.clip(); g.rotate(a); g.fillStyle = '#17212c'; const pent = (cx, cy, q, o) => { g.beginPath(); for (let i = 0; i < 5; i++) { const t = o + i * Math.PI * .4; g.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); } g.fill(); }; pent(0, 0, r * .36, 0); for (let i = 0; i < 5; i++) { const t = i * Math.PI * .4; pent(Math.cos(t) * r * .92, Math.sin(t) * r * .92, r * .32, t + Math.PI); g.strokeStyle = '#17212c80'; g.lineWidth = r * .07; g.beginPath(); g.moveTo(Math.cos(t) * r * .34, Math.sin(t) * r * .34); g.lineTo(Math.cos(t) * r * .62, Math.sin(t) * r * .62); g.stroke(); } g.restore(); }
let fundoP; function estadio(W, H, s, cx, gy, by, d) {
  if (fundoP && fundoP.k === [W, H, d].join()) return fundoP.c; const c = document.createElement('canvas'); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d); const hz = gy - 34 * s; let G = g.createLinearGradient(0, 0, 0, hz); G.addColorStop(0, '#0a1734'); G.addColorStop(1, '#274a86'); g.fillStyle = G; g.fillRect(0, 0, W, hz + 2);
  let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, topo = Math.max(0, hz - 235 * s); // arquibancada
  for (let y = topo; y < hz - 24 * s; y += 8.500 * s) { const q = (y - topo) / (hz - topo); g.fillStyle = `rgba(9,18,38,${.55 + q * .3})`; g.fillRect(0, y, W, 8.500 * s); for (let x = R() * 7 * s; x < W; x += 7.200 * s) { if (R() < .1) continue; const k = ['#8fa6c9', '#c7d3e6', '#a3e635', '#e2b93b', '#6f86ad', '#d96b6b', '#4f6690', '#4f6690'][Math.floor(R() * 8)]; g.globalAlpha = .45 + q * .45; g.fillStyle = k; g.beginPath(); g.arc(x, y + 5 * s, 2.700 * s, 0, 7); g.fill(); g.fillRect(x - 2.800 * s, y + 6.500 * s, 5.600 * s, 3 * s); } g.globalAlpha = 1; }
  for (const x of [W * .1, W * .9]) { const L = g.createRadialGradient(x, topo + 8 * s, 0, x, topo + 8 * s, 190 * s); L.addColorStop(0, '#eaf6ffb0'); L.addColorStop(.12, '#cfe6ff50'); L.addColorStop(1, '#cfe6ff00'); g.fillStyle = L; g.fillRect(0, 0, W, hz); g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(x + (i % 4 - 1.500) * 9 * s, topo + 3 * s + (i > 3 ? 9 * s : 0), 3 * s, 0, 7); g.fill(); } }
  g.fillStyle = '#0a1222'; g.fillRect(0, hz - 24 * s, W, 26 * s); g.font = `900 italic ${14 * s}px Archivo,sans-serif`; g.textBaseline = 'middle'; for (let x = -20 * s, i = 0; x < W; x += 96 * s, i++) { g.fillStyle = i % 2 ? '#a3e635' : '#12203c'; g.fillRect(x, hz - 23 * s, 94 * s, 23 * s); g.fillStyle = i % 2 ? '#0b1f05' : '#fff'; g.fillText(i % 2 ? 'FakeBet' : 'só de mentira', x + (i % 2 ? 18 : 5) * s, hz - 11 * s, 86 * s); }
  G = g.createLinearGradient(0, hz, 0, H); G.addColorStop(0, '#1c6b33'); G.addColorStop(.5, '#2a8a43'); G.addColorStop(1, '#1f7437'); g.fillStyle = G; g.fillRect(0, hz, W, H - hz); let y = hz, h = 9 * s; for (let i = 0; y < H; i++) { if (i % 2) { g.fillStyle = '#ffffff0e'; g.fillRect(0, y, W, h); } y += h; h *= 1.340; }
  g.strokeStyle = '#ffffffd0'; g.lineWidth = 2.600 * s; g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke(); const tr = (a, b, e) => { g.beginPath(); g.moveTo(cx - a * s, gy); g.lineTo(cx - b * s, e); g.lineTo(cx + b * s, e); g.lineTo(cx + a * s, gy); g.stroke(); }; tr(196, 232, gy + 44 * s); g.lineWidth = 3.400 * s; tr(300, 460, by + 62 * s); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, by + 12 * s, 9 * s, 3.500 * s, 0, 0, 7); g.fill();
  G = g.createRadialGradient(cx, (gy + by) / 2, 60 * s, cx, (gy + by) / 2, Math.max(W, H) * .75); G.addColorStop(0, '#0000'); G.addColorStop(1, '#0005'); g.fillStyle = G; g.fillRect(0, 0, W, H); fundoP = { k: [W, H, d].join(), c }; return c;
}
const ALVO = z => [[-112, 0, 112][z % 3], z < 3 ? -98 : -22];
function desenhaP() {
  const c = $('#pncv'); if (S.aba !== 'penalti' || !c || !PN.m) return PN.raf = 0; PN.raf = requestAnimationFrame(desenhaP); const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); fundoP = null; }
  const g = c.getContext('2d'), m = PN.m, ag = performance.now(), s = Math.min(W / 372, H / 400), cx = W / 2, by = H - 52 * s, gy = by - 168 * s, GX = 150, GY = 126; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(estadio(W, H, s, cx, gy, by, d), 0, 0, W, H);
  if (PN.geo !== W + 'x' + H) { PN.geo = W + 'x' + H; const a = $('#pnalvo').style; a.left = cx - GX * s + 'px'; a.top = gy - GY * s + 'px'; a.width = GX * 2 * s + 'px'; a.height = GY * s + 'px'; }
  for (let i = 0; i < 3; i++) if (Math.random() < .05) { g.fillStyle = '#ffffffd0'; g.beginPath(); g.arc(Math.random() * W, gy - (70 + Math.random() * 160) * s, 2.400 * s, 0, 7); g.fill(); }
  // tempo da jogada
  const A = PN.an, el = A ? ag - A.t0 : 0, COR = 850, K = A?.k, f = K && forcaP(K.q), VOO = K ? { perfeito: 400, normal: 480, fraco: 680, forte: 370 }[f] : 1, tv = A ? (el - COR) / VOO : -1, dep = A ? el - COR - VOO : -1;
  if (A) { if (A.s < 1 && el > COR) { A.s = 1; penSom('chute'); } if (A.s < 2 && dep > 0) { A.s = 2; penSom(K.r); if (K.r !== 'fora') navigator.vibrate?.(K.r === 'gol' ? 60 : 25); const meu = (chutaP(m, A.n) === euP(m)) === (K.r === 'gol'); if (meu) festaP(50); } if (!A.res && dep > 60) { A.res = true; penTick(); } if (dep > 2100) { PN.vis = A.n + 1; prontoP(); penTick(); } }
  let alvo = K && ALVO(K.z), bx = 0, bye = 168, br = 15, bz = 0, noGol = false, rede = 0; // posição da bola em unidades do gol
  if (K) {
    if (K.r === 'fora') alvo = K.z < 3 ? [alvo[0] * 1.050 + 14, -172] : [alvo[0] ? Math.sign(alvo[0]) * 186 : 178, -26]; if (K.r === 'trave') alvo = K.z % 3 === 1 ? [6, -GY] : [Math.sign(alvo[0]) * GX, K.z < 3 ? -96 : -34]; const t = lim01(tv);
    if (tv > 0) { const e = 1 - (1 - t) ** 1.300, arco = Math.sin(Math.PI * t) * (K.z < 3 ? 22 : 7); bx = alvo[0] * e; bye = mix(168, 0, e) + alvo[1] * e - arco; br = mix(15, 8.800, e); bz = t; }
    if (dep > 0) { const u = dep / 1000; if (K.r === 'gol') { noGol = true; const q = lim01(u / .16), cai = lim01((u - .16) / .5); bx = alvo[0] * (1 - .05 * q); bye = mix(alvo[1] - 5 * q, -12, cai * cai); br = 8; rede = Math.exp(-u * 3.200) * Math.cos(u * 16) * (u < .1 ? u / .1 : 1); } else if (K.r === 'fora') { bx = alvo[0] * (1 + u * .5); bye = alvo[1] - u * 60 + u * u * 160; br = Math.max(4.500, 8.800 - u * 5); noGol = true; if (u > .8) br = 0; } else if (K.r === 'trave') { bx = alvo[0] * (1 - u * .35) + (alvo[0] < 10 && alvo[0] > 0 ? u * 60 : 0); bye = Math.min(60 * Math.min(1, u * 1.200), alvo[1] + u * u * 330 + u * 30); br = 8.800 + Math.min(4, u * 5); } else if (K.z % 3 === 1) { bye = mix(alvo[1], alvo[1] + 14, lim01(u * 3)); bx = alvo[0]; } else { const l = Math.sign(alvo[0]); bx = alvo[0] + l * u * 95; bye = Math.min(-8 + u * 12, alvo[1] - 26 * Math.sin(Math.min(Math.PI, u * 5)) + u * u * 260); br = 8.800; } }
  }
  const X = v => cx + v * s, Y = v => gy + v * s;
  // rede
  const TX = 128, TT = -GY + 13, TB = -15; g.lineWidth = 1 * s; g.strokeStyle = '#ffffff66'; const pt = (u, v) => { let x = mix(-TX, TX, u), y = mix(TT, TB, v); if (rede && alvo) { const q = Math.exp(-((x - alvo[0] * .9) ** 2 + (y - alvo[1]) ** 2) / 1500) * rede; x += (x - cx * 0) * .03 * q + Math.sign(alvo[0]) * 5 * q; y -= 15 * q; } return [X(x), Y(y)]; };
  g.fillStyle = '#0a132470'; g.beginPath(); g.moveTo(X(-GX), Y(-GY)); g.lineTo(X(GX), Y(-GY)); g.lineTo(X(GX), Y(0)); g.lineTo(X(-GX), Y(0)); g.fill(); g.beginPath(); for (let i = 0; i <= 26; i++) for (let j = 0; j <= 12; j++) { const p = pt(i / 26, j / 12); j ? g.lineTo(...p) : g.moveTo(...p); } for (let j = 0; j <= 12; j++) for (let i = 0; i <= 26; i++) { const p = pt(i / 26, j / 12); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
  g.strokeStyle = '#ffffff48'; g.beginPath(); for (let i = 0; i <= 26; i++) { g.moveTo(...pt(i / 26, 0)); g.lineTo(X(mix(-GX, GX, i / 26)), Y(-GY)); } for (const l of [-1, 1]) for (let j = 0; j <= 10; j++) { g.moveTo(...pt(l < 0 ? 0 : 1, j / 10)); g.lineTo(X(l * GX), Y(mix(-GY, 0, j / 10))); } for (const l of [-1, 1]) for (const q of [.33, .66]) { g.moveTo(X(l * mix(GX, TX, q)), Y(mix(-GY, TT, q))); g.lineTo(X(l * mix(GX, TX, q)), Y(mix(0, TB, q))); } g.stroke();
  const sombra = (x, y, w, a = .35) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(X(x), Y(y), w * s, w * .24 * s, 0, 0, 7); g.fill(); }, gira = bz * 9 + Math.max(0, dep) * .004, bola = () => { if (br > 0) bolaP(g, X(bx), Y(bye), br * s, gira); };
  if (noGol) { if (K.r === 'gol') sombra(bx, -4, 8, .3); bola(); }
  g.lineCap = 'round'; const trv = () => { g.beginPath(); g.moveTo(X(-GX), Y(1)); g.lineTo(X(-GX), Y(-GY)); g.lineTo(X(GX), Y(-GY)); g.lineTo(X(GX), Y(1)); }; g.lineJoin = 'round'; trv(); g.strokeStyle = '#00000060'; g.lineWidth = 9 * s; g.stroke(); trv(); g.strokeStyle = '#f8fafc'; g.lineWidth = 6.500 * s; g.stroke(); g.strokeStyle = '#cbd5e1'; g.lineWidth = 1.600 * s; g.stroke();
  // goleiro
  const quemC = chutaP(m, A ? A.n : PN.vis), cg = corP(m, 1 - quemC), cb = corP(m, quemC); let pose = POSE.pronto, kx = Math.sin(ag / 520) * 7, ky = -Math.abs(Math.sin(ag / 210)) * 2.500, rot = 0;
  if (K) {
    const kz = K.r === 'defesa' ? K.z : K.k, lado = kz % 3 - 1, T = K.r === 'defesa' ? alvo : ALVO(kz), u = sai((el - COR + 70) / (Math.min(VOO, 520) + 50)), cai = suave((dep - 60) / 420); kx = mix(kx, 0, lim01(el / 400)); ky *= 1 - lim01(el / 500);
    if (lado) { const alto = T[1] < -60, th = lado * (alto ? 62 : 84) * Math.PI / 180, fx0 = T[0] - Math.sin(th) * 114, fy0 = T[1] + Math.cos(th) * 114; pose = mixPose(POSE.pronto, POSE.pula, u); rot = mix(th * u, lado * 88 * Math.PI / 180, cai); kx = mix(mix(kx, fx0, u), fx0 + lado * 6, cai); ky = mix(mix(ky, fy0, u) - Math.sin(Math.PI * u) * 5, -9, cai); }
    else { const alto = kz < 3; pose = mixPose(POSE.pronto, alto ? POSE.alto : POSE.baixo, u); if (alto) ky = -Math.sin(Math.PI * lim01(u * .5 + Math.max(0, dep) / 700)) * 10; if (K.r === 'defesa' && dep > 0) pose = mixPose(pose, POSE.baixo, 0); }
  }
  sombra(kx + Math.sin(rot) * 45, 1, 24 + Math.abs(Math.sin(rot)) * 26, .4); bonecoP(g, X(kx), Y(ky), s * 1.050, pose, { cor: cg, luva: true, rot, calcao: '#1e293b' });
  // mira
  if (!A && PN.z >= 0 && esperando(m)) { const [ax, ay] = ALVO(PN.z), chuto = quemC === euP(m), r = (15 + Math.sin(ag / 160) * 1.500) * s; g.strokeStyle = chuto ? '#facc15' : '#38bdf8'; g.lineWidth = 3 * s; g.beginPath(); g.arc(X(ax), Y(ay), r, 0, 7); g.stroke(); g.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(X(ax) + a * r * .55, Y(ay) + b * r * .55); g.lineTo(X(ax) + a * r * 1.450, Y(ay) + b * r * 1.450); } g.stroke(); }
  // bola e rastro
  if (!noGol) { if (bz > .05 && bz < 1) for (let i = 5; i > 0; i--) { const q = Math.max(0, bz - i * .045), e = 1 - (1 - q) ** 1.300; g.globalAlpha = .13 * (1 - i / 7); g.fillStyle = f === 'perfeito' ? '#facc15' : '#fff'; g.beginPath(); g.arc(X(alvo[0] * e), Y(mix(168, 0, e) + alvo[1] * e - Math.sin(Math.PI * q) * (K.z < 3 ? 22 : 7)), mix(15, 8.800, e) * s, 0, 7); g.fill(); } g.globalAlpha = 1; sombra(bx, K && bz > 0 ? Math.min(180, mix(181, 4, lim01(tv))) : 181, br * .95, .4); bola(); }
  // batedor
  { let sx, sy, ps, tam; const chega = suave(el / COR); if (!A) { sx = -66; sy = 208; ps = mixPose(POSE.parado, POSE.c1, (Math.sin(ag / 420) + 1) * .05); } else if (el < COR) { sx = mix(-66, -23, chega); sy = mix(208, 184, chega); const fz = el / 105, q = fz % 2 < 1 ? fz % 1 : 1 - fz % 1; ps = mixPose(POSE.c1, POSE.c2, suave(q)); if (el > COR - 190) ps = mixPose(ps, POSE.arma, suave((el - COR + 190) / 150)); } else { sx = -23; sy = 184; ps = mixPose(POSE.arma, POSE.chuta, sai((el - COR + 20) / 90)); if (dep > -150) ps = mixPose(ps, POSE.parado, suave((dep + 150) / 350)); if (dep > 250 && K.r === 'gol') ps = mixPose(POSE.parado, POSE.festa, suave((dep - 250) / 250)); if (dep > 250 && K.r === 'gol') sy -= Math.abs(Math.sin(dep / 170)) * 7; } tam = 1.520; g.globalAlpha = 1; sombra(sx, 209 * 0 + sy + 1, 25, .4); bonecoP(g, X(sx), Y(sy), s * tam, ps, { cor: cb, costas: true, num: quemC === euP(m) ? '10' : '9' }); }
  // confete
  const dt = Math.min(50, ag - (PN.ag || ag)) / 1000; PN.ag = ag; PN.conf = PN.conf.filter(p => p.y < 1.1); for (const p of PN.conf) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 5; g.save(); g.translate(p.x * W, p.y * H); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2 * Math.abs(Math.cos(p.r))); g.restore(); }
  const bi = $('#pnbar i'); if (bi && $('#pnbar').classList.contains('ver')) bi.style.left = barraP() * 100 + '%';
}

// Convite por link
function lerConvite() { if (!location.hash.startsWith('#penalti=')) return; const id = decodeURIComponent(location.hash.slice(9)).replace(/[^\w-]/g, '').slice(0, 60); history.replaceState(null, '', location.pathname + location.search); if (id) PN.pedido = id; }
function abrirConvite() { if (!PN.pedido || !S.eu) return; S.aba = 'penalti'; PN.quem = null; render(); }
addEventListener('hashchange', () => { lerConvite(); abrirConvite(); }); lerConvite();
async function chamarP() {
  const url = location.origin + location.pathname + '#penalti=' + PN.m.id, text = `⚽ Te desafio nos pênaltis do FakeBet valendo ${real(PN.m.valor)}! Entra aí:`; if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ title: 'Desafio de pênaltis', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); avisoPn('Link copiado! É só colar na conversa.'); } catch { avisoPn(url); }
}
const A_PN = {
  pnvolta: () => { const m = PN.m; if (!m) return PN.criando ? void (PN.criando = false) : irAba('futebol'); if (m.treino || m.st === 'pfi') soltarP(); else PN.sair = true; }, pnsom: () => PN.som = !PN.som, pnajuda: () => PN.ajuda = !PN.ajuda, pnnovo: () => PN.criando = true, pncancela: () => PN.criando = false, pnval: v => PN.valor = v, pntreino: treinoP, pnrecusa: () => PN.convite = null,
  pncriar: () => tentaP(() => criarP(lerValor(PN.valor), 'pen_' + novoId())), pnentra: (v, k) => tentaP(() => entrarP(v, +k)), pnsai: () => tentaP(sairP), pnfica: () => PN.sair = false, pnlobby: soltarP, pnrev: () => tentaP(async () => revancheP()),
  pnz: v => { if (!PN.m || !esperando(PN.m) || travado(PN.m)) return; if (PN.z < 0) PN.b0 = performance.now(); PN.z = +v; penSom('toque'); },
  pnbt: () => { const m = PN.m; if (!m) return; if (m.st === 'pab') return chamarP(); if (esperando(m) && !travado(m)) { if (PN.z >= 0) travarP(PN.z, euP(m) === chutaP(m) ? barraP() : .5); return; } if ($('#pnbt').textContent.startsWith('Cancelar')) return void tentaP(semJogoP); if ($('#pnbt').textContent.startsWith('Vencer')) tentaP(async () => { const i = euP(m); await mexer('salas/' + m.id, x => x.st === 'pjo' && x.ks.length === m.ks.length && (x['h' + i] && !x['h' + (1 - i)] || x['r' + i] && !x['r' + (1 - i)]) ? { st: 'pfi', venc: i, wo: x.js[1 - i].nome } : null); }); }
};
const C_PN = { pnvalor: v => { PN.valor = v; penTick(); } };

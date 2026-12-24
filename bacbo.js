// Bac Bo: rodada de 30 s igual para todo mundo (15 s de apostas com os dados tremendo, eles param um a um, resultado)
const FICHAS = [[1, '1', '#d4d9de', '#111'], [5, '5', '#dc4a41'], [10, '10', '#3b82f6'], [25, '25', '#1fae74'], [50, '50', '#f07a22'], [100, '100', '#8b3fe0'], [250, '250', '#e2559a'], [500, '500', '#22ab98'], [1000, '1K', '#e0b521', '#111'], [2500, '2,5K', '#7c3aed'], [5000, '5K', '#8a4513'], [10000, '10K', '#3f3a9c'], [25000, '25K', '#c026d3'], [50000, '50K', '#f59e0b', '#111'], [100000, '100K', '#18181b', '#facc15'], [500000, '500K', '#e11d48'], [1000000, '1M', '#4a94a8'], [5000000, '5M', '#0f766e'], [10000000, '10M', '#a16207'], [50000000, '50M', '#9333ea'], [100000000, '100M', '#0369a1'], [500000000, '500M', '#be123c'], [1000000000, '1B', '#111827', '#fde047']];
const PAGA = t => t === 2 || t === 12 ? 88 : t === 3 || t === 11 ? 25 : t === 4 || t === 10 ? 10 : t === 5 || t === 9 ? 6 : 4;
const AREA = { j: 'Jogador', b: 'Banca', e: 'Empate' };
const ZERO = () => ({ j: 0, b: 0, e: 0 });
const BB = { ficha: 10, menu: false, hist: false, confirma: false, regras: false, pend: ZERO(), rod: 0, abrindo: 0, tot: ZERO(), ant: null, pilha: [], dev: 0 };
const FECHA = 15, FIM = 21.6, PARA = [17, 18.3, 19.8, 21.3];
const rodadaAgora = () => Math.floor(Date.now() / 30000);
const segundo = () => (Date.now() % 30000) / 1000;
const horaRod = r => dataHora(r * 30000, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const apRod = r => Object.values(S.bacap).filter(a => a.r === r);
const oculto = a => a.conta !== S.eu && S.contas[a.conta]?.adm;
const totAp = a => (a?.j || 0) + (a?.b || 0) + (a?.e || 0);
const temAp = p => p.j || p.b || p.e;
// Ordem em que os dados param: 1º do Jogador, 1º da Banca, depois o 2º de quem está na frente (empatado, o do Jogador)
const paraEm = d => d[2] > d[0] ? [PARA[0], PARA[3], PARA[1], PARA[2]] : [PARA[0], PARA[2], PARA[1], PARA[3]];

function virada(r) { if (BB.rod === r) return; if (temAp(BB.tot)) BB.ant = BB.tot; const a = S.bacap[r + '_' + S.eu]; Object.assign(BB, { rod: r, pend: ZERO(), pilha: [], tot: a ? { j: a.j, b: a.b, e: a.e } : ZERO() }); }
const saldoBac = () => saldoVivo() - totAp(BB.pend) + BB.dev;
function somarBac(d, guarda = true) {
  const r = rodadaAgora(); if (S.leitura) return avisar('Você só pode ver. Peça ao dono permissão de edição para jogar.', 'ruim');
  if (segundo() >= FECHA - .4) return bacAviso('Apostas encerradas. Espere a próxima rodada.'); virada(r);
  if (totAp(d) > saldoBac()) return bacAviso('Saldo fake insuficiente.');
  for (const k in d) { BB.pend[k] += d[k]; BB.tot[k] += d[k]; } if (guarda) BB.pilha.push(d); bacTick(); clearTimeout(BB.t); BB.t = setTimeout(enviarBac, 450);
}
const apostarBac = area => somarBac({ ...ZERO(), [area]: BB.ficha * 100 });
const menos = d => ({ j: -d.j, b: -d.b, e: -d.e });
function desfazerBac() { virada(rodadaAgora()); const d = BB.pilha.at(-1); if (!d) return; const n = BB.pilha.length; somarBac(menos(d), false); if (segundo() < FECHA - .4 && BB.pilha.length === n) BB.pilha.pop(); bacTick(); }
function limparBac() { virada(rodadaAgora()); if (!temAp(BB.tot) || segundo() >= FECHA - .4) return; somarBac(menos(BB.tot), false); BB.pilha = []; bacTick(); }
function repetirBac() { virada(rodadaAgora()); if (temAp(BB.tot)) somarBac({ ...BB.tot }); else if (BB.ant) somarBac({ ...BB.ant }); }
async function enviarBac() {
  const p = BB.pend, r = BB.rod, t = totAp(p), id = r + '_' + S.eu, c = eu(); if (!temAp(p) || BB.enviando) return; BB.enviando = true; BB.voo = { ...p, r }; BB.pend = ZERO(); if (t < 0) BB.dev = -t;
  const a = S.bacap[id];
  try {
    if (t > 0) await mover(t);
    const n = { r, conta: c.id, nome: c.nome, avatar: c.avatar, cor: c.cor, j: (a?.j || 0) + p.j, b: (a?.b || 0) + p.b, e: (a?.e || 0) + p.e, ab: true }; S.bacap[id] = { id, ...n }; BB.voo = null;
    try { await db.doc('bacap/' + id).set(n); } catch (e) { if (a) S.bacap[id] = a; else delete S.bacap[id]; if (t > 0) await mover(-t); throw e; }
    if (t < 0) { BB.dev = 0; await mover(t); }
  } catch (e) { for (const k in p) BB.tot[k] = S.bacap[id]?.[k] || 0; BB.pilha = []; bacAviso(e.code ? 'Não deu para salvar a aposta.' : e.message); }
  BB.voo = null; BB.dev = 0; BB.enviando = false; if (temAp(BB.pend)) enviarBac(); bacTick();
}
let bmsg = ''; function bacAviso(t) { bmsg = t; bacTick(); clearTimeout(BB.m); BB.m = setTimeout(() => { bmsg = ''; bacTick(); }, 2500); }
// Sorteia toda rodada com alguém na mesa; o primeiro navegador a abrir grava para todos
async function sortearBac(r) {
  if (BB.abrindo === r || S.bacrod[r] || S.leitura) return; BB.abrindo = r;
  try { const d = [0, 0, 0, 0].map(() => 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 6), x = await criarSe('bacrod/' + r, { r, d }); S.bacrod[r] = { id: String(r), ...x.d }; if (x.novo && rnd(25) === 0) podarBac(); } catch (e) { console.warn(e); BB.abrindo = 0; }
}
// Guarda só as rodadas do último dia, para o banco não crescer sem parar
async function podarBac() { const s = await db.collection('bacrod').orderBy('r').limit(60).get(); for (const d of s.docs) if (d.data().r < rodadaAgora() - 2880) await db.doc('bacrod/' + d.id).delete(); }
const pagando = new Set();
async function pagarBac() {
  if (S.leitura || !S.eu) return;
  for (const a of Object.values(S.bacap)) {
    if (a.pago !== undefined || pagando.has(a.id)) continue; const agora = rodadaAgora(); if (a.r > agora || (a.r === agora && segundo() < FIM)) continue;
    const rod = S.bacrod[a.r]; if (!rod) { if (a.r < agora || segundo() > FECHA + 1) sortearBac(a.r); continue; }
    pagando.add(a.id); const g = ganhoBac(a, rod.d);
    try { let fiz = false; await mexer('bacap/' + a.id, x => { fiz = false; if (x.pago !== undefined) return null; fiz = true; return { pago: g, ab: false }; }); a.pago = g; if (fiz && g) await creditar(a.conta, g); } catch (e) { console.warn(e); pagando.delete(a.id); }
  }
}
function ganhoBac(a, d) { const J = d[0] + d[1], B = d[2] + d[3]; return J === B ? a.e * (PAGA(J) + 1) + Math.floor((a.j + a.b) * 9 / 10) : J > B ? a.j * 2 : a.b * 2; }
async function excluirRodadas() {
  const ag = rodadaAgora(), s = await db.collection('bacrod').orderBy('r').limit(400).get();
  for (const d of s.docs) { const r = d.data().r; if (r >= ag || apRod(r).some(a => a.pago === undefined)) continue; for (const a of apRod(r)) await db.doc('bacap/' + a.id).delete(); await db.doc('bacrod/' + d.id).delete(); delete S.bacrod[d.id]; }
  BB.confirma = false; BB.hist = false; bacTick();
}
const PIP = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dado = n => n ? `<span class="pips">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${PIP[n].includes(i) ? 'p' : ''}"></i>`).join('')}</span>` : '<b>?</b>';
const fichaHtml = ([v, t, c, tx], cl = '') => `<span class="ficha ${cl}" style="--f:${c};--t:${tx || '#fff'}"><em>${t}</em></span>`;
const fichaDe = c => { const f = [...FICHAS].reverse().find(f => f[0] * 100 <= c) || FICHAS[0]; const n = c / 100; return fichaHtml([0, n >= 1e15 ? v1(+(n / 1e15).toFixed(1)) + 'Q' : n >= 1e12 ? v1(+(n / 1e12).toFixed(1)) + 'T' : n >= 1e9 ? v1(+(n / 1e9).toFixed(1)) + 'B' : n >= 1e6 ? v1(+(n / 1e6).toFixed(1)) + 'M' : n >= 1e3 ? v1(+(n / 1e3).toFixed(1)) + 'K' : v1(n), f[2], f[3]], 'mini'); };

const lista88 = [['2 · 12', 88, [2, 12]], ['3 · 11', 25, [3, 11]], ['4 · 10', 10, [4, 10]], ['5 · 9', 6, [5, 9]], ['6 · 7 · 8', 4, [6, 7, 8]]];
function telaBac() {
  const lado = (k, cl, n) => `<button class="bl ${cl}" data-a="bac" data-v="${k}" aria-label="Apostar em ${n}"><span class="bst" id="st${k}"></span><i class="bfi" id="a${k}"></i><b>${n.toUpperCase()}</b><small>1:1</small></button>`;
  return `<div class="bac" id="bac"><div class="bacin">
  <header><span class="bdupla"><button class="red" data-a="menu" aria-label="Abrir menu">${IC.menu}</button><button class="red" data-a="aba" data-v="futebol" aria-label="Voltar para o início">${IC.volta}</button></span><div class="btit"><b>Bac Bo</b><small id="bf"></small></div><button class="red" data-a="bacmenu" aria-label="Opções da mesa">${IC.hist}</button></header>
  <div class="bpalco"><div class="brel" id="brel"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.500"/><circle id="bc" cx="18" cy="18" r="15.500" pathLength="100"/></svg><b id="bn" class="mono"></b></div>
  ${[0, 2, 1, 3].map(i => `<div class="cp ${i < 2 ? 'az' : 'vr'}" id="c${i}"><div class="dd" id="d${i}"></div><u></u></div>`).join('')}<div class="bvit" id="bw" role="status"></div></div>
  <div class="bplaca"><b>JOGADOR</b><strong class="az mono" id="pj"></strong><i>×</i><strong class="vr mono" id="pb"></strong><b>BANCA</b></div>
  <p class="bmsg2" id="bm" role="status"></p>
  <div class="bmesa">${lado('j', 'az', 'Jogador')}${lado('b', 'vr', 'Banca')}<button class="bem" data-a="bac" data-v="e" aria-label="Apostar em Empate"><span class="bst" id="ste"></span><b>EMPATE</b><span class="bpg mono">${lista88.map(([a, b], i) => `<span id="t8${i}"><i>${a}</i><i>${b}:1</i></span>`).join('')}</span><i class="bfi" id="ae"></i></button></div>
  <div class="bfx"><button class="bac2" id="bdes" data-a="bacdes" title="Desfazer (segure para limpar tudo)"><svg class="ic" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/></svg><small>Desfazer</small></button><div class="fichas" id="fichas">${FICHAS.map(f => `<button data-a="ficha" data-v="${f[0]}" aria-label="Ficha de R$ ${f[0]}">${fichaHtml(f)}</button>`).join('')}</div><button class="bac2" id="brep" data-a="bacrep"></button></div>
  <div class="bro"><div class="brs" id="brs"></div><div class="brg"><div id="bead"></div><div id="big"></div></div></div>
  <footer><span><small>SALDO</small><b class="mono" id="bs2"></b></span><span id="bv" class="bviv"></span><span class="bdir2"><small>APOSTA TOTAL</small><b class="mono" id="bp"></b></span></footer>
  <div id="bx"></div></div></div>`;
}
const setH = (id, h) => { const e = document.getElementById(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const setT = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
const quemV = d => { const J = d[0] + d[1], B = d[2] + d[3]; return J > B ? 'j' : B > J ? 'b' : 'e'; };
const CORV = { j: '#2f6bff', b: '#e02f3c', e: '#e9a91c' };
// Bead Road: rodada por rodada, de cima para baixo. Big Road: cada coluna é uma sequência do mesmo lado; o traço é empate
function beadRoad(R, cols) { const n = Math.max(0, Math.ceil(R.length / 6) - cols) * 6; return svgRoad(cols, R.slice(n).map((x, i) => { const v = quemV(x.d); return `<g transform="translate(${Math.floor(i / 6) * 10 + 5} ${i % 6 * 10 + 5})"><circle r="4.300" fill="${CORV[v]}"/><text y="2.200">${{ j: 'J', b: 'B', e: 'E' }[v]}</text></g>`; }).join('')); }
function bigRoad(R, cols) {
  const oc = {}, C = []; let col = -1, x = 0, y = 0, ult = null, emp = 0;
  for (const r of R) { const v = quemV(r.d); if (v === 'e') { if (C.length) C.at(-1).e++; else emp++; continue; }
    if (v !== ult) { col++; x = col; y = 0; while (oc[x + ',0']) x = ++col; } else if (y < 5 && !oc[x + ',' + (y + 1)]) y++; else x++;
    oc[x + ',' + y] = 1; C.push({ x, y, v, e: emp }); emp = 0; ult = v; }
  const max = C.reduce((m, c) => Math.max(m, c.x), 0), ini = Math.max(0, max - cols + 1);
  return svgRoad(cols, C.filter(c => c.x >= ini).map(c => `<g transform="translate(${(c.x - ini) * 10 + 5} ${c.y * 10 + 5})"><circle r="3.500" fill="none" stroke="${CORV[c.v]}" stroke-width="1.700"/>${c.e ? '<path d="M-3.500 3.500 3.500-3.500" stroke="#15803d" stroke-width="1.500"/>' : ''}</g>`).join(''));
}
const svgRoad = (c, h) => `<svg viewBox="0 0 ${c * 10} 60"><path class="gr" d="${Array.from({ length: c + 1 }, (_, i) => `M${i * 10} 0V60`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `M0 ${i * 10}H${c * 10}`).join('')}"/>${h}</svg>`;
const compacto = c => { const n = c / 100, f = (d, t) => v1(+(n / d).toFixed(1)) + t; return 'R$ ' + (n >= 1e15 ? f(1e15, 'Q') : n >= 1e12 ? f(1e12, 'T') : n >= 1e9 ? f(1e9, 'B') : n >= 1e6 ? f(1e6, 'M') : n >= 1e4 ? f(1e3, 'K') : n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })); };
function bacTick() {
  if (S.aba !== 'bacbo' || !$('#bac') || !eu()) return;
  const r = rodadaAgora(), s = segundo(); virada(r); const ap = apRod(r).filter(a => !oculto(a) && (totAp(a) || a.conta === S.eu)), meu = S.bacap[r + '_' + S.eu], p = BB.pend, vv = BB.voo?.r === r ? BB.voo : null, m = k => (meu?.[k] || 0) + p[k] + (vv?.[k] || 0), tm = m('j') + m('b') + m('e');
  const rod = S.bacrod[r], abre = s < FECHA, d = rod?.d, T = d && paraEm(d), solto = i => !!d && s >= T[i], fim = !!d && s >= FIM;
  if (!abre && s > FECHA + .4 + (tm ? 0 : TAB.charCodeAt(TAB.length - 1) % 10 / 10) && !rod) sortearBac(r);
  setT('bn', String(Math.ceil(abre ? FECHA - s : 30 - s))); setT('bf', abre ? (s < 11 ? 'Façam suas apostas' : 'Últimas apostas') : fim ? 'Próxima rodada já vai abrir' : 'Apostas encerradas');
  const c = $('#bc'), q = abre ? (FECHA - s) / FECHA : (30 - s) / (30 - FECHA); c.style.strokeDashoffset = 100 - q * 100; c.style.stroke = !abre ? '#9a8a6a' : s < 8 ? '#4ade80' : s < 11 ? '#facc15' : '#f87171'; $('#brel').classList.toggle('some', !abre);
  setT('bs2', cabeR(saldoBac())); setT('bp', cabeR(tm));
  const v = fim && quemV(d), J = v && d[0] + d[1], B = v && d[2] + d[3];
  for (let i = 0; i < 4; i++) { const ok = solto(i), x = $('#c' + i); x.classList.toggle('treme', !ok); x.classList.toggle('parou', ok); x.classList.toggle('ganhou', !!v && (v === 'e' || (v === 'j') === (i < 2))); x.classList.toggle('perdeu', !!v && v !== 'e' && (v === 'j') !== (i < 2)); setH('d' + i, dado(ok ? d[i] : 1 + (Math.floor(Date.now() / 200) * 5 + i * 2 + (i * r) % 3) % 6)); }
  const sm = (a, b) => (solto(a) ? d[a] : 0) + (solto(b) ? d[b] : 0) || '–'; setT('pj', String(sm(0, 1))); setT('pb', String(sm(2, 3)));
  const tg = ap.reduce((t, a) => t + (a.conta === S.eu ? 0 : totAp(a)), 0) + tm;
  for (const k of ['j', 'b', 'e']) {
    const O = ap.filter(a => a.conta !== S.eu && a[k]), v2 = O.reduce((t, a) => t + a[k], 0) + m(k), n = O.length + (m(k) ? 1 : 0), pc = tg ? Math.round(v2 / tg * 100) : 0;
    setH('st' + k, `<em style="--p:${pc}"><i class="mono">${pc}%</i></em><span class="mono"><b>${compacto(v2)}</b><small>${IC.pessoa} ${n}</small></span>`);
    setH('a' + k, (m(k) ? `<span class="minha">${fichaDe(m(k)).replace('mini', 'gde3')}</span>` : '') + O.slice(0, 3).map(a => `<span class="ap2" title="${esc(a.nome)}">${av(a, 'p')}</span>`).join('') + (O.length > 3 ? `<small>+${O.length - 3}</small>` : ''));
  }
  const g = v && meu && totAp(meu) ? ganhoBac(meu, d) : 0, li = v && meu ? g - totAp(meu) : 0;
  setH('bw', v ? `<div class="${v}"><small>${v === 'e' ? `EMPATE EM ${J} · PAGA ${PAGA(J)}:1` : AREA[v].toUpperCase() + ' VENCE'}</small>${g ? `<b>VOCÊ RECEBEU</b><strong class="mono">${cabeR(g)}</strong>` : `<strong class="mono">${J} × ${B}</strong>`}</div>` : '');
  let msg = bmsg; if (!msg) msg = abre ? tm ? `Você apostou ${real(tm)} · toque para somar` : `Toque onde quer apostar · ficha de R$ ${BB.ficha.toLocaleString('pt-BR')}` : !v ? tm ? `Sua aposta: ${real(tm)}` : 'Os dados estão parando...' : meu && totAp(meu) ? li > 0 ? `Lucro de ${real(li)}!` : li < 0 ? v === 'e' ? `Empate: Jogador e Banca devolvem 90%. Você perdeu ${real(-li)}.` : `Você perdeu ${real(-li)}.` : 'Você ficou no zero a zero.' : 'Prepare a aposta: a próxima rodada já vai abrir.'; setT('bm', msg);
  const u = ap.filter(a => a.conta !== S.eu).pop(); setT('bv', u ? `${u.nome}: ${compacto(totAp(u))} ${['j', 'b', 'e'].filter(k => u[k]).map(k => (k === 'b' ? 'na ' : 'no ') + AREA[k]).join(' e ')}` : '');
  $('#bac').classList.toggle('fechada', !abre); for (const [k, cl] of [['j', '.bl.az'], ['b', '.bl.vr'], ['e', '.bem']]) { const e = $(cl); e.classList.toggle('venceu', v === k); e.classList.toggle('apaga', !!v && v !== k); }
  lista88.forEach(([, , t], i) => document.getElementById('t8' + i).classList.toggle('on', v === 'e' && t.includes(J)));
  document.querySelectorAll('#fichas button').forEach(b => b.classList.toggle('on', +b.dataset.v === BB.ficha));
  $('#bdes').disabled = !abre || !BB.pilha.length; setH('brep', temAp(BB.tot) ? '<b>x2</b><small>Dobrar</small>' : `${IC.att}<small>Repetir</small>`); $('#brep').disabled = !abre || !temAp(BB.tot) && !BB.ant;
  const R = Object.values(S.bacrod).filter(x => x.d && (x.r < r || x.r === r && fim)).sort((a, b) => a.r - b.r), n = R.length, ct = k => R.filter(x => quemV(x.d) === k).length, W = $('.brg').clientWidth, cb = W > 560 ? 14 : 10, cg = W > 560 ? 34 : 22;
  setH('brs', ['j', 'b', 'e'].map(k => `<span><i style="background:${CORV[k]}">${k.toUpperCase()}</i>${ct(k)}<small>${n ? Math.round(ct(k) / n * 100) : 0}%</small></span>`).join('') + `<span class="tt">${plural(n, 'rodada')}</span>`); setH('bead', beadRoad(R, cb)); setH('big', bigRoad(R, cg)); $('.brg').style.gridTemplateColumns = `${cb}fr ${cg}fr`;
  const H = [...R].reverse().slice(0, 40);
  setH('bx', (BB.menu ? `<div class="bmenu"><button data-a="bachist">${IC.hist} Histórico de rodadas</button><button data-a="bacregras">${IC.trofeu} Como jogar e pagamentos</button><button class="vm" data-a="bacexc">${IC.lixo} Excluir rodadas</button><button data-a="bacmenu">${IC.x} Fechar</button></div>` : '') + (BB.hist || BB.confirma || BB.regras ? `<div class="modal"><div class="painel"><h3>${BB.regras ? 'Como jogar' : BB.confirma ? 'Excluir rodadas?' : 'Histórico de rodadas'}<button class="limpar" data-a="bacfecha" aria-label="Fechar">${IC.x}</button></h3>${BB.regras ? `<ul class="breg"><li>São 4 dados: 2 azuis do Jogador e 2 vermelhos da Banca. A maior soma vence.</li><li>Os dados tremem nos copos durante os 15 segundos de aposta e param um por um: Jogador, Banca, e por último os segundos dados.</li><li>Jogador e Banca pagam 1:1.</li><li>No empate, quem apostou em Jogador ou Banca recebe 90% de volta.</li><li>Empate paga conforme a soma: ${lista88.map(([a, b]) => `${a} paga ${b}:1`).join('; ')}.</li><li>Desfazer tira a última ficha; segure para limpar tudo. Repetir refaz a aposta anterior e x2 dobra a atual.</li></ul>` : BB.confirma ? `<p>Apaga o histórico de rodadas para todo mundo. Os saldos não mudam.</p><button class="btn vermelho" data-a="bacexc2">Excluir histórico</button>` : H.map(x => { const w = quemV(x.d), a = S.bacap[x.r + '_' + S.eu], g = a ? ganhoBac(a, x.d) - totAp(a) : 0; return `<div class="lin"><span><b>${w === 'e' ? '🟡 Empate' : w === 'j' ? '🔵 Jogador' : '🔴 Banca'} ${x.d[0] + x.d[1]} × ${x.d[2] + x.d[3]}</b><small>${quando(x.r * 30000)} · dados ${x.d[0]} e ${x.d[1]} contra ${x.d[2]} e ${x.d[3]}</small></span><i class="mono ${g > 0 ? 'vd' : g < 0 ? 'vm' : ''}">${a && totAp(a) ? (g > 0 ? '+' : '') + real(g) : '—'}</i></div>`; }).join('') || '<p class="nada">Nenhuma rodada ainda.</p>'}</div></div>` : ''));
}
const cabeR = c => { const t = real(c); return t.length > 17 ? realC(c) : t; };
// Segurar o Desfazer limpa a mesa
document.addEventListener('pointerdown', e => { if (!e.target.closest('#bdes')) return; clearTimeout(BB.seg); BB.seg = setTimeout(() => { BB.segurou = true; limparBac(); }, 600); });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => { clearTimeout(BB.seg); setTimeout(() => BB.segurou = false, 50); });
setInterval(() => { bacTick(); if (S.eu) pagarBac(); }, 200);

// Bac Bo: rodada de 30 s igual para todo mundo (17 s de apostas, dados, resultado)
const FICHAS = [[1, '1', '#d4d9de', '#111'], [5, '5', '#dc4a41'], [10, '10', '#3b82f6'], [25, '25', '#1fae74'], [50, '50', '#f07a22'], [100, '100', '#8b3fe0'], [250, '250', '#e2559a'], [500, '500', '#22ab98'], [1000, '1K', '#e0b521', '#111'], [2500, '2,5K', '#7c3aed'], [5000, '5K', '#8a4513'], [10000, '10K', '#3f3a9c'], [25000, '25K', '#c026d3'], [50000, '50K', '#f59e0b', '#111'], [100000, '100K', '#18181b', '#facc15'], [500000, '500K', '#e11d48'], [1000000, '1M', '#4a94a8'], [5000000, '5M', '#0f766e'], [10000000, '10M', '#a16207'], [50000000, '50M', '#9333ea'], [100000000, '100M', '#0369a1'], [500000000, '500M', '#be123c'], [1000000000, '1B', '#111827', '#fde047']];
const PAGA = t => t === 2 || t === 12 ? 88 : t === 3 || t === 11 ? 25 : t === 4 || t === 10 ? 10 : t === 5 || t === 9 ? 6 : 4;
const AREA = { j: 'Jogador', b: 'Banca', e: 'Empate' };
const BB = { ficha: 10, menu: false, hist: false, confirma: false, pend: { j: 0, b: 0, e: 0 }, rod: 0, abrindo: 0 };
const rodadaAgora = () => Math.floor(agora() / 30000);
const segundo = () => (agora() % 30000) / 1000;
const horaRod = r => dataHora(r * 30000, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const apRod = r => Object.values(S.bacap).filter(a => a.r === r);
const oculto = a => a.conta !== S.eu && S.contas[a.conta]?.adm;
const totAp = a => (a?.j || 0) + (a?.b || 0) + (a?.e || 0);

function apostarBac(area) {
  const r = rodadaAgora(), v = BB.ficha * 100, id = r + '_' + S.eu;
  if (S.leitura) return avisar('Você só pode ver. Peça ao dono permissão de edição para jogar.', 'ruim');
  if (!RL.certo) return bacAviso('Acertando a hora com o servidor. Tente de novo em um instante.');
  if (segundo() >= 16.5) return bacAviso('Apostas fechadas. Espere a próxima rodada.');
  if (BB.rod !== r) { BB.rod = r; BB.pend = { j: 0, b: 0, e: 0 }; }
 
  if (saldoVivo() - totAp(BB.pend) < v) return bacAviso('Saldo fake insuficiente para essa ficha.');
  BB.pend[area] += v; bacTick(); clearTimeout(BB.t); BB.t = setTimeout(enviarBac, 450);
}
async function enviarBac() {
  const p = BB.pend, r = BB.rod, t = totAp(p), id = r + '_' + S.eu, c = eu(); if (!t || BB.enviando) return; BB.enviando = true; BB.voo = { ...p, r }; BB.pend = { j: 0, b: 0, e: 0 };
  try {
    await mover(t);
    const a = S.bacap[id] || { r, conta: c.id, nome: c.nome, avatar: c.avatar, cor: c.cor, j: 0, b: 0, e: 0 };
    const n = { r, conta: c.id, nome: c.nome, avatar: c.avatar, cor: c.cor, j: a.j + p.j, b: a.b + p.b, e: a.e + p.e, ab: true }; S.bacap[id] = { id, ...n }; BB.voo = null; regAp('b' + r, 'bacbo', totAp(n), ['j', 'b', 'e'].filter(k => n[k]).map(k => `${AREA[k]} ${real(n[k])}`).join(' · '), 'bacap/' + id, r);
    await db.doc('bacap/' + id).set(n);
  } catch (e) { bacAviso(e.code ? 'Não deu para salvar a aposta.' : e.message); }
  BB.voo = null; BB.enviando = false; if (totAp(BB.pend)) enviarBac(); bacTick();
}
let bmsg = ''; function bacAviso(t) { bmsg = t; bacTick(); clearTimeout(BB.m); BB.m = setTimeout(() => { bmsg = ''; bacTick(); }, 2500); }
// Sorteia sempre que tem alguém na mesa, mesmo sem aposta; o primeiro navegador a abrir a rodada grava para todos
async function sortearBac(r) {
  if (BB.abrindo === r || S.bacrod[r] || S.leitura) return; BB.abrindo = r;
  try { const d = [0, 0, 0, 0].map(() => 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 6), x = await criarSe('bacrod/' + r, { r, d }); S.bacrod[r] = { id: String(r), ...x.d }; } catch (e) { console.warn(e); BB.abrindo = 0; }
}
const pagando = new Set();
async function pagarBac() {
  if (S.leitura || !S.eu) return;
  for (const a of Object.values(S.bacap)) {
    if (a.pago !== undefined || pagando.has(a.id)) continue; const ra = rodadaAgora(); if (a.r > ra || (a.r === ra && segundo() < 21)) continue;
    const rod = S.bacrod[a.r]; if (!rod) { if (a.r < ra || segundo() > 18) sortearBac(a.r); continue; }
    pagando.add(a.id); const g = ganhoBac(a, rod.d);
    try { let fiz = false; await mexer('bacap/' + a.id, x => { fiz = false; if (x.pago !== undefined) return null; fiz = true; return { pago: g, ab: false }; }); a.pago = g; if (fiz && g) await creditar(a.conta, g); } catch (e) { console.warn(e); pagando.delete(a.id); }
  }
}
function ganhoBac(a, d) { const J = d[0] + d[1], B = d[2] + d[3]; return J === B ? a.e * (PAGA(J) + 1) + Math.floor((a.j + a.b) * 9 / 10) : J > B ? a.j * 2 : a.b * 2; }
async function excluirRodadas() {
  const ag = rodadaAgora();
  for (const r of Object.values(S.bacrod)) if (r.r < ag && apRod(r.r).every(a => a.pago !== undefined)) { for (const a of apRod(r.r)) await db.doc('bacap/' + a.id).delete(); await db.doc('bacrod/' + r.r).delete(); }
  BB.confirma = false; BB.hist = false; bacTick();
}
const PIP = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dado = n => n ? `<span class="pips">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${PIP[n].includes(i) ? 'p' : ''}"></i>`).join('')}</span>` : '<b>?</b>';
const fichaHtml = ([v, t, c, tx], cl = '') => `<span class="ficha ${cl}" style="--f:${c};--t:${tx || '#fff'}"><em>${t}</em></span>`;
const fichaDe = c => { const f = [...FICHAS].reverse().find(f => f[0] * 100 <= c) || FICHAS[0]; const n = c / 100; return fichaHtml([0, n >= 1e15 ? v1(+(n / 1e15).toFixed(1)) + 'Q' : n >= 1e12 ? v1(+(n / 1e12).toFixed(1)) + 'T' : n >= 1e9 ? v1(+(n / 1e9).toFixed(1)) + 'B' : n >= 1e6 ? v1(+(n / 1e6).toFixed(1)) + 'M' : n >= 1e3 ? v1(+(n / 1e3).toFixed(1)) + 'K' : v1(n), f[2], f[3]], 'mini'); };

function telaBac() {
  return `<div class="bac" id="bac"><i class="corda"></i><div class="bacin">
  <header><span class="bdupla"><button class="red" data-a="menu" aria-label="Abrir menu">${IC.menu}</button><button class="red" data-a="aba" data-v="futebol" aria-label="Voltar para o início">${IC.volta}</button></span><div class="relogio mono"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle id="bc" cx="18" cy="18" r="15" pathLength="100"/></svg><b id="bn"></b><span id="bf"></span></div><div class="bsal mono">Saldo <b id="bs"></b></div></header>
  <div class="copos">${[0, 2, 1, 3].map(i => `<div class="copo"><i></i><div class="dado ${i < 2 ? 'az' : 'vr'} d${i}" id="d${i}"></div></div>`).join('')}</div>
  <div class="nomes"><b>JOGADOR</b><b>BANCA</b></div><div class="bmsg" id="bm" role="status"></div>
  <div class="mesa"><button class="lado az" data-a="bac" data-v="j"><span id="rj"></span><i id="aj"></i><small>1:1</small><b>JOGADOR</b></button><button class="lado vr" data-a="bac" data-v="b"><span id="rb"></span><i id="ab"></i><small>1:1</small><b>BANCA</b></button>
  <button class="emp" data-a="bac" data-v="e"><small>EMPATE PAGA</small>${[['2, 12', 88], ['3, 11', 25], ['4, 10', 10], ['5, 9', 6], ['6, 7, 8', 4]].map(([a, b]) => `<span class="mono"><i>${a}</i><u></u><i>${b}:1</i></span>`).join('')}<b>EMPATE</b><i id="ae"></i></button></div>
  <div class="fichas" id="fichas">${FICHAS.map(f => `<button data-a="ficha" data-v="${f[0]}" aria-label="Ficha de R$ ${f[0]}">${fichaHtml(f)}</button>`).join('')}</div>
  <footer><div><span class="vivo2" id="bv"></span><p>Aposta <span id="bpl">pendente</span> <b class="mono" id="bp"></b></p><p>Saldo <b class="mono" id="bs2"></b></p></div><div class="bdir"><button class="red g" data-a="bacmenu" aria-label="Menu">${IC.menu}</button><small class="mono" id="bh"></small><p>Bac Bo Fake <b class="mono">sem limite</b></p></div></footer>
  <div id="bx"></div></div></div>`;
}
const setH = (id, h) => { const e = document.getElementById(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const setT = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
function bacTick() {
  if (S.aba !== 'bacbo' || !$('#bac') || !eu()) return;
  const r = rodadaAgora(), s = segundo(), ap = apRod(r), meu = S.bacap[r + '_' + S.eu], p = BB.rod === r ? BB.pend : { j: 0, b: 0, e: 0 }, vv = BB.voo?.r === r ? BB.voo : null, m = k => (meu?.[k] || 0) + p[k] + (vv?.[k] || 0), tm = m('j') + m('b') + m('e');
  const rod = S.bacrod[r], abre = s < 17, rola = s >= 17 && s < 21, tem = ap.length > 0;
  if (!abre && s > 17.6 && !rod && (tem || !document.hidden)) sortearBac(r); // página esquecida em segundo plano não abre rodada vazia
  const mostra = !abre && !rola && rod?.d;
  setT('bn', String(Math.ceil(abre ? 17 - s : 30 - s))); setT('bf', abre ? `Apostas: ${Math.ceil(17 - s)}s` : rola ? 'Rolando...' : `Próxima: ${Math.ceil(30 - s)}s`);
  const c = $('#bc'); c.style.strokeDashoffset = abre ? 100 - (17 - s) / 17 * 100 : 100 - (30 - s) / 13 * 100; c.style.stroke = abre ? '#fff' : '#facc15';
  setT('bs', realC(saldoVivo() - totAp(p))); setT('bs2', real(saldoVivo() - totAp(p))); setT('bh', '# ' + horaRod(r));
  for (let i = 0; i < 4; i++) { const e = $('#d' + i); e.classList.toggle('fora', abre); e.classList.toggle('rola', rola); setH('d' + i, dado(mostra ? rod.d[i] : rola ? 1 + (Math.floor(agora() / 110) + i * 2) % 6 : 0)); }
  const face = (a, b) => abre ? '' : `<span class="faces ${mostra ? '' : 'q'}"><i>${dado(mostra ? a : 0)}</i><i>${dado(mostra ? b : 0)}</i></span><strong>${mostra ? a + b : '?'}</strong>`;
  setH('rj', face(rod?.d?.[0], rod?.d?.[1])); setH('rb', face(rod?.d?.[2], rod?.d?.[3]));
  for (const k of ['j', 'b', 'e']) { const L = ap.filter(a => a.conta !== S.eu && !oculto(a) && a[k]).map(a => ({ n: a.nome, a, v: a[k] })); if (m(k)) L.unshift({ n: eu().nome, a: eu(), v: m(k) }); setH('a' + k, L.slice(0, 4).map(x => `<span class="ap">${av(x.a, 'p')}${fichaDe(x.v)}<small>${esc(x.n)}</small></span>`).join('')); }
  let msg = bmsg;
  if (!msg) { if (abre) msg = tm ? `Você apostou ${real(tm)} · toque para somar` : `Toque numa área para apostar · ficha de R$ ${BB.ficha.toLocaleString('pt-BR')}`; else if (!mostra) msg = 'Rolando os dados...'; else { const J = rod.d[0] + rod.d[1], B = rod.d[2] + rod.d[3], g = meu ? ganhoBac(meu, rod.d) - totAp(meu) : 0; msg = `🔵 Azul ${J} × ${B} Vermelho 🔴 · ${J === B ? `Empate em ${J} · Empate paga ${PAGA(J)}:1, Jogador e Banca devolvem 90%` : J > B ? 'Jogador venceu' : 'Banca venceu'}${meu ? ' · ' + (g > 0 ? `você ganhou ${real(g)}!` : g < 0 ? `você perdeu ${real(-g)}.` : 'você ficou no zero a zero.') : ''}`; } }
  setT('bm', msg); setT('bp', real(tm)); setT('bpl', abre ? 'pendente' : 'total');
  const u = ap.filter(a => !oculto(a)).pop(); setT('bv', u ? `${u.nome}: apostou ${real(totAp(u))} ${['j', 'b', 'e'].filter(k => u[k]).map(k => (k === 'b' ? 'na ' : 'no ') + AREA[k]).join(' e ')}` : 'Mesa aberta · apostas ao vivo aparecem aqui');
  $('#bac').classList.toggle('fechada', !abre); const J = mostra && rod.d[0] + rod.d[1], B = mostra && rod.d[2] + rod.d[3];
  $('.lado.az').classList.toggle('venceu', !!mostra && J > B); $('.lado.vr').classList.toggle('venceu', !!mostra && B > J); $('.emp').classList.toggle('venceu', !!mostra && J === B);
  document.querySelectorAll('#fichas button').forEach(b => b.classList.toggle('on', +b.dataset.v === BB.ficha));
  const H = Object.values(S.bacrod).filter(x => x.d && x.r < r).sort((a, b) => b.r - a.r).slice(0, 40);
  setH('bx', (BB.menu ? `<div class="bmenu"><button data-a="aba" data-v="futebol">${IC.volta} Voltar</button><button data-a="bachist">${IC.hist} Histórico de rodadas</button><button class="vm" data-a="bacexc">${IC.lixo} Excluir rodadas</button></div>` : '') + (BB.hist || BB.confirma ? `<div class="modal"><div class="painel"><h3>${BB.confirma ? 'Excluir rodadas?' : 'Histórico de rodadas'}<button class="limpar" data-a="bacfecha" aria-label="Fechar">${IC.x}</button></h3>${BB.confirma ? `<p>Apaga o histórico de rodadas para todo mundo. Os saldos não mudam.</p><button class="btn vermelho" data-a="bacexc2">Excluir ${plural(H.length, 'rodada')}</button>` : H.map(x => { const J = x.d[0] + x.d[1], B = x.d[2] + x.d[3], a = S.bacap[x.r + '_' + S.eu], g = a ? ganhoBac(a, x.d) - totAp(a) : 0; return `<div class="lin"><span><b>${J === B ? '🟡 Empate' : J > B ? '🔵 Jogador' : '🔴 Banca'} ${J} × ${B}</b><small>${quando(x.r * 30000)} · ${plural(apRod(x.r).length, 'aposta')}</small></span><i class="mono ${g > 0 ? 'vd' : g < 0 ? 'vm' : ''}">${a ? (g > 0 ? '+' : '') + real(g) : '—'}</i></div>`; }).join('') || '<p class="nada">Nenhuma rodada ainda.</p>'}</div></div>` : ''));
}
setInterval(() => { bacTick(); if (S.eu) pagarBac(); }, 200);

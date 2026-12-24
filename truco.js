// Truco Mineiro: 27 cartas, manilhas fixas, 1x1 ou 2x2, até 12 pontos
const TR = { criando: false, n: 2, d: 'A', valor: '50', mesa: null };
const NAIPE = { P: '♣', C: '♥', E: '♠', O: '♦' };
const BARALHO = ['4P', '7C', '7O'].concat(...['3', '2', 'A', 'K', 'J', 'Q'].map(r => ['P', 'C', 'E', 'O'].map(n => r + n)));
const FORCA = c => ({ '4P': 14, '7C': 13, AE: 12, '7O': 11 })[c] || { 3: 10, 2: 9, A: 8, K: 7, J: 6, Q: 5 }[c[0]];
const PROX = { 1: 3, 3: 6, 6: 12 }, ANTES = { 3: 1, 6: 3, 12: 6 }, NOMEV = { 3: 'TRUCO', 6: 'SEIS', 12: 'DOZE' };
const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const duplaDe = i => i % 2;
function novaMao(m, comeca) { const b = embaralhar(BARALHO); return { maos: m.js.map((_, i) => b.slice(i * 3, i * 3 + 3)).map(x => x.join(',')), mesa: [], vaz: [], vale: 1, pedido: null, ultPed: -1, vez: comeca, ini: comeca, fimMao: null, maior: '' }; }
function dono(v) { const n = t => v.filter(x => x === t).length; if (n(0) === 2) return 0; if (n(1) === 2) return 1; if (v.length === 2) { if (v[0] === -1 && v[1] !== -1) return v[1]; if (v[1] === -1 && v[0] !== -1) return v[0]; } if (v.length === 3) return v[2] !== -1 ? v[2] : v[0] !== -1 ? v[0] : -1; return null; }
function fecharMao(m, d, pontos) { const pts = [...m.pts]; if (d >= 0) pts[d] = Math.min(12, pts[d] + pontos); const fim = pts[0] >= 12 || pts[1] >= 12; return { pts, pedido: null, fimMao: { d, pontos, em: Date.now() }, ...(fim ? { st: 'fim', venc: d } : {}) }; }
const mesaMinha = () => Object.values(S.mesas).find(m => (m.st === 'aberta' || m.st === 'jogando') && m.js.some(j => j.id === S.eu));
const mexMesa = (id, fn) => mexer('mesas/' + id, fn);

async function criarMesa() {
  const v = lerValor(TR.valor); if (v < 100) throw new Error('Coloque uma aposta de pelo menos R$ 1,00.'); if (mesaMinha()) throw new Error('Você já está em uma partida. Termine ela antes.');
  await debitar(S.eu, v); const c = eu(), js = Array(TR.n).fill(null); js[TR.d === 'A' ? 0 : 1] = { id: c.id, nome: nomePub(c) };
  const r = await db.collection('mesas').add({ st: 'aberta', n: TR.n, valor: v, js: js.map(x => x || {}), pts: [0, 0], em: Date.now() }); TR.criando = false; TR.mesa = r.id;
}
async function entrarMesa(id, lugar) {
  const m = S.mesas[id]; if (mesaMinha()) throw new Error('Você já está em uma partida.'); await debitar(S.eu, m.valor); const c = eu(); let ok = false;
  try { await mexMesa(id, x => { ok = false; if (x.st !== 'aberta' || x.js[lugar]?.id) return null; ok = true; x.js[lugar] = { id: c.id, nome: nomePub(c) }; const cheia = x.js.every(j => j.id); return { js: x.js, ...(cheia ? { st: 'jogando', ...novaMao(x, rnd(x.n)) } : {}) }; }); } finally { if (!ok) await creditar(S.eu, m.valor); }
  if (!ok) throw new Error('Esse lugar já foi ocupado. Sua aposta voltou.'); TR.mesa = id;
}
async function sairMesa(id) {
  let devolve = 0, pr = null;
  await mexMesa(id, x => { devolve = 0; pr = null; const i = x.js.findIndex(j => j.id === S.eu); if (i < 0) return null; if (x.st === 'aberta') { devolve = x.valor; x.js[i] = {}; const vazia = x.js.every(j => !j.id); return { js: x.js, ...(vazia ? { st: 'cancelada' } : {}) }; } if (x.st === 'jogando') { const v = 1 - duplaDe(i); pr = x; pr.venc = v; return { st: 'fim', venc: v, saiu: x.js[i].nome, pago: true }; } return null; });
  if (devolve) { await creditar(S.eu, devolve); avisar(`Você saiu e ${real(devolve)} voltou para o seu saldo.`); } if (pr) await premiar(pr); TR.mesa = null; TR.saindo = false;
}
async function premiar(m) { for (let i = 0; i < m.js.length; i++) if (duplaDe(i) === m.venc) await creditar(m.js[i].id, m.valor * 2); }
async function pagarMesa(id) { let m = null; await mexMesa(id, x => { m = null; if (x.st !== 'fim' || x.pago) return null; m = x; return { pago: true }; }); if (m) await premiar(m); }
async function jogarCarta(id, carta) {
  await mexMesa(id, m => {
    const i = m.js.findIndex(j => j.id === S.eu); if (m.st !== 'jogando' || m.vez !== i || m.pedido || m.fimMao) return null;
    const mao = m.maos[i].split(',').filter(Boolean); if (!mao.includes(carta)) return null; m.maos[i] = mao.filter(c => c !== carta).join(',');
    const mesa = (m.mesa.length >= m.n ? [] : m.mesa).concat({ i, c: carta }), mx = Math.max(...mesa.map(x => FORCA(x.c))), tp = mesa.filter(x => FORCA(x.c) === mx), emp = tp.some(x => duplaDe(x.i) !== duplaDe(tp[0].i));
    const P = { maos: m.maos, mesa, maior: emp ? 'Empate' : m.js[tp[0].i].nome };
    if (mesa.length < m.n) return { ...P, vez: (i + 1) % m.n };
    const vaz = [...m.vaz, emp ? -1 : duplaDe(tp[0].i)], d = dono(vaz), prox = tp[0].i;
    if (d === null) return { ...P, vaz, vez: prox };
    return { ...P, vaz, ...fecharMao(m, d, m.vale) };
  });
}
async function pedir(id) { await mexMesa(id, m => { const i = m.js.findIndex(j => j.id === S.eu), d = duplaDe(i); if (m.st !== 'jogando' || m.fimMao || i < 0) return null; if (m.pedido) { if (m.pedido.d === d || !PROX[m.pedido.v]) return null; return { vale: m.pedido.v, pedido: { d, v: PROX[m.pedido.v], nome: nomePub(eu()) }, ultPed: d }; } if (m.vez !== i || m.ultPed === d || !PROX[m.vale]) return null; return { pedido: { d, v: PROX[m.vale], nome: nomePub(eu()) }, ultPed: d }; }); }
async function responder(id, sim) { await mexMesa(id, m => { const i = m.js.findIndex(j => j.id === S.eu); if (!m.pedido || i < 0 || m.pedido.d === duplaDe(i)) return null; return sim ? { vale: m.pedido.v, pedido: null } : fecharMao(m, m.pedido.d, ANTES[m.pedido.v]); }); }
// Depois de cada mão, espera 3 s com as cartas à vista e dá as próximas
const andando = new Set();
setInterval(() => {
  if (!S.eu || S.leitura) return;
  for (const m of Object.values(S.mesas)) {
    const i = m.js.findIndex(j => j.id === S.eu); if (i < 0 || andando.has(m.id)) continue; let f = null;
    if (m.st === 'fim' && !m.pago) f = pagarMesa(m.id); else if (m.st === 'jogando' && m.fimMao && Date.now() - m.fimMao.em > 3000 + i * 900) f = mexMesa(m.id, x => x.fimMao && x.st === 'jogando' ? novaMao(x, ((x.ini0 ?? x.ini) + 1) % x.n) : null);
    if (f) { andando.add(m.id); f.catch(console.warn).finally(() => setTimeout(() => andando.delete(m.id), 600)); }
  }
}, 500);

const figura = r => `<svg viewBox="0 0 40 60" class="fig"><path d="M12 14V6l4 4 4-6 4 6 4-4v8Z" fill="#e3b341" stroke="#7a5a10"/><circle cx="20" cy="4" r="1.700" fill="#2563eb"/><circle cx="20" cy="20" r="7" fill="#f1c9a0" stroke="#7a4a20"/><path d="M17.500 19.500h.1m4.900 0h.1" stroke="#222" stroke-width="2" stroke-linecap="round"/><path d="M17.500 23q2.500 2 5 0" fill="none" stroke="#7a2020"/>${r === 'K' ? '<path d="M14 23q6 12 12 0l-1 6q-5 5-10 0Z" fill="#6b4423"/>' : r === 'Q' ? '<path d="M12 18q-3 10 1 14m15-14q3 10-1 14" stroke="#6b3a17" stroke-width="3" fill="none"/>' : ''}<path d="M9 56q1-24 11-26 10 2 11 26Z" fill="${r === 'J' ? '#1d4ed8' : '#a51d1d'}"/><path d="M17 31h6l1 25h-8Z" fill="#e3b341"/></svg>`;
function carta(c, cl = '', at = '') { const r = c.slice(0, -1), n = c.slice(-1), q = `<span class="q"><b>${r}</b>${NAIPE[n]}</span>`; return `<${at ? 'button' : 'span'} class="carta ${n === 'C' || n === 'O' ? 'vm' : ''} ${cl}" ${at} aria-label="${r} de ${{ P: 'paus', C: 'copas', E: 'espadas', O: 'ouros' }[n]}">${q}<span class="meio">${'KQJ'.includes(r) ? figura(r) : r === 'A' ? `<i class="as">${NAIPE[n]}</i>` : `<i class="pt n${r}">${Array(+r).fill(`<u>${NAIPE[n]}</u>`).join('')}</i>`}</span>${q}</${at ? 'button' : 'span'}>`; }

function telaTruco() {
  const m = S.mesas[TR.mesa]; if (m && m.js.some(j => j.id === S.eu) && m.st !== 'cancelada') return mesaTruco(m);
  const v = lerValor(TR.valor), minha = mesaMinha(), ab = Object.values(S.mesas).filter(x => x.st === 'aberta' && !x.js.some(j => j.id === S.eu)).sort((a, b) => b.em - a.em), sal = eu().saldo;
  return `<div class="col7"><div class="heroi"><div><h2>🃏 Truco Mineiro</h2><p>1x1 ou 2x2, duplas escolhidas antes, ponto até 12 e aposta obrigatória: cada vencedor recebe o dobro do que apostou.</p></div><div class="sbox"><small>SEU SALDO FAKE</small><b class="mono">${real(sal)}</b></div></div>
  <div class="col5">${TR.criando ? `<div class="painel c"><h4>Quantos jogadores?</h4><div class="par"><button class="esc2 ${TR.n === 2 ? 'on' : ''}" data-a="trn" data-v="2"><b>2 jogadores</b><small>1x1</small></button><button class="esc2 ${TR.n === 4 ? 'on' : ''}" data-a="trn" data-v="4"><b>4 jogadores</b><small>2x2 em duplas</small></button></div>
  <h4>Sua dupla</h4><div class="par"><button class="esc2 dA ${TR.d === 'A' ? 'on' : ''}" data-a="trd" data-v="A"><b>Dupla A</b></button><button class="esc2 dB ${TR.d === 'B' ? 'on' : ''}" data-a="trd" data-v="B"><b>Dupla B</b></button></div>
  <h4>Valor da aposta de cada um <span class="am">(obrigatório)</span></h4><div class="chips c">${[10, 50, 100, 500, 1000].map(n => `<button class="chip mono ${v === n * 100 ? 'amb' : ''}" data-a="trv" data-v="${n}">R$ ${n.toLocaleString('pt-BR')}</button>`).join('')}</div>
  <label class="rot c" for="trvalor">Ou digite outro valor (R$)</label><input id="trvalor" class="cx am" data-i="trvalor" inputmode="decimal" value="${esc(TR.valor)}">
  <p class="info mono">Você aposta <b class="am">${real(v)}</b> agora (desconta do saldo). Quem entrar aposta o mesmo e ${TR.n === 2 ? 'o vencedor recebe' : 'cada vencedor recebe'} <b class="vd">${real(v * 2)}</b>.</p>
  <button class="btn grad" data-a="trcriar" ${S.ocupado || !v || v > sal ? 'disabled' : ''}>${v > sal ? 'Saldo fake insuficiente' : `Criar partida ${TR.n === 2 ? '1x1' : '2x2'} apostando ${real(v)}`}</button><button class="btn esc" data-a="trcancela">Cancelar</button>
  <p class="mini c">A partida fica em “Partidas abertas” com o valor em destaque e começa sozinha quando completar ${TR.n} jogadores. Se sair enquanto aguarda, a aposta volta para o seu saldo.</p></div>` : `<button class="btn" data-a="trnovo">▶️ Iniciar partida</button>`}
  ${minha ? `<div class="painel c br"><h3 class="c">🃏 ${minha.st === 'aberta' ? 'Sua partida está aguardando' : 'Sua partida está em andamento'}</h3><p class="mono fraco">${minha.n === 2 ? '1x1' : '2x2'} · Dupla A ${minha.pts[0]} × ${minha.pts[1]} Dupla B · aposta de ${real(minha.valor)} de cada um · ${minha.js.filter(j => j.id).map(j => esc(j.nome)).join(', ')}</p><button class="btn grad" data-a="trmesa" data-v="${esc(minha.id)}">Voltar à mesa</button></div>` : ''}
  <h3 class="c">Partidas abertas</h3>${ab.map(x => `<div class="painel c"><b class="mono gr am">${real(x.valor)}</b><p class="mono fraco">${x.n === 2 ? '1x1' : '2x2'} · cada vencedor recebe ${real(x.valor * 2)}</p><div class="par">${x.js.map((j, i) => j.id ? `<span class="lug">${'AB'[duplaDe(i)]} · ${esc(j.nome)}</span>` : `<button class="esc2 d${'AB'[duplaDe(i)]}" data-a="trentra" data-v="${esc(x.id)}" data-k="${i}" ${x.valor > sal || S.ocupado ? 'disabled' : ''}><b>Entrar na Dupla ${'AB'[duplaDe(i)]}</b></button>`).join('')}</div></div>`).join('') || '<p class="nada">Nenhuma partida aberta agora. Toque em “Iniciar partida”, coloque o valor da aposta e abra uma!</p>'}</div>
  <div class="painel"><h3>Como funciona</h3><ul><li>Aposta obrigatória antes de iniciar: todo mundo aposta o mesmo valor, descontado do saldo ao criar e ao entrar. Cada vencedor recebe o dobro do que apostou (no 2x2, o pote divide com a dupla). Sair aguardando devolve a aposta; sair no meio perde a partida e a aposta.</li><li>Baralho de 27 cartas, sem 5, sem 4 comum, sem 6 e sem 7 comum: o único 4 é o zap. Manilhas fixas, da mais forte para a mais fraca: 4 de paus (zap), 7 de copas, ás de espadas (espadilha) e 7 de ouros (pica-fumo). Depois vêm 3, 2, ás, K, J e Q, a carta mais fraca.</li><li>Cada ponto vale 1 e a partida vai até 12 pontos. A mão normal vale 1; pediram truco vale 3, depois dá para pedir 6 e depois pedir 12. Quem corre do pedido dá o valor anterior para quem pediu: correr do truco dá 1, correr do 6 dá 3 e correr do 12 dá 6.</li></ul></div></div>`;
}
function mesaTruco(m) {
  const eui = m.js.findIndex(j => j.id === S.eu), d = duplaDe(eui), sair = TR.saindo ? `<span>Sair agora ${m.st === 'jogando' ? 'perde a aposta' : 'devolve a aposta'}. <button data-a="trsai" data-v="${esc(m.id)}">Sair mesmo</button> <button class="ne" data-a="trficar">Ficar</button></span>` : `<button data-a="trsaindo">Sair</button>`;
  const topo = `<header><button class="ne" data-a="trlobby">${IC.volta}</button><b class="mono"><i class="A">${m.pts[0]}</i> × <i class="B">${m.pts[1]}</i> · vale ${m.vale || 1}</b><div class="sair">${sair}</div></header>`;
  if (m.st === 'aberta') return `<div class="tmesa"><div class="tin">${topo}<div class="tmeio"><h2>Aguardando jogadores</h2><p>${m.js.filter(j => j.id).length} de ${m.n} na mesa · aposta de ${real(m.valor)} de cada um</p>${m.js.map((j, i) => `<p class="${'AB'[duplaDe(i)]}">Dupla ${'AB'[duplaDe(i)]}: ${j.id ? esc(j.nome) : 'lugar livre'}</p>`).join('')}</div></div></div>`;
  if (m.st === 'fim') return `<div class="tmesa"><div class="tin"><header><span></span><b class="mono"><i class="A">${m.pts[0]}</i> × <i class="B">${m.pts[1]}</i></b><span></span></header><div class="tmeio"><h2>${m.venc === d ? '🏆 Você venceu!' : 'Você perdeu a partida'}</h2><p>${m.saiu ? esc(m.saiu) + ' saiu da mesa. ' : ''}${m.venc === d ? `${real(m.valor * 2)} entrou no seu saldo.` : `A Dupla ${'AB'[m.venc]} levou o prêmio.`}</p><button class="btn" data-a="trlobby">Voltar ao truco</button></div></div></div>`;
  const lugar = i => { const j = m.js[i], n = m.maos[i].split(',').filter(Boolean).length; return `<div class="jog ${'AB'[duplaDe(i)]} ${m.vez === i && !m.fimMao && !m.pedido ? 'vez' : ''}"><b>${esc(j.nome)}</b><span>${'<i></i>'.repeat(n)}</span></div>`; };
  const pos = m.n === 2 ? [['cima', (eui + 1) % 2]] : [['esq', (eui + 1) % 4], ['cima', (eui + 2) % 4], ['dir', (eui + 3) % 4]], mao = m.maos[eui].split(',').filter(Boolean), minhaVez = m.vez === eui && !m.pedido && !m.fimMao, devo = m.pedido && m.pedido.d !== d;
  const u = m.mesa[m.mesa.length - 1], st = m.fimMao ? (m.fimMao.d < 0 ? 'Mão empatada, ninguém pontua.' : `Dupla ${'AB'[m.fimMao.d]} fez ${plural(m.fimMao.pontos, 'ponto')}!`) : m.pedido ? `${esc(m.pedido.nome)} pediu ${NOMEV[m.pedido.v]}!` : u ? `Maior: ${esc(m.maior)} · Último a jogar: ${esc(m.js[u.i].nome)}` : minhaVez ? 'Sua vez de abrir a mão' : `${esc(m.js[m.vez].nome)} abre a mão`;
  return `<div class="tmesa"><div class="tin">${topo}${pos.map(([p, i]) => `<div class="${p}">${lugar(i)}</div>`).join('')}<div class="centro">${m.mesa.map(x => carta(x.c, 'pq')).join('')}</div>
  <div class="eu"><p class="stt" role="status">${st}</p>${devo ? `<div class="acoes"><button class="btn" data-a="trsim" data-v="${esc(m.id)}">Aceitar</button><button class="btn vermelho" data-a="trnao" data-v="${esc(m.id)}">Correr</button>${PROX[m.pedido.v] ? `<button class="btn ambar" data-a="trpede" data-v="${esc(m.id)}">Pedir ${NOMEV[PROX[m.pedido.v]]}</button>` : ''}</div>` : minhaVez && m.ultPed !== d && PROX[m.vale] ? `<div class="acoes"><button class="btn ambar" data-a="trpede" data-v="${esc(m.id)}">${NOMEV[PROX[m.vale]]}!</button></div>` : ''}<div class="jog ${'AB'[d]} ${minhaVez ? 'vez' : ''}"><b>${esc(m.js[eui].nome)}</b></div><div class="mao">${mao.map(c => carta(c, minhaVez ? 'pode' : '', `data-a="trjoga" data-v="${esc(m.id)}" data-k="${c}" ${minhaVez ? '' : 'disabled'}`)).join('')}</div></div></div></div>`;
}

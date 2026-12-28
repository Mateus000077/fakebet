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
  const r = await db.collection('mesas').add({ st: 'aberta', n: TR.n, valor: v, js: js.map(x => x || {}), pts: [0, 0], em: Date.now() }); TR.criando = false; TR.mesa = r.id; regAp('t' + r.id, 'truco', v, `${TR.n === 2 ? '1x1' : '2x2'}, esperando jogadores`, 'mesas/' + r.id, r.id);
}
async function entrarMesa(id, lugar) {
  const m = S.mesas[id]; if (mesaMinha()) throw new Error('Você já está em uma partida.'); await debitar(S.eu, m.valor); const c = eu(); let ok = false;
  try { await mexMesa(id, x => { ok = false; if (x.st !== 'aberta' || x.js[lugar]?.id) return null; ok = true; x.js[lugar] = { id: c.id, nome: nomePub(c) }; const cheia = x.js.every(j => j.id); return { js: x.js, ...(cheia ? { st: 'jogando', ...novaMao(x, rnd(x.n)) } : {}) }; }); } finally { if (!ok) await creditar(S.eu, m.valor); }
  if (!ok) throw new Error('Esse lugar já foi ocupado. Sua aposta voltou.'); TR.mesa = id; regAp('t' + id, 'truco', m.valor, m.n === 2 ? '1x1' : '2x2', 'mesas/' + id, id);
}
async function sairMesa(id) {
  let devolve = 0, pr = null;
  await mexMesa(id, x => { devolve = 0; pr = null; const i = x.js.findIndex(j => j.id === S.eu); if (i < 0) return null; if (x.st === 'aberta') { devolve = x.valor; x.js[i] = {}; const vazia = x.js.every(j => !j.id); return { js: x.js, ...(vazia ? { st: 'cancelada' } : {}) }; } if (x.st === 'jogando') { const v = 1 - duplaDe(i); pr = x; pr.venc = v; return { st: 'fim', venc: v, saiu: x.js[i].nome, pago: true }; } return null; });
  if (devolve) { tiraAp('t' + id); await creditar(S.eu, devolve); avisar(`Você saiu e ${real(devolve)} voltou para o seu saldo.`); } if (pr) await premiar(pr); TR.mesa = null; TR.saindo = false;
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
async function pedir(id) { await mexMesa(id, m => { const i = m.js.findIndex(j => j.id === S.eu), d = duplaDe(i); if (m.st !== 'jogando' || m.fimMao || i < 0 || m.pts[d] >= 11) return null; if (m.pedido) { if (m.pedido.d === d || !PROX[m.pedido.v]) return null; return { vale: m.pedido.v, pedido: { d, v: PROX[m.pedido.v], nome: nomePub(eu()) }, ultPed: d }; } if (m.vez !== i || m.ultPed === d || !PROX[m.vale]) return null; return { pedido: { d, v: PROX[m.vale], nome: nomePub(eu()) }, ultPed: d }; }); }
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

// Cartas
const ROUPA = { K: ['#8f1d2c', '#1f3b73'], Q: ['#7a1f5c', '#b45309'], J: ['#1d4e89', '#15803d'] };
const meiaFig = r => { const [a, b] = ROUPA[r]; return `<g><path d="M3 45V40Q6 29 20 27H40Q54 29 57 40V45Z" fill="${a}" stroke="#2b1a08" stroke-width=".8"/><path d="M20 27 30 42 40 27Z" fill="#f2c14e" stroke="#2b1a08" stroke-width=".8"/><path d="M8 45 14 31M52 45 46 31" stroke="#f2c14e" stroke-width="2.200"/><path d="M25 27 30 34 35 27Z" fill="${b}"/>${r === 'Q' ? '<path d="M20 13Q15 28 20 31L25 27V13ZM40 13Q45 28 40 31L35 27V13Z" fill="#6b3a17" stroke="#2b1a08" stroke-width=".6"/>' : r === 'J' ? '<path d="M21 13Q18 23 22 25V13ZM39 13Q42 23 38 25V13Z" fill="#c98a2b" stroke="#2b1a08" stroke-width=".6"/>' : ''}<ellipse cx="30" cy="18.500" rx="8" ry="9" fill="#f6d3ad" stroke="#2b1a08" stroke-width=".8"/>${r === 'K' ? '<path d="M22 19Q22 32 30 33 38 32 38 19 36 23 30 22.500 24 23 22 19Z" fill="#7a5230" stroke="#2b1a08" stroke-width=".6"/>' : ''}<path d="M26 16.500h2.400M31.600 16.500H34" stroke="#1c1209" stroke-width="1.500" stroke-linecap="round"/><path d="M28 ${r === 'K' ? 24.5 : 22.5}q2 1.500 4 0" fill="none" stroke="#b3261e" stroke-width="1.300" stroke-linecap="round"/>${r === 'J' ? `<path d="M20 11Q30 2 41 9L40 13Q30 9 21 14Z" fill="${b}" stroke="#2b1a08" stroke-width=".8"/><path d="M39 9Q47 1 45 13" fill="none" stroke="#f2c14e" stroke-width="2"/>` : `<path d="${r === 'K' ? 'M20 12 18 2 24 7 30 0 36 7 42 2 40 12Z' : 'M21 12 20 5 25 8 30 3 35 8 40 5 39 12Z'}" fill="#f2c14e" stroke="#2b1a08" stroke-width=".8"/><circle cx="30" cy="8.500" r="1.500" fill="${a}"/>`}</g>`; };
const figura = (r, n) => `<svg viewBox="0 0 60 90" class="fig"><rect x=".6" y=".6" width="58.800" height="88.800" rx="3" fill="#fffaf0" stroke="#b08d3e" stroke-width="1.200"/>${meiaFig(r)}<g transform="rotate(180 30 45)">${meiaFig(r)}</g><path d="M3 45H57" stroke="#f2c14e" stroke-width="2.400"/><text x="9" y="17" text-anchor="middle">${NAIPE[n]}</text><text x="9" y="17" text-anchor="middle" transform="rotate(180 30 45)">${NAIPE[n]}</text></svg>`;
const APEL = { '4P': 'Zap', '7C': 'Copas', AE: 'Espadilha', '7O': 'Pica-fumo' };
function carta(c, cl = '', at = '', id = '') { const r = c.slice(0, -1), n = c.slice(-1), q = `<span class="q"><b>${r}</b>${NAIPE[n]}</span>`; return `<${at ? 'button' : 'span'} ${id ? `id="${id}${c}"` : ''} class="carta ${n === 'C' || n === 'O' ? 'vm' : ''} ${APEL[c] ? 'mani' : ''} ${cl}" ${at} aria-label="${r} de ${{ P: 'paus', C: 'copas', E: 'espadas', O: 'ouros' }[n]}${APEL[c] ? ', ' + APEL[c] : ''}">${q}<span class="meio">${'KQJ'.includes(r) ? figura(r, n) : r === 'A' ? `<i class="as">${NAIPE[n]}</i>` : `<i class="pt n${r}">${Array(+r).fill(`<u>${NAIPE[n]}</u>`).join('')}</i>`}</span>${q}${APEL[c] ? `<em class="apel">${APEL[c]}</em>` : ''}</${at ? 'button' : 'span'}>`; }
const verso = n => '<i class="verso"></i>'.repeat(n);
const jav = (j, cl = '') => av(avPub(S.contas[j?.id]), cl);
const forcaCartas = () => `<div class="tkf"><div>${['4P', '7C', 'AE', '7O'].map((c, i) => `${i ? '<b>›</b>' : ''}${carta(c, 'pq')}`).join('')}</div><p>Depois das manilhas: <b>3 › 2 › Ás › K › J › Q</b>. Entre cartas iguais, empata.</p><p>Pedidos: <b>Truco vale 3</b>, <b>Seis vale 6</b> e <b>Doze vale 12</b>. Quem corre dá ao outro lado o valor que a mão tinha antes.</p></div>`;

function telaTruco() {
  const m = S.mesas[TR.mesa]; if (m && m.js.some(j => j.id === S.eu) && m.st !== 'cancelada') return mesaTruco(m);
  const v = lerValor(TR.valor), minha = mesaMinha(), ab = Object.values(S.mesas).filter(x => x.st === 'aberta' && !x.js.some(j => j.id === S.eu)).sort((a, b) => b.em - a.em), rol = Object.values(S.mesas).filter(x => x.st === 'jogando' && !x.js.some(j => j.id === S.eu)).slice(0, 4), sal = eu().saldo;
  const passo = (n, t) => `<h4><span class="n">${n}</span> ${t}</h4>`;
  return `<div class="col7 tkl"><section class="tkhero"><div class="tkleque">${['AE', '7C', '4P'].map(c => carta(c, 'pq')).join('')}</div><div class="tkht"><h2>Truco Mineiro</h2><p>1x1 ou 2x2, até 12 pontos. Quem vence recebe o dobro da aposta.</p>${TR.criando || minha ? '' : '<button class="btn" data-a="trnovo">Criar partida</button>'}</div></section>
  ${minha ? `<section class="painel tkminha"><div class="tkvs">${lugares(minha)}</div><p class="c">${minha.st === 'aberta' ? 'Esperando jogadores' : `Placar ${minha.pts[0]} × ${minha.pts[1]}`} · aposta de <b class="am mono">${real(minha.valor)}</b></p><button class="btn" data-a="trmesa" data-v="${esc(minha.id)}">${minha.st === 'aberta' ? 'Abrir minha mesa' : 'Voltar para a partida'}</button></section>` : ''}
  ${TR.criando ? `<section class="painel tkcria">${passo(1, 'Tipo de partida')}<div class="par"><button class="esc2 ${TR.n === 2 ? 'on' : ''}" data-a="trn" data-v="2"><b>1 x 1</b><small>2 jogadores</small></button><button class="esc2 ${TR.n === 4 ? 'on' : ''}" data-a="trn" data-v="4"><b>2 x 2</b><small>4 jogadores em duplas</small></button></div>
  ${TR.n === 4 ? `${passo(2, 'Sua dupla')}<div class="par"><button class="esc2 dA ${TR.d === 'A' ? 'on' : ''}" data-a="trd" data-v="A"><b>Dupla A</b></button><button class="esc2 dB ${TR.d === 'B' ? 'on' : ''}" data-a="trd" data-v="B"><b>Dupla B</b></button></div>` : ''}
  ${passo(TR.n === 4 ? 3 : 2, 'Aposta de cada um')}<div class="chips">${[10, 50, 100, 500, 1000].map(n => `<button class="chip mono ${v === n * 100 ? 'amb' : ''}" data-a="trv" data-v="${n}">R$ ${n.toLocaleString('pt-BR')}</button>`).join('')}</div>
  <label class="rot" for="trvalor">Outro valor (R$)</label><input id="trvalor" class="cx am" data-i="trvalor" inputmode="decimal" value="${esc(TR.valor)}">
  <div class="tkres"><span><small>Você aposta</small><b class="mono">${cabeR(v)}</b></span><i>→</i><span><small>${TR.n === 2 ? 'O vencedor recebe' : 'Cada vencedor recebe'}</small><b class="mono vd">${cabeR(v * 2)}</b></span></div>
  <button class="btn" data-a="trcriar" ${S.ocupado || !v || v > sal ? 'disabled' : ''}>${v > sal ? 'Saldo fake insuficiente' : 'Criar mesa'}</button><button class="btn esc" data-a="trcancela">Cancelar</button><p class="mini c">A aposta sai do saldo agora. Se você sair antes de começar, ela volta.</p></section>` : ''}
  <div class="cab tkcab"><h3>Mesas abertas</h3>${ab.length ? `<small class="fraco">${plural(ab.length, 'mesa')}</small>` : ''}</div>
  ${ab.map(x => `<section class="painel tkmesa"><div class="tkvs">${lugares(x, true, x.valor > sal || S.ocupado)}</div><div class="tkap"><span><small>APOSTA</small><b class="mono am">${cabeR(x.valor)}</b></span><span><small>PRÊMIO</small><b class="mono vd">${cabeR(x.valor * 2)}</b></span>${x.valor > sal ? '<em>Saldo insuficiente</em>' : ''}</div></section>`).join('') || '<p class="tkvazio">Nenhuma mesa aberta agora. Crie uma e chame um amigo.</p>'}
  ${rol.length ? `<h3 class="tkcab">Jogando agora</h3>${rol.map(x => `<div class="tkrol">${x.js.filter((_, i) => duplaDe(i) === 0).map(j => jav(j, 'p')).join('')}<b>${x.js.filter((_, i) => duplaDe(i) === 0).map(j => esc(j.nome)).join(' e ')}</b><strong class="mono">${x.pts[0]} × ${x.pts[1]}</strong><b class="dr">${x.js.filter((_, i) => duplaDe(i) === 1).map(j => esc(j.nome)).join(' e ')}</b>${x.js.filter((_, i) => duplaDe(i) === 1).map(j => jav(j, 'p')).join('')}</div>`).join('')}` : ''}
  <section class="painel tkreg"><button class="tkab" data-a="trregras" aria-expanded="${!!TR.regras}">Regras e força das cartas ${TR.regras ? IC.cima : IC.baixo}</button>${TR.regras ? `${forcaCartas()}<ul><li>São 27 cartas: sem 5 e 6, e o único 4 é o zap.</li><li>A mão normal vale 1 ponto e a partida vai até 12.</li><li>Quem está com 11 pontos não pode pedir truco nem aumentar. O outro lado pode.</li><li>Todos apostam o mesmo valor ao entrar. Sair com a partida rolando perde a aposta.</li></ul>` : ''}</section></div>`;
}
function lugares(x, entra, trava) {
  const L = d => x.js.map((j, i) => [j, i]).filter(([, i]) => duplaDe(i) === d).map(([j, i]) => j.id ? `<span class="tkl1">${jav(j, 'm')}<b>${esc(j.nome)}</b></span>` : entra ? `<button class="tkl1 livre" data-a="trentra" data-v="${esc(x.id)}" data-k="${i}" ${trava ? 'disabled' : ''}><span>+</span><b>Entrar</b></button>` : '<span class="tkl1 livre"><span>?</span><b>Livre</b></span>').join('');
  return `<div>${L(0)}</div><strong>VS</strong><div>${L(1)}</div>`;
}
function mesaTruco(m) {
  const eui = m.js.findIndex(j => j.id === S.eu), d = duplaDe(eui), o = 1 - d, L = x => x === d ? 'nos' : 'eles', bola = p => `<i class="tkp">${Array.from({ length: 12 }, (_, i) => `<u class="${i < p ? 'on' : ''}"></u>`).join('')}</i>`;
  const topo = v => `<header><button class="red2" data-a="trlobby" aria-label="Voltar para o Truco">${IC.volta}</button><div class="tkpl"><div class="nos"><small>${m.n === 2 ? 'VOCÊ' : 'NÓS'}</small><b class="mono">${m.pts[d]}</b>${bola(m.pts[d])}</div>${v ? `<div class="tkv v${m.vale || 1}"><small>VALE</small><b class="mono">${m.vale || 1}</b></div>` : '<div class="tkv"><b>×</b></div>'}<div class="eles"><small>${m.n === 2 ? esc(m.js[1 - eui].nome || 'ELE') : 'ELES'}</small><b class="mono">${m.pts[o]}</b>${bola(m.pts[o])}</div></div><span class="tkdir"><button class="red2" data-a="trajuda" aria-label="Força das cartas">?</button><button class="red2 vm" data-a="trsaindo" aria-label="Sair da partida" ${m.st === 'fim' ? 'hidden' : ''}><svg class="ic" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button></span></header>`;
  const extra = TR.saindo ? `<div class="modal"><div class="painel c"><h3 class="c">Sair da mesa?</h3><p>${m.st === 'jogando' ? 'A partida já começou: saindo agora, você perde a aposta.' : 'Sua aposta volta para o saldo.'}</p><button class="btn vermelho" data-a="trsai" data-v="${esc(m.id)}">Sair mesmo</button><button class="btn esc" data-a="trficar">Continuar aqui</button></div></div>` : TR.ajuda ? `<div class="modal"><div class="painel"><h3>Força das cartas<button class="limpar" data-a="trajuda" aria-label="Fechar">${IC.x}</button></h3>${forcaCartas()}</div></div>` : '';
  if (m.st === 'aberta') return `<div class="tmesa">${topo()}<div class="feltro"><div class="tkfim">${convitesMesa(m)}<h2>Esperando jogadores</h2><div class="tkvs">${lugares(m)}</div><p>${m.js.filter(j => j.id).length} de ${m.n} na mesa · aposta de <b class="mono am">${real(m.valor)}</b></p><p class="tkpts"><i></i><i></i><i></i></p><p class="fr2">Começa sozinha quando completar.</p></div></div>${extra || (TR.conv ? listaConvite(m) : '')}</div>`;
  if (m.st === 'fim') { const g = m.venc === d, V = m.js.filter((_, i) => duplaDe(i) === m.venc); return `<div class="tmesa">${topo()}<div class="feltro ${g ? 'vitoria' : ''}"><div class="tkfim"><div class="tkvenc">${V.map(j => `<span>${IC.coroa}${jav(j, 'g')}<b>${esc(j.nome)}</b></span>`).join('')}</div><h2>${g ? 'Você venceu!' : 'Não foi dessa vez'}</h2><p>${m.saiu ? esc(m.saiu) + ' saiu da mesa. ' : ''}${g ? `<b class="mono vd">+${real(m.valor * 2)}</b> no seu saldo.` : `${V.map(j => esc(j.nome)).join(' e ')} ${V.length > 1 ? 'levaram' : 'levou'} o prêmio.`}</p><button class="btn" data-a="trlobby">Voltar ao Truco</button></div></div>${extra}</div>`; }
  const mao = m.maos[eui].split(',').filter(Boolean), minhaVez = m.vez === eui && !m.pedido && !m.fimMao, devo = m.pedido && m.pedido.d !== d, pos = m.n === 2 ? ['eu', 'cima'] : ['eu', 'esq', 'cima', 'dir'];
  const cheia = m.mesa.length >= m.n || m.fimMao, mx = Math.max(0, ...m.mesa.map(x => FORCA(x.c))), quemPediu = m.pedido ? m.js.findIndex((j, i) => duplaDe(i) === m.pedido.d && j.nome === m.pedido.nome) : -1;
  const vez = i => m.vez === i && !m.fimMao && !m.pedido;
  const lugar = (p, i) => { const j = m.js[i], n = m.maos[i].split(',').filter(Boolean).length; return `<div class="tkj ${p} ${L(duplaDe(i))} ${vez(i) ? 'vez' : ''}"><span class="tkav">${jav(j, 'm')}</span><b>${esc(j.nome)}</b><span class="tkc">${verso(n)}</span>${quemPediu === i ? `<em class="balao">${NOMEV[m.pedido.v]}!</em>` : ''}</div>`; };
  const slot = (p, i) => { const x = m.mesa.find(x => x.i === i); return `<div class="slot s-${p}">${x ? carta(x.c, `pq ${m.maior !== 'Empate' && FORCA(x.c) === mx ? 'melhor' : cheia ? 'batida' : ''}`, '', 'k') : ''}</div>`; };
  const st = m.fimMao ? (m.fimMao.d < 0 ? 'Mão empatada: ninguém pontua' : `${m.fimMao.d === d ? (m.n === 2 ? 'Você fez' : 'Nós fizemos') : m.n === 2 ? esc(m.js[1 - eui].nome) + ' fez' : 'Eles fizeram'} ${plural(m.fimMao.pontos, 'ponto')}`) : m.pedido ? (devo ? `${esc(m.pedido.nome)} pediu ${NOMEV[m.pedido.v]}. Vale ${m.pedido.v}!` : `Esperando a resposta ao ${NOMEV[m.pedido.v].toLowerCase()}...`) : minhaVez ? 'Sua vez: toque numa carta' : `Vez de ${esc(m.js[m.vez].nome)}`;
  return `<div class="tmesa">${topo(1)}<div class="feltro"><div class="tkinfo"><span class="tkvz" aria-label="Rodadas da mão">${[0, 1, 2].map(i => `<i class="${m.vaz[i] === undefined ? '' : m.vaz[i] < 0 ? 'emp0' : L(m.vaz[i])}"></i>`).join('')}</span><small>PRÊMIO</small><b class="mono">${cabeR(m.valor * 2)}</b></div>
  ${pos.slice(1).map((p, k) => lugar(p, (eui + k + 1) % m.n)).join('')}<div class="tkslots">${pos.map((p, k) => slot(p, (eui + k) % m.n)).join('')}</div>${m.fimMao ? `<div class="tkmao ${m.fimMao.d < 0 ? '' : L(m.fimMao.d)}"><b>${m.fimMao.d < 0 ? 'Empate' : '+' + m.fimMao.pontos}</b></div>` : ''}</div>
  <div class="tkeu ${minhaVez || devo ? 'vez' : ''}"><p class="stt" role="status">${st}</p><div class="tkmaos">${mao.map((c, i) => carta(c, `${minhaVez ? 'pode' : ''} h${mao.length}${i}`, `data-a="trjoga" data-v="${esc(m.id)}" data-k="${c}" ${minhaVez ? '' : 'disabled'}`, 'h')).join('')}</div>
  <div class="acoes">${devo ? `<button class="btn" data-a="trsim" data-v="${esc(m.id)}">Aceitar</button><button class="btn vermelho" data-a="trnao" data-v="${esc(m.id)}">Correr</button>${PROX[m.pedido.v] && m.pts[d] < 11 ? `<button class="btn ambar" data-a="trpede" data-v="${esc(m.id)}">Pedir ${NOMEV[PROX[m.pedido.v]].toLowerCase()}</button>` : ''}` : m.pts[d] >= 11 ? '<span class="fr2">Com 11 pontos não dá para pedir truco</span>' : PROX[m.vale] ? `<button class="btn ambar" data-a="trpede" data-v="${esc(m.id)}" ${minhaVez && m.ultPed !== d ? '' : 'disabled'}>${{ 3: 'TRUCO!', 6: 'SEIS!', 12: 'DOZE!' }[PROX[m.vale]]}</button>` : '<span class="fr2">A mão já está valendo 12</span>'}</div></div>${extra}</div>`;
}

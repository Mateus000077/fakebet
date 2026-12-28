// Últimas apostas de cada jogador, para o painel do Adm. O cassino e o Truco ficam em salas/ult_<conta>, com as 30 mais recentes;
// futebol, tênis e tênis de mesa já ficam guardados em "apostas"
const UL = { conta: null, L: [], sai: new Set(), sujo: false, t: 0 }, ULMAX = 30;
const corta = (t, n = 150) => t.length > n ? t.slice(0, n - 1).replace(/[ ,·]+$/, '') + '…' : t;
function contaUl() { if (UL.conta !== S.eu) { salvarUl(); UL.conta = S.eu; UL.L = []; UL.sai = new Set(); } return S.eu && !eu()?.adm && !S.leitura; }
function sujarUl() { UL.sujo = true; if (!UL.t) UL.t = setTimeout(salvarUl, 2000); }
// i = código da aposta, g = jogo, v = valor, d = no que apostou, q = documento da aposta, k = rodada
function regAp(i, g, v, d, q, k = '') { if (!contaUl()) return; const a = UL.L.find(x => x.i === i); if (a) Object.assign(a, { v, d: corta(d) }); else UL.L = [{ i, g, v, d: corta(d), q, k, em: Date.now() }, ...UL.L].slice(0, ULMAX); UL.sai.delete(i); sujarUl(); }
function fimAp(i, p, r = '') { const a = contaUl() && UL.L.find(x => x.i === i); if (!a || a.p !== undefined) return; a.p = p; if (r) a.r = r; sujarUl(); }
function tiraAp(i) { if (!contaUl()) return; UL.L = UL.L.filter(x => x.i !== i); UL.sai.add(i); sujarUl(); }
async function salvarUl() {
  clearTimeout(UL.t); UL.t = 0; if (!UL.sujo || !UL.conta || !db) return; UL.sujo = false; const c = UL.conta, meus = JSON.parse(JSON.stringify(UL.L)), fora = new Set([...UL.sai, ...meus.map(x => x.i)]), p = 'salas/ult_' + c;
  const junta = L => [...meus, ...(L || []).filter(x => !fora.has(x.i))].sort((a, b) => b.em - a.em).slice(0, ULMAX);
  try { if (!await mexer(p, d => ({ L: junta(d.L) }))) await criarSe(p, { st: 'ult', L: junta() }); } catch (e) { console.warn(e); if (UL.conta === c) UL.sujo = true; }
}
addEventListener('pagehide', () => { salvarUl(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) salvarUl(); });
// Bac Bo, Roleta e Truco: o resultado pode ser fechado pelo aparelho de outra pessoa, então confere aqui
setInterval(() => {
  if (!S.eu || UL.conta !== S.eu) return;
  for (const a of UL.L) {
    if (a.p !== undefined) continue;
    if (a.g === 'bacbo') { const x = S.bacap[a.k + '_' + S.eu], d = S.bacrod[a.k]?.d, ag = rodadaAgora(); if (x && d && (a.k < ag || a.k === ag && segundo() >= 21)) fimAp(a.i, ganhoBac(x, d), `Deu Jogador ${d[0] + d[1]} × ${d[2] + d[3]} Banca`); }
    else if (a.g === 'roleta') { const x = S.rolap[a.k + '_' + S.eu], n = S.rolrod[a.k]?.n, ag = rRod(); if (x && n !== undefined && (a.k < ag || a.k === ag && rSeg() >= RGIRA)) fimAp(a.i, ganhoRol(x.ap || {}, n), `Caiu no ${n}`); }
    else if (a.g === 'truco') { const m = S.mesas[a.k]; if (!m) continue; if (m.st === 'jogando') { const d = descTr(m, S.eu); if (d !== a.d) { a.d = d; sujarUl(); } } else { const x = resUl(a, m, S.eu); if (x) fimAp(a.i, x.p, x.r); } }
  }
}, 1000);
function descTr(m, id) { const i = m.js.findIndex(j => j.id === id), n = f => m.js.filter((j, k) => j.id && k !== i && f(k)).map(j => j.nome).join(' e '), com = n(k => duplaDe(k) === duplaDe(i)), contra = n(k => duplaDe(k) !== duplaDe(i)); return corta(`${m.n === 2 ? '1x1' : '2x2'}${com ? ' com ' + com : ''}${contra ? ' contra ' + contra : ''}`); }
// Resultado a partir do documento da aposta: null = ainda aberta
function resUl(a, x, id) {
  const some = { p: null, r: 'Sem resultado salvo' }; if (!x) return some;
  if (a.g === 'truco') { const i = x.js.findIndex(j => j.id === id); return x.st === 'fim' && i >= 0 ? { p: duplaDe(i) === x.venc ? x.valor * 2 : 0, r: x.saiu ? `${x.saiu} saiu da partida` : `Placar ${x.pts[duplaDe(i)]} × ${x.pts[1 - duplaDe(i)]}` } : x.st === 'cancelada' ? some : null; }
  if (a.g === 'mines') return x.id !== a.k ? some : x.st === 'jogando' ? null : { p: x.g || 0, r: '' };
  if (a.g === 'estudio' && x.r !== a.k) return some; return x.pago === undefined ? null : { p: x.pago, r: a.g === 'aviao' && x.m ? 'Sacou em ' + fx(x.m) : '' };
}

// Tela do Adm
const AU = { id: null, L: null, ap: null, res: {}, fora: [], max: 10, h: false };
function ligarUlt() { // só ouve o jogador que está aberto na tela
  const id = S.aba === 'adm' && eu()?.adm && AD.id || null; if (id === AU.id) return; AU.fora.splice(0).forEach(f => f()); Object.assign(AU, { id, L: null, ap: null, res: {}, max: 10, h: false }); if (!id) return;
  const g = f => s => { if (AU.id !== id) return; f(s); render(); }, e = k => x => { console.warn(x); if (AU.id === id) { AU[k] ||= []; render(); } };
  AU.fora = [db.doc('salas/ult_' + id).onSnapshot(g(s => { const d = s.data(); AU.L = d?.L || []; AU.h = !!d?.h; conferirUl(); if (!AU.h) buscarAntigas(id); }), e('L')), db.collection('apostas').where('conta', '==', id).limit(300).onSnapshot(g(s => { AU.ap = s.docs.map(d => ({ ...d.data(), id: d.id })); }), e('ap'))];
}
// Apostas de cassino e Truco feitas antes deste registro existir: procura uma vez por jogador nos documentos de cada jogo e guarda no registro
const buscando = new Set();
async function buscarAntigas(id) {
  if (buscando.has(id)) return; buscando.add(id); const V = [], tenta = async f => { try { await f(); } catch (e) { console.warn(e); return false; } return true; }, le = async p => (await db.doc(p).get()).data(), NOME = firebase.firestore.FieldPath.documentId();
  // o código do documento começa pela rodada, então dá para pedir só as mais novas; se vier pouco, olha mais para trás
  const novas = (col, pre, r, passos) => faixa(col, pre, r, passos).catch(async e => { console.warn(e); return (await db.collection(col).where('conta', '==', id).limit(500).get()).docs.map(d => ({ ...d.data(), id: d.id })).filter(d => d.id.startsWith(pre)); });
  const faixa = async (col, pre, r, passos) => { let D = []; for (const n of passos) { const a = pre + Math.max(0, r - n); D = (await db.collection(col).where('conta', '==', id).where(NOME, '>=', a).where(NOME, '<=', pre + r + '_~').limit(500).get()).docs.map(d => ({ ...d.data(), id: d.id })); if (D.length >= 10) break; } return D; };
  const ok = await Promise.all([
    tenta(async () => { for (const x of (await novas('bacap', '', rodadaAgora(), [240, 2880, 20160, 86400])).filter(totAp).sort((a, b) => b.r - a.r).slice(0, 15)) { const d = x.pago === undefined ? 0 : (await le('bacrod/' + x.r))?.d; V.push({ i: 'b' + x.r, g: 'bacbo', v: totAp(x), d: ['j', 'b', 'e'].filter(k => x[k]).map(k => `${AREA[k]} ${real(x[k])}`).join(' · '), q: 'bacap/' + x.id, k: x.r, em: x.r * 30000, p: x.pago, r: d ? `Deu Jogador ${d[0] + d[1]} × ${d[2] + d[3]} Banca` : '' }); } }),
    tenta(async () => { for (const x of (await novas('rolap', '', rRod(), [200, 2160, 15120, 64800])).filter(x => somaR(x.ap)).sort((a, b) => b.r - a.r).slice(0, 15)) { const n = x.pago === undefined ? undefined : (await le('rolrod/' + x.r))?.n; V.push({ i: 'r' + x.r, g: 'roleta', v: somaR(x.ap), d: Object.entries(x.ap).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${nomeAp(k)} ${real(v)}`).join(' · '), q: 'rolap/' + x.id, k: x.r, em: x.r * RD * 1000, p: x.pago, r: n === undefined ? '' : `Caiu no ${n}` }); } }),
    tenta(async () => { const n = (await le('salas/aviao'))?.n; if (!n) return; const base = 10 ** (String(n).length - 1); for (const x of (await novas('salas', 'av_', n, [100, 400, 3000].map(k => Math.min(k, n - base)))).filter(x => x.st === 'av' && !x.cancel).sort((a, b) => b.ini - a.ini).slice(0, 20)) V.push({ i: 'salas/' + x.id, g: 'aviao', v: x.v, d: x.alvo ? `Saque automático em ${fx(x.alvo)}` : 'Saque manual', q: 'salas/' + x.id, k: x.n, em: x.ini, p: x.pago, r: x.m ? `Sacou em ${fx(x.m)}` : x.pago === undefined ? '' : `O avião foi embora em ${fx(x.x)}` }); }),
    tenta(async () => { const x = await le('salas/min_' + id), em = parseInt(String(x?.id).slice(0, 8), 36); if (!x || !(em > 1.7e12 && em <= Date.now())) return; const n = x.ab ? x.ab.split(',').length : 0; V.push({ i: 'm' + x.id, g: 'mines', v: x.v, d: plural(x.n, 'mina'), q: 'salas/min_' + id, k: x.id, em, p: x.st === 'jogando' ? undefined : x.g || 0, r: x.st === 'jogando' ? '' : x.g ? `Sacou com ${plural(n, 'estrela')}` : 'Achou a mina' }); }),
    tenta(async () => { const x = await le('salas/fs_' + id); if (!x || !totE(x)) return; V.push({ i: 'e' + x.r, g: 'estudio', v: totE(x), d: ['c', 'f', 'e'].filter(k => x[k]).map(k => `${NOMEE[k]} ${real(x[k])}`).join(' · '), q: 'salas/fs_' + id, k: x.r, em: x.r * EST, p: x.pago, r: '' }); }),
    tenta(async () => { for (const s of (await db.collection('mesas').orderBy('em', 'desc').limit(60).get()).docs) { const m = { ...s.data(), id: s.id }; if (!m.js?.some(j => j.id === id) || m.st === 'cancelada') continue; const x = resUl({ g: 'truco' }, m, id); V.push({ i: 't' + m.id, g: 'truco', v: m.valor, d: descTr(m, id), q: 'mesas/' + m.id, k: m.id, em: m.em, p: x?.p ?? undefined, r: x?.r || '' }); } })
  ]);
  const L = JSON.parse(JSON.stringify(V.map(x => ({ ...x, d: corta(x.d) })))), h = ok.every(Boolean) ? { h: 1 } : {}, p = 'salas/ult_' + id, junta = A => { const tem = new Set((A || []).map(x => x.i)); return [...(A || []), ...L.filter(x => !tem.has(x.i))].sort((a, b) => b.em - a.em).slice(0, ULMAX); };
  if (AU.id === id) { AU.h = true; AU.L = junta(AU.L); render(); }
  await tenta(async () => { if (!await mexer(p, d => ({ L: junta(d.L), ...h }))) await criarSe(p, { st: 'ult', L: junta(), ...h }); });
}
async function conferirUl() { // aposta que ficou sem resultado porque a pessoa fechou o site antes
  const id = AU.id; if (!id) return; for (const a of AU.L || []) if (a.p === undefined && a.q && Date.now() - a.em > 60000 && !AU.res[a.i]) { AU.res[a.i] = 1; try { const x = resUl(a, (await db.doc(a.q).get()).data(), id); if (AU.id !== id) return; AU.res[a.i] = x; if (x) render(); } catch (e) { console.warn(e); AU.res[a.i] = null; } }
}
setInterval(() => { if (AU.id && !document.hidden) conferirUl(); }, 30000);
const nomeAba = v => { const a = ABAS.find(x => x[0] === v); return a ? `${a[1]} ${a[2]}` : v === 'config' ? '⚙️ Configurações' : ''; };
const ondeEsta = c => { const n = nomeAba(c.onde); return n ? `Online em ${n}` : 'Online agora'; };
function cardUl(b) {
  const esp = !!b.sels, o = !esp && b.p === undefined && AU.res[b.i]?.r !== undefined ? AU.res[b.i] : b, p = esp ? b.st === 'pendente' ? undefined : b.pago || 0 : o.p, v = esp ? b.valor : b.v;
  const [st, tx] = p === undefined ? ['pendente', 'Em aberto'] : p === null ? ['', 'Encerrada'] : p > v ? ['ganho', 'Ganhou'] : p === v ? ['', 'Devolvida'] : p ? ['perdido', 'Voltou uma parte'] : ['perdido', 'Perdeu'];
  const jogo = esp ? [...new Set(b.sels.map(s => nomeAba(s.esp)).filter(Boolean))].join(' + ') || 'Esportes' : nomeAba(b.g) || b.g, R = { g: '✅', p: '❌', v: '➖' };
  const meio = esp ? b.sels.map(s => `<p>${R[s.r] || '⏳'} <b>${esc(s.n)}</b> <span>${esc(s.m)} · ${esc(s.jogo)}${placarDe(s.j)}</span></p>`).join('') : `<p>${esc(b.d)}${o.r ? ` <span>· ${esc(o.r)}</span>` : ''}</p>`;
  const num = [['Apostou', real(v)], ...(esp ? [['Odd', num2(b.odd)]] : []), p === undefined ? esp ? ['Pode ganhar', real(b.ret)] : null : p === null ? null : ['Recebeu', real(p)], p === undefined || p === null ? null : [p >= v ? 'Lucro' : 'Prejuízo', real(Math.abs(p - v)), p > v ? 'vd' : p < v ? 'vm' : '']].filter(Boolean);
  return `<article class="ula ${st}"><header><b>${jogo}</b><span class="tag ${st}">${tx}</span></header><time class="mono">${quando(b.em)}</time>${meio}<dl>${num.map(([a, x, c]) => `<div><dt>${a}</dt><dd class="mono ${c || ''}">${x}</dd></div>`).join('')}</dl></article>`;
}
const VIS = [['cas', '🎰 Cassino e Truco'], ['esp', '⚽ Esportes'], ['conta', '💰 Saldo e conta']];
const abasUl = () => `<div class="ulab">${VIS.map(([k, n]) => `<button class="${AD.ver === k ? 'on' : ''}" data-a="adver" data-v="${k}" aria-pressed="${AD.ver === k}">${n}</button>`).join('')}</div>`;
function ultimasAp(c) {
  const cas = AD.ver === 'cas', F = AU.id === c.id && (cas ? AU.L : AU.ap); if (!F || cas && !AU.h && !F.length) return '<p class="nada">Carregando apostas...</p>'; const T = [...F].sort((a, b) => b.em - a.em), L = T.slice(0, AU.max);
  return `<h4 class="ulh">${T.length > 1 ? `Últimas ${L.length} apostas` : 'Últimas apostas'}</h4><div class="ull">${L.map(cardUl).join('') || `<p class="nada">Nenhuma aposta ${cas ? 'de cassino ou Truco' : 'esportiva'} registrada.</p>`}</div>${T.length > L.length ? `<button class="chip vdt maisj" data-a="admais">Mostrar mais apostas (${T.length - L.length})</button>` : ''}`;
}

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
const AU = { id: null, L: null, ap: null, res: {}, fora: [], max: 5 };
function ligarUlt() { // só ouve o jogador que está aberto na tela
  const id = S.aba === 'adm' && eu()?.adm && AD.id || null; if (id === AU.id) return; AU.fora.splice(0).forEach(f => f()); Object.assign(AU, { id, L: null, ap: null, res: {}, max: 5 }); if (!id) return;
  const g = f => s => { if (AU.id !== id) return; f(s); render(); }, e = k => x => { console.warn(x); if (AU.id === id) { AU[k] ||= []; render(); } };
  AU.fora = [db.doc('salas/ult_' + id).onSnapshot(g(s => { AU.L = s.data()?.L || []; conferirUl(); }), e('L')), db.collection('apostas').where('conta', '==', id).limit(300).onSnapshot(g(s => { AU.ap = s.docs.map(d => ({ ...d.data(), id: d.id })); }), e('ap'))];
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
function ultimasAp(c) {
  if (AU.id !== c.id || !AU.L || !AU.ap) return '<h4 class="ulh">Últimas apostas</h4><p class="nada">Carregando apostas...</p>'; const T = [...AU.L, ...AU.ap].sort((a, b) => b.em - a.em), L = T.slice(0, AU.max);
  return `<h4 class="ulh">Últimas apostas</h4><div class="ull">${L.map(cardUl).join('') || '<p class="nada">Nenhuma aposta registrada ainda.</p>'}</div>${T.length > L.length ? `<button class="chip vdt maisj" data-a="admais">Mostrar mais apostas (${T.length - L.length})</button>` : ''}`;
}

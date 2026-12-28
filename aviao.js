// Aviãozinho: o multiplicador sobe até o avião ir embora. Rodada única para todo mundo (documento salas/aviao)
const AVK = .07, AVESP = 7000, AVPOS = 3400; // velocidade da subida, tempo de aposta, pausa depois do voo
const mAv = ms => Math.max(100, Math.floor(100 * Math.exp(AVK * Math.max(0, ms) / 1000) + 1e-9));
const tAv = x => Math.log(x / 100) / AVK * 1000;
const fx = m => (m / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'x';
const corM = m => m >= 1000 ? 'rosa' : m >= 200 ? 'roxo' : 'azul';
// Chance de chegar em X = 0,97 ÷ X: a casa fica com 3%
const sorteio = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); const u = (a[0] * 2097152 + (a[1] >>> 11) + 1) / 9007199254740992; return Math.max(100, Math.min(1000000, Math.floor(97 / u))); };
const novoPainel = () => ({ v: 1000, modo: 'manual', saqueAuto: false, alvo: '2,00', ap: null, rod: 0, pede: false, cfg: false, esc: 10, perda: '', ganho: '', unico: '', ini: 0, ult: 0 });
const AV = { r: null, P: [novoPainel(), novoPainel()], dois: true, aba: 'todas', bets: {}, ant: {}, chat: [], txt: '', som: true, msg: [], ajuda: false, menu: false, histAb: false };
const fimAv = r => r.ini + tAv(r.x);
const faseAv = (r, ag = agora()) => !r ? 'nada' : ag < r.ini ? 'espera' : ag < fimAv(r) ? 'voo' : 'fim';
const minhasAv = (nova) => { const k = 'fb_av_' + S.eu; let L = []; try { L = JSON.parse(localStorage.getItem(k)) || []; } catch { } if (nova) { L.unshift(nova); L = L.slice(0, 60); try { localStorage.setItem(k, JSON.stringify(L)); } catch { } AV.minhas = L; } return L; };
let avCtx; function avSom(t) { if (!AV.som || S.aba !== 'aviao') return; try { avCtx ||= new AudioContext(); const o = avCtx.createOscillator(), g = avCtx.createGain(), n = avCtx.currentTime, [a, b, d, tp] = { sobe: [180, 420, .7, 'sawtooth'], foi: [420, 70, .6, 'sawtooth'], saque: [660, 1320, .25, 'triangle'], toque: [520, 520, .06, 'triangle'] }[t]; o.type = tp; o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + d); g.gain.setValueAtTime(.05, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(avCtx.destination); o.start(); o.stop(n + d); } catch { } }

// A mesa mudou para salas/aviao2 em 28/12/2026: quem ficou com o site aberto na versão antiga, que usava o relógio do celular, precisa atualizar a página para jogar
async function novaMesaAv() {
  const v = (await db.doc('salas/aviao').get()).data() || {}; await criarSe('salas/aviao2', { st: 'aviao2', n: (v.n || 1000) + 1, ini: agora() + AVESP, x: sorteio(), hist: v.hist || [], top: v.top || [] });
  await mexer('salas/aviao', d => d.st === 'aviao' ? { st: 'antiga' } : null);
}
function ligarAviao() {
  ouvir(db.collection('salas').where('st', '==', 'aviao2').limit(1), s => { const d = s.docs[0]; if (d) chegouRodada(d.data()); else novaMesaAv().catch(e => console.warn(e)); });
}
function chegouRodada(r) {
  const nova = AV.r?.n !== r.n; AV.r = r; if (!nova) return; AV.ant = AV.bets; AV.bets = {}; AV.voou = false; AV.parar?.();
  AV.parar = db.collection('salas').where('n', '==', r.n).onSnapshot(s => { s.docs.forEach(d => { const x = d.data(); if (x.st === 'av') AV.bets[d.id] = { ...x, id: d.id }; }); }, e => console.warn(e));
}
const idAv = (n, p) => `salas/av_${n}_${S.eu}_${p}`;
function avisoAv(t, tipo = '') { const o = { t, tipo, id: Math.random() }; AV.msg = [o, ...AV.msg].slice(0, 2); setTimeout(() => { AV.msg = AV.msg.filter(x => x !== o); }, 3200); }
const alvoDe = P => { const n = Math.round(parseFloat(String(P.alvo).replace(',', '.')) * 100); return n >= 101 ? Math.min(n, 1000000) : 0; };

// Aposta, cancela, saca
async function apostarAv(p) {
  const P = AV.P[p], r = AV.r; if (P.ap && P.ap.st !== 'fila') return; if (!RL.certo) return P.ap ? 0 : avisoAv('Acertando a hora com o servidor. Tente de novo em um instante.', 'ruim'); if (P.v < 100) return avisoAv('A aposta mínima é R$ 1,00.', 'ruim'); if (P.v > saldoVivo()) { P.ap = null; P.rod = 0; return avisoAv('Saldo fake insuficiente.', 'ruim'); }
  if (faseAv(r) !== 'espera' || r.ini - agora() < 500) { P.ap = { st: 'fila' }; return; }
  const c = eu(), ap = P.ap = { st: 'indo', n: r.n, x: r.x, ini: r.ini, v: P.v, alvo: P.saqueAuto ? alvoDe(P) : 0, id: idAv(r.n, p), dono: S.eu }; avSom('toque'); regAp(ap.id, 'aviao', ap.v, ap.alvo ? `Saque automático em ${fx(ap.alvo)}` : 'Saque manual', ap.id, ap.n);
  try { await mover(ap.v); const d = { st: 'av', av: true, n: ap.n, x: ap.x, ini: ap.ini, conta: c.id, nome: nomePub(c), avatar: avPub(c).avatar, cor: avPub(c).cor, v: ap.v, alvo: ap.alvo, p }; AV.bets[ap.id.slice(6)] = { ...d, id: ap.id.slice(6) }; await db.doc(ap.id).set(d); ap.st = 'ok'; }
  catch (e) { tiraAp(ap.id); if (P.ap === ap) P.ap = null; P.rod = 0; delete AV.bets[ap.id.slice(6)]; avisoAv(e.code ? 'Não deu para salvar a aposta.' : e.message, 'ruim'); }
}
async function cancelarAv(p) {
  const P = AV.P[p], ap = P.ap; P.rod = 0; if (!ap) return; if (ap.st === 'fila') { P.ap = null; return; } if (ap.st !== 'ok' || agora() > ap.ini - 250) return; ap.st = 'cancel';
  try { let ok; await mexer(ap.id, x => { ok = false; if (x.pago !== undefined) return null; ok = true; return { pago: x.v, cancel: true, av: false }; }); delete AV.bets[ap.id.slice(6)]; if (ok) { tiraAp(ap.id); await mover(-ap.v); } } catch (e) { console.warn(e); } if (P.ap === ap) P.ap = null;
}
async function sacarAv(p, m) {
  const P = AV.P[p], ap = P.ap; if (!ap || ap.m || (ap.st !== 'ok' && ap.st !== 'indo')) return; ap.m = m; const g = Math.floor(ap.v * m / 100); ap.g = g; if (ap.dono === S.eu) fimAp(ap.id, g, `Sacou em ${fx(m)}`); avisoAv(`Você sacou em ${fx(m)} e ganhou ${real(g)}`, 'bom'); avSom('saque'); const b = AV.bets[ap.id.slice(6)]; if (b) { b.m = m; b.pago = g; }
  minhasAv({ em: agora(), v: ap.v, m, g, x: 0, n: ap.n }); await pagarAv(ap.id, m, g, ap.dono);
}
async function pagarAv(id, m, g, dono) {
  for (let i = 0; i < 4; i++) try { let ok; const r = await mexer(id, x => { ok = false; if (x.pago !== undefined) return null; ok = true; return { pago: g, m, av: false }; }); if (!r && !ok && i < 3 && AV.P.some(P => P.ap?.id === id && P.ap.st === 'indo')) { await wait(400); continue; } if (ok && g) await (dono === S.eu ? mover(-g) : creditar(dono, g)); return; } catch (e) { console.warn(e); await wait(700); }
}
// Fecha apostas de voos que já acabaram: paga o saque automático ou registra a perda
function fecharAv(P, p) {
  const ap = P.ap; if (!ap || ap.st !== 'ok' || agora() < ap.ini + tAv(ap.x)) return; if (!ap.m && ap.alvo && ap.alvo <= ap.x) sacarAv(p, ap.alvo);
  if (!ap.m) { if (ap.dono === S.eu) fimAp(ap.id, 0, `O avião foi embora em ${fx(ap.x)}`); minhasAv({ em: agora(), v: ap.v, m: 0, g: 0, x: ap.x, n: ap.n }); pagarAv(ap.id, 0, 0, ap.dono); } P.ap = null; const lucro = (ap.g || 0) - ap.v;
  if (P.rod > 0) { P.rod--; P.saldo += lucro; const L = k => lerValor(P[k]); if (L('perda') && -P.saldo >= L('perda') || L('ganho') && P.saldo >= L('ganho') || L('unico') && lucro >= L('unico')) { P.rod = 0; avisoAv('O automático parou: chegou no limite que você colocou.'); } if (P.rod > 0) P.ap = { st: 'fila' }; }
}
async function recuperarAv() { // apostas abertas de uma visita anterior
  try { const s = await db.collection('salas').where('conta', '==', S.eu).where('av', '==', true).get(); for (const d of s.docs) { const x = d.data(); if (AV.P.some(P => P.ap?.id === 'salas/' + d.id)) continue; if (agora() < x.ini + tAv(x.x)) { const P = AV.P[x.p]; if (P && !P.ap) { P.ap = { st: 'ok', n: x.n, x: x.x, ini: x.ini, v: x.v, alvo: x.alvo, id: 'salas/' + d.id, dono: S.eu }; continue; } } const g = x.alvo && x.alvo <= x.x ? Math.floor(x.v * x.alvo / 100) : 0; await pagarAv('salas/' + d.id, g ? x.alvo : 0, g, S.eu); } } catch (e) { console.warn(e); }
}
async function proximaAv() {
  const r = AV.r; if (AV.criando || document.hidden && !AV.P.some(P => P.ap || P.rod)) return; AV.criando = true;
  try {
    const top = [...(r.top || []), ...Object.values(AV.bets).filter(b => b.m && !b.cancel && !S.contas[b.conta]?.adm).map(b => ({ nome: b.nome, avatar: b.avatar, cor: b.cor, m: b.m, v: b.v, em: r.ini }))].sort((a, b) => b.m - a.m).slice(0, 15);
    await mexer('salas/aviao2', d => d.n === r.n && agora() >= fimAv(d) + AVPOS ? { n: d.n + 1, ini: agora() + AVESP, x: sorteio(), hist: [d.x, ...(d.hist || [])].slice(0, 40), top } : null);
  } catch (e) { console.warn(e); await wait(1500); } AV.criando = false;
}
setInterval(() => {
  if (!S.eu || S.leitura) return; if (!AV.r) return AV.P.forEach(fecharAv); // aposta de outra visita, sem abrir o jogo
  const r = AV.r, ag = agora(), f = faseAv(r, ag), usa = S.aba === 'aviao' || AV.P.some(P => P.ap || P.rod);
  AV.P.forEach((P, p) => { const ap = P.ap; if (ap?.st === 'ok' && !ap.m && ap.alvo && ap.alvo <= ap.x && mAv(ag - ap.ini) >= ap.alvo && ag >= ap.ini) sacarAv(p, ap.alvo); fecharAv(P, p); if (P.ap?.st === 'fila' && f === 'espera' && r.ini - ag > 600) apostarAv(p); });
  if (f === 'voo' && !AV.voou) { AV.voou = 1; avSom('sobe'); } if (f === 'fim' && AV.voou !== 2) { AV.voou = 2; avSom('foi'); }
  if (usa && ag > fimAv(r) + AVPOS + (AV.jit ||= Math.random() * 500)) proximaAv(); avTick();
}, 80);

const RAPIDOS = [[10, '10'], [100, '100'], [1000, '1K'], [10000, '10K'], [1e6, '1M'], [1e9, '1B']];
const cent = v => (v / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function painelAv(p) {
  return `<section class="avp" id="avp${p}"><div class="avt"><div class="seg2"><button data-a="avmodo" data-k="${p}" data-v="manual">Aposta</button><button data-a="avmodo" data-k="${p}" data-v="auto">Automático</button></div><button class="avx" data-a="avdois" aria-label="${p ? 'Fechar' : 'Abrir'} o segundo painel">${p ? '−' : '+'}</button></div>
  <div class="avc"><div class="avl"><div class="step"><button data-a="avmenos" data-k="${p}" aria-label="Diminuir">−</button><input id="avv${p}" class="mono" data-i="avv${p}" inputmode="decimal" aria-label="Valor da aposta ${p + 1}" autocomplete="off"><button data-a="avmais" data-k="${p}" aria-label="Aumentar">+</button></div><div class="rapi">${RAPIDOS.map(([n, t]) => `<button data-a="avrap" data-k="${p}" data-v="${n}">${t}</button>`).join('')}<button data-a="avdob" data-k="${p}">2x</button><button data-a="avmax" data-k="${p}">Tudo</button></div></div><button class="avb" id="avb${p}" data-a="avbotao" data-k="${p}"><span></span><b></b></button></div>
  <div class="avauto"><button class="autoj" data-a="avauto" data-k="${p}" id="avj${p}">Jogo automático</button><button class="chave2" role="switch" data-a="avsw" data-k="${p}" id="avs${p}"><span>Saque automático</span><i></i></button><label class="alvo"><input id="ava${p}" class="mono" data-i="ava${p}" inputmode="decimal" aria-label="Sacar em" autocomplete="off"><em>x</em></label></div></section>`;
}
function telaAv() {
  return `<div class="avi" id="avi"><header><span class="bdupla">${btMenu}${btVolta}</span><b class="avn">Aviãozinho</b><span class="bsal mono"><b id="avsal"></b></span><button class="red2" data-a="avmenu" aria-label="Opções do jogo">⋯</button></header><div id="avm"></div>
  <div class="avh"><div id="avh"></div><button data-a="avhist" aria-label="Ver mais rodadas">${IC.hist}</button></div><div id="avhx"></div>
  <div class="avg"><main class="avpal"><canvas id="avcv"></canvas><div class="avtx" id="avtx" role="status"></div><div class="avmsg" id="avmsg"></div></main><div class="avps" id="avps">${painelAv(0)}${painelAv(1)}</div>
  <aside class="avlist"><div class="seg3">${[['todas', 'Todas'], ['minhas', 'Minhas'], ['top', 'Top'], ['chat', 'Chat']].map(([k, n]) => `<button data-a="avaba" data-v="${k}">${n}</button>`).join('')}</div><div id="avli"></div><form class="avch" data-f="avchat"><input id="avtxt" data-i="avtxt" maxlength="120" placeholder="Escreva para todo mundo" aria-label="Mensagem" autocomplete="off"><button class="bt">Enviar</button></form></aside></div><div id="avmod"></div></div>`;
}
const linhaAv = b => `<div class="avli ${b.m ? 'ok' : ''}">${b.nome ? av(b, 'p') : ''}<span>${esc(b.nome || quando(b.em))}</span><i class="mono">${realC(b.v)}</i><em class="${b.m ? corM(b.m) : ''}">${b.m ? fx(b.m) : b.x ? '—' : ''}</em><i class="mono g">${b.m ? realC(b.g ?? b.pago) : ''}</i></div>`;
function avTick() {
  if (S.aba !== 'aviao' || !$('#avi') || !eu()) return; if (!AV.raf) AV.raf = requestAnimationFrame(voar); const r = AV.r, ag = agora(), f = faseAv(r, ag); setT('avsal', realC(saldoVivo())); const m = r ? mAv(ag - r.ini) : 100;
  setH('avh', (r?.hist || []).slice(0, 24).map(x => `<b class="${corM(x)}">${fx(x)}</b>`).join('') || '<small>As rodadas aparecem aqui</small>'); setH('avhx', AV.histAb ? `<div class="avhx"><h4>Últimas rodadas</h4>${(r?.hist || []).map(x => `<b class="${corM(x)}">${fx(x)}</b>`).join('')}</div>` : '');
  const e = $('#avtx'); e.className = 'avtx ' + f; if (f === 'espera') { const q = (r.ini - ag) / AVESP; if (!e.querySelector('.esp')) { e._h = 0; e.innerHTML = '<div class="esp"><i>✈</i><b>Esperando a próxima rodada</b><span><u></u></span></div>'; } e.querySelector('u').style.width = Math.max(0, q * 100) + '%'; } else if (f === 'voo') { if (!e.querySelector('strong')) { e.innerHTML = '<strong class="mono"></strong>'; } e.querySelector('strong').textContent = fx(m); } else setH('avtx', f === 'fim' ? `<em>Voou para longe!</em><strong class="mono">${fx(r.x)}</strong>` : '<em>Conectando...</em>'); if (f !== 'fim' && f !== 'nada') e._h = 0;
  setH('avmsg', AV.msg.map(x => `<p class="${x.tipo}">${esc(x.t)}</p>`).join('')); $('#avps').classList.toggle('um', !AV.dois);
  AV.P.forEach((P, p) => {
    const ap = P.ap, b = $('#avb' + p), i = $('#avv' + p), a = $('#ava' + p), tr = !!ap || P.rod > 0; if (document.activeElement !== i) i.value = cent(P.v); if (document.activeElement !== a) a.value = P.alvo; i.disabled = tr; a.disabled = tr || !P.saqueAuto; $('#avs' + p).setAttribute('aria-checked', P.saqueAuto); $('#avs' + p).classList.toggle('on', P.saqueAuto); $('#avs' + p).disabled = tr;
    $('#avp' + p).classList.toggle('auto', P.modo === 'auto'); $('#avp' + p).classList.toggle('preso', tr); document.querySelectorAll(`#avp${p} [data-a=avmodo]`).forEach(x => x.classList.toggle('on', x.dataset.v === P.modo)); setT('avj' + p, P.rod > 0 ? `Parar (${P.rod})` : 'Jogo automático'); $('#avj' + p).classList.toggle('on', P.rod > 0);
    let cl = 'verde', t1 = 'Apostar', t2 = realC(P.v), voa = ap && (ap.st === 'ok' || ap.st === 'indo') && ag >= ap.ini && ag < ap.ini + tAv(ap.x);
    if (ap?.st === 'fila') { cl = 'verm'; t1 = 'Cancelar'; t2 = 'Entra na próxima rodada'; } else if (voa && !ap.m) { cl = 'lar'; t1 = 'Sacar'; t2 = realC(Math.floor(ap.v * mAv(ag - ap.ini) / 100)); } else if (ap?.m) { cl = 'feito'; t1 = `Sacou em ${fx(ap.m)}`; t2 = realC(ap.g); } else if (ap) { cl = 'verm'; t1 = 'Cancelar'; t2 = 'Aposta feita'; }
    if (b._c !== cl) { b._c = cl; b.className = 'avb ' + cl; } if (b.children[0].textContent !== t1) b.children[0].textContent = t1; if (b.children[1].textContent !== t2) b.children[1].textContent = t2;
  });
  document.querySelectorAll('[data-a=avaba]').forEach(b => b.classList.toggle('on', b.dataset.v === AV.aba)); $('.avch').hidden = AV.aba !== 'chat';
  const B = Object.values(AV.bets).filter(b => !b.cancel && !(b.conta !== S.eu && S.contas[b.conta]?.adm)).sort((a, b) => b.v - a.v);
  setH('avli', AV.aba === 'todas' ? `<p class="avtot"><span>${plural(B.length, 'aposta')} na rodada</span><b class="mono">${realC(B.reduce((s, b) => s + b.v, 0))}</b></p>${B.map(linhaAv).join('') || '<p class="nada">Ninguém apostou nesta rodada ainda.</p>'}` : AV.aba === 'minhas' ? (AV.minhas ||= minhasAv()).map(linhaAv).join('') || '<p class="nada">Suas apostas neste aparelho aparecem aqui.</p>' : AV.aba === 'top' ? (r?.top || []).map(b => linhaAv({ ...b, g: Math.floor(b.v * b.m / 100) })).join('') || '<p class="nada">Os maiores saques aparecem aqui.</p>' : AV.chat.map(c => `<p class="avcm">${av(c, 'p')}<span><b>${esc(c.nome)}</b> ${esc(c.t)}</span></p>`).join('') || '<p class="nada">Ninguém escreveu ainda.</p>');
  setH('avm', AV.menu ? `<div class="avop"><button data-a="avsom">${AV.som ? '🔊 Som ligado' : '🔇 Som desligado'}</button><button data-a="avajuda">❔ Como jogar</button></div>` : '');
  const q = AV.P.findIndex(P => P.cfg), Q = AV.P[q]; if (!$('#avmod input:focus')) setH('avmod', AV.ajuda ? `<div class="modal"><div class="painel"><h3>Como jogar<button class="limpar" data-a="avajuda" aria-label="Fechar">${IC.x}</button></h3><ul><li>Aposte antes do avião sair. Dá para fazer duas apostas por rodada.</li><li>O multiplicador sobe enquanto ele voa. Toque em <b>Sacar</b> quando quiser: você ganha a aposta vezes o número da tela.</li><li>Se o avião for embora antes do saque, a aposta é perdida. Às vezes ele vai embora logo em 1,00x.</li><li><b>Saque automático</b> saca sozinho no número que você escolher.</li><li><b>Jogo automático</b> repete a aposta por várias rodadas e para nos limites que você colocar.</li></ul><p class="mini">A chance de chegar em X é 97% ÷ X. Exemplo: 2x sai em cerca de 48% das rodadas. O dinheiro é fake.</p></div></div>` : Q ? `<div class="modal"><div class="painel"><h3>Jogo automático<button class="limpar" data-a="avfecha" aria-label="Fechar">${IC.x}</button></h3><span class="rot">Número de rodadas</span><div class="chips">${[10, 20, 50, 100].map(n => `<button class="chip ${Q.esc === n ? 'amb' : ''}" data-a="avesc" data-k="${q}" data-v="${n}">${n}</button>`).join('')}</div>${[['perda', 'Parar se o saldo cair'], ['ganho', 'Parar se o saldo subir'], ['unico', 'Parar se um ganho passar de']].map(([k, t]) => `<label class="rot" for="avx${k}">${t}</label><input class="cx mono" id="avx${k}" data-i="avx${k}" inputmode="decimal" placeholder="Sem limite" value="${esc(Q[k])}">`).join('')}<button class="btn" data-a="avcomeca" data-k="${q}">Começar ${Q.esc} rodadas de ${realC(Q.v)}</button>${Q.saqueAuto ? '' : '<p class="mini">Dica: ligue o saque automático, senão você precisa sacar na mão em cada rodada.</p>'}</div></div>` : '');
}
// Desenho do voo
function voar() {
  const c = $('#avcv'); if (S.aba !== 'aviao' || !c) return AV.raf = 0; AV.raf = requestAnimationFrame(voar); const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = W * d; c.height = H * d; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  const r = AV.r, ag = agora(), f = faseAv(r, ag), t = r ? ag - r.ini : 0, m = r ? Math.min(mAv(t), r.x) : 100;
  g.save(); g.translate(0, H); g.rotate(f === 'voo' ? ag / 9000 % (Math.PI / 9) : 0); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#ffffff07' : '#ffffff01'; g.beginPath(); g.moveTo(0, 0); const R = W + H, a = i * Math.PI / 18; g.arc(0, 0, R, a, a + Math.PI / 18); g.fill(); } g.restore();
  if (f === 'voo') { const G = g.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, H * .75), k = { azul: '56,189,248', roxo: '167,139,250', rosa: '244,114,182' }[corM(m)]; G.addColorStop(0, `rgba(${k},.30)`); G.addColorStop(1, `rgba(${k},0)`); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  const x0 = 16, y0 = H - 16; g.strokeStyle = '#ffffff26'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, y0); g.lineTo(W, y0); g.stroke(); g.fillStyle = '#7dd3fc'; const pas = f === 'voo' ? t / 40 % 44 : 0; for (let x = 44; x < W + 44; x += 44) { g.beginPath(); g.arc(x0 + x - pas, y0 + 8, 1.7, 0, 7); g.fill(); } g.fillStyle = '#ffffff80'; for (let y = 36; y < H + 36; y += 36) { g.beginPath(); g.arc(x0 - 8, y - 20 + pas * .8, 1.7, 0, 7); g.fill(); }
  if (f === 'espera' || f === 'nada') return aviao(g, x0 + 34, y0 - 13, 0, ag, W);
  const T = f === 'voo' ? t : tAv(r.x), q = Math.min(1, T / 5500), s = q * (2 - q), bal = T > 5500 ? (T - 5500) / 1000 : 0, px = x0 + 30 + (W * .80 - 40) * s - Math.sin(bal * .55) * W * .018 * Math.min(1, bal), py = y0 - 12 - H * .66 * Math.pow(s, 1.7) + Math.sin(bal * .9) * H * .07 * Math.min(1, bal);
  if (f === 'voo') { const cx = x0 + (px - x0) * .58; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, y0, px, py + 4); g.lineTo(px, y0); g.closePath(); const G = g.createLinearGradient(0, py, 0, y0); G.addColorStop(0, '#a3e63566'); G.addColorStop(1, '#a3e63512'); g.fillStyle = G; g.fill(); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, y0, px, py + 4); g.strokeStyle = '#a3e635'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); aviao(g, px, py, -.16 - .1 * q, ag, W); }
  else { const k = (ag - fimAv(r)) / 900; if (k < 1) aviao(g, px + k * k * W, py - k * k * H * .8, -.35, ag, W); }
}
function aviao(g, x, y, a, ag, W) { // avião amarelo do FakeBet
  const s = W < 520 ? .8 : 1.15; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round'; const f = (c, p) => { g.fillStyle = c; g.fill(new Path2D(p)); };
  f('#ca8a04', 'M-34-4 L-46-20 L-35-20 L-22-6Z'); f('#facc15', 'M-40-5 C-20-15 18-15 30-7 C35-3 35 4 29 7 C12 12-20 9-40 1Z'); f('#052e16', 'M-2-12 C2-21 14-21 18-11Z'); f('#bae6fd', 'M4-13 C7-18 12-18 14-12Z'); f('#a16207', 'M-6 2 L-24 15 L-10 15 L14 3Z'); f('#166534', 'M-40-3 L29 1 L28 4 L-40 0Z'); f('#e5e7eb', 'M31-4 L36-2 L36 3 L31 5Z'); g.strokeStyle = '#ffffffb0'; g.lineWidth = 2.5; const h = 15 * Math.abs(Math.sin(ag / 28)); g.beginPath(); g.moveTo(37, -h); g.lineTo(37, h); g.stroke(); f('#1f2937', 'M6 14 a4 4 0 1 0 .1 0Z'); g.strokeStyle = '#9ca3af'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, 8); g.lineTo(6, 15); g.stroke(); g.restore();
}
const presoAv = p => AV.P[p].ap || AV.P[p].rod > 0;
const A_AV = {
  avmodo: (v, k) => { AV.P[k].modo = v; }, avdois: () => { if (AV.dois && presoAv(1)) return avisoAv('Termine a segunda aposta antes de fechar o painel.', 'ruim'); AV.dois = !AV.dois; }, avmenu: () => AV.menu = !AV.menu, avsom: () => { AV.som = !AV.som; AV.menu = false; }, avajuda: () => { AV.ajuda = !AV.ajuda; AV.menu = false; }, avhist: () => AV.histAb = !AV.histAb,
  avmenos: (v, k) => { const P = AV.P[k]; if (!presoAv(k)) P.v = Math.max(100, P.v - passoDe(P.v - 1)); }, avmais: (v, k) => { const P = AV.P[k]; if (!presoAv(k)) P.v += passoDe(P.v); }, avrap: (v, k) => { const P = AV.P[k]; if (presoAv(k)) return; P.v = P.ult === +v ? P.v + v * 100 : v * 100; P.ult = +v; }, avdob: (v, k) => { if (!presoAv(k)) AV.P[k].v *= 2; }, avmax: (v, k) => { if (!presoAv(k)) AV.P[k].v = Math.max(100, Math.floor(Math.min(saldoVivo(), 9e15))); },
  avbotao: (v, k) => { const P = AV.P[k], ap = P.ap, ag = agora(); if (!ap) return apostarAv(+k); if (ap.st === 'fila' || ag < ap.ini) return cancelarAv(+k); if (!RL.certo) return avisoAv('Acertando a hora com o servidor. Tente de novo em um instante.', 'ruim'); if (!ap.m && ag < ap.ini + tAv(ap.x)) sacarAv(+k, mAv(ag - ap.ini)); }, avsw: (v, k) => { if (!presoAv(k)) AV.P[k].saqueAuto = !AV.P[k].saqueAuto; }, avauto: (v, k) => { const P = AV.P[k]; if (P.rod > 0) { P.rod = 0; if (P.ap?.st === 'fila') P.ap = null; } else P.cfg = true; }, avfecha: () => AV.P.forEach(P => P.cfg = false), avesc: (v, k) => AV.P[k].esc = +v,
  avcomeca: (v, k) => { const P = AV.P[k]; P.cfg = false; document.activeElement?.blur(); P.rod = P.esc; P.saldo = 0; if (!P.ap) apostarAv(+k); }, avaba: v => { AV.aba = v; if (v === 'chat') uma('avchat', () => ouvir(db.collection('salas').where('st', '==', 'chat').limit(1), s => { AV.chat = s.docs[0]?.data().ms || []; })); }
};
// Passo do + e do −: acompanha o tamanho da aposta
const passoDe = v => Math.max(100, Math.pow(10, Math.floor(Math.log10(Math.max(100, v)))));
const C_AV = { avtxt: v => AV.txt = v }; [0, 1].forEach(p => { C_AV['avv' + p] = v => { AV.P[p].v = lerValor(v); AV.P[p].ult = 0; }; C_AV['ava' + p] = v => AV.P[p].alvo = v; });['perda', 'ganho', 'unico'].forEach(k => C_AV['avx' + k] = v => { const P = AV.P.find(P => P.cfg); if (P) P[k] = v; });
async function falarAv() { const t = AV.txt.trim().slice(0, 120); if (!t) return; AV.txt = ''; const i = $('#avtxt'); if (i) i.value = ''; const c = eu(), m = { nome: nomePub(c), avatar: avPub(c).avatar, cor: avPub(c).cor, t, em: agora() }; await criarSe('salas/avchat', { st: 'chat', ms: [] }); await mexer('salas/avchat', d => ({ ms: [m, ...d.ms].slice(0, 40) })); }

// Convites para a mesa de Truco. Cada convite é um documento salas/cv_<convidado>_<quem convidou>; "cv" só fica preenchido enquanto espera resposta
const CV = { rec: {}, env: {}, mid: null, c: null, m: null, ocup: false, erro: '', comecou: null, tit: '' };
const CVMIN = 600000, vivoCv = c => c && Date.now() - c.em < CVMIN;
const mudaCv = (c, d) => mexer('salas/' + c.id, x => x.em === c.em && x.cv ? { cv: '', ...d } : null).catch(e => console.warn(e));
// Lugar que o convidado ocupa: primeiro na dupla pedida, senão em qualquer vaga
const vagaCv = (c, m) => { if (!m || m.st !== 'aberta') return -1; const L = m.js.map((j, i) => j.id ? -1 : i).filter(i => i >= 0); return L.find(i => duplaDe(i) === c.lado) ?? L[0] ?? -1; };

// Quem convida
async function convidar(id, lado) {
  const m = S.mesas[TR.mesa], c = S.contas[id]; if (!m || m.st !== 'aberta' || !c) return; const k = `cv_${id}_${S.eu}`, d = { st: 'conv', cv: id, cvm: m.id, mesa: m.id, de: S.eu, nome: nomePub(eu()), para: id, nomep: nomePub(c), tam: m.n, valor: m.valor, lado: +lado, em: Date.now(), r: '' };
  CV.env[k] = { ...d, id: k }; render(); try { await db.doc('salas/' + k).set(d); } catch (e) { delete CV.env[k]; throw new Error('Não deu para mandar o convite. Tente de novo.'); }
}
function meusConvites() { // acompanha as respostas enquanto a mesa está aberta; quando ela fecha, retira os que sobraram
  const m = S.eu && Object.values(S.mesas).find(x => x.st === 'aberta' && x.js.some(j => j.id === S.eu)), id = m?.id || null; if (id === CV.mid) return;
  if (CV.mid) { const x = S.mesas[CV.mid]; if (x?.st === 'jogando' && x.js.some(j => j.id === S.eu) && (S.aba !== 'truco' || TR.mesa !== CV.mid)) { CV.comecou = CV.mid; cvSom(); } CV.parar?.(); if (S.eu) Object.values(CV.env).filter(c => c.cv && c.de === S.eu).forEach(c => mudaCv(c, { r: 'fim' })); }
  CV.env = {}; CV.mid = id; TR.conv = false; CV.parar = id && db.collection('salas').where('cvm', '==', id).onSnapshot(s => { CV.env = {}; s.docs.forEach(d => { CV.env[d.id] = { ...d.data(), id: d.id }; }); render(); }, e => console.warn(e));
}
const estadoCv = c => !c ? '' : c.r === 'nao' ? 'Recusou' : c.r === 'sim' ? 'Aceitou' : c.cv ? 'Esperando' : '';
function convitesMesa(m) { // topo da mesa que ainda espera jogadores
  const L = Object.values(CV.env).filter(c => estadoCv(c) && !m.js.some(j => j.id === c.para)), n = online().filter(c => c.id !== S.eu && !m.js.some(j => j.id === c.id)).length;
  return `<button class="btn tkconv" data-a="trconv"><svg class="ic" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6"/></svg>Convidar <small>${n ? `${n} online` : 'ninguém online'}</small></button>${L.length ? `<div class="cvst">${L.map(c => `<span class="${c.r === 'nao' ? 'nao' : ''}">${jav({ id: c.para }, 'p')}${esc(c.nomep)} <i>${c.r === 'nao' ? 'recusou' : 'ainda não respondeu'}</i></span>`).join('')}</div>` : ''}`;
}
function listaConvite(m) {
  const eui = m.js.findIndex(j => j.id === S.eu), d = duplaDe(eui), livre = l => m.js.some((j, i) => !j.id && duplaDe(i) === l), L = online().filter(c => c.id !== S.eu && !m.js.some(j => j.id === c.id)), joga = c => Object.values(S.mesas).some(x => x.st === 'jogando' && x.js.some(j => j.id === c.id));
  return `<div class="modal"><div class="painel cvl"><h3>Convidar para a mesa<button class="limpar" data-a="trconv" aria-label="Fechar">${IC.x}</button></h3><p class="mini">Truco ${m.n === 2 ? '1x1' : '2x2'} · aposta de ${real(m.valor)} de cada um</p>${L.map(c => {
    const v = CV.env[`cv_${c.id}_${S.eu}`], e = estadoCv(v), ag = v && Date.now() - v.em < 30000, tx = joga(c) ? 'Está em outra partida' : c.saldo < m.valor ? 'Sem saldo para esta mesa' : e === 'Esperando' ? 'Convite enviado, esperando resposta' : e === 'Recusou' ? 'Recusou o convite' : 'Online agora', off = joga(c) || c.saldo < m.valor || ag, b = (l, t, k = '') => `<button class="btn ${k}" data-a="trchama" data-v="${esc(c.id)}" data-k="${l}" ${off || !livre(l) ? 'disabled' : ''}>${t}</button>`;
    return `<div class="cvj">${av(avPub(c), 'm')}<span><b>${esc(c.nome)}</b><small class="${e === 'Recusou' ? 'vm' : ''}">${tx}</small></span><div>${m.n === 2 ? b(1 - d, e === 'Esperando' && ag ? 'Enviado' : e ? 'Chamar de novo' : 'Convidar') : b(d, 'Minha dupla') + b(1 - d, 'Contra mim', 'esc')}</div></div>`; }).join('') || '<p class="nada">Nenhum outro jogador está online agora. Assim que alguém entrar no site, aparece aqui.</p>'}</div></div>`;
}

// Quem recebe
function ligarConvites() { fecharCv(); CV.rec = {}; const c = S.eu; meuOuvir(db.collection('salas').where('cv', '==', c), s => { if (S.eu !== c) return; CV.rec = {}; s.docs.forEach(d => { CV.rec[d.id] = { ...d.data(), id: d.id }; }); verCv(); }); }
function fecharCv() { CV.pararM?.(); CV.pararM = CV.c = CV.m = null; CV.erro = ''; }
function verCv() {
  if (CV.ocup) return; const c = S.eu && !S.leitura ? Object.values(CV.rec).filter(vivoCv).sort((a, b) => a.em - b.em)[0] : null; if (c?.id === CV.c?.id && c?.em === CV.c?.em) return;
  fecharCv(); if (!c) return; CV.c = c; CV.pararM = db.doc('mesas/' + c.mesa).onSnapshot(s => {
    if (CV.c !== c || CV.ocup) return; const novo = !CV.m; CV.m = s.data() || { st: 'cancelada', js: [] }; if (CV.m.js.some(j => j.id === S.eu)) { mudaCv(c, { r: 'sim' }); return; } if (vagaCv(c, CV.m) < 0) { mudaCv(c, { r: 'fim' }); return; } if (novo) cvSom(); cartaoCv();
  }, e => console.warn(e));
}
async function aceitarCv() {
  const c = CV.c; if (!c || CV.ocup) return; CV.ocup = true; CV.erro = ''; cartaoCv();
  try {
    precisa('truco'); for (let i = 0; i < 30 && !S.mesas[c.mesa]; i++) await wait(200); if (!S.mesas[c.mesa]) throw new Error('Não achei essa mesa. Ela pode ter sido fechada.');
    const minha = mesaMinha(); if (minha && minha.id !== c.mesa) { if (minha.st === 'jogando') throw new Error('Você está no meio de outra partida de Truco. Termine ela antes.'); await sairMesa(minha.id); for (let i = 0; i < 20 && mesaMinha(); i++) await wait(150); }
    const l = vagaCv(c, S.mesas[c.mesa]); if (l < 0) throw new Error('Essa mesa já encheu ou foi fechada.'); await entrarMesa(c.mesa, l); mudaCv(c, { r: 'sim' }); delete CV.rec[c.id]; fecharCv(); irAba('truco'); TR.mesa = c.mesa; render();
  } catch (e) { CV.erro = e.code ? 'Não deu para entrar. Tente de novo.' : e.message; console.warn(e); }
  CV.ocup = false; cartaoCv();
}
function recusarCv() { const c = CV.c; if (!c || CV.ocup) return; mudaCv(c, { r: 'nao' }); delete CV.rec[c.id]; fecharCv(); verCv(); cartaoCv(); }
function cartaoCv() { // fica fora da tela principal para aparecer em qualquer aba e em qualquer jogo
  let e = $('#cvt'), h = ''; const c = CV.c, m = CV.m;
  if (S.eu && eu() && c && m && (CV.ocup || CV.erro || vagaCv(c, m) >= 0)) {
    const l = vagaCv(c, m), q = m.js.findIndex(j => j.id === c.de), junto = c.tam === 4 && l >= 0 && q >= 0 ? duplaDe(l) === duplaDe(q) ? ' na dupla dele' : ' contra ele' : '', falta = saldoVivo() < c.valor;
    h = `<div class="cvq">${jav({ id: c.de }, 'm')}<p><b>${esc(c.nome)}</b> está te convidando para uma partida de <b>Truco ${c.tam === 2 ? '1x1' : '2x2'}</b>${junto}<small>Aposta de <i class="mono">${real(c.valor)}</i> · quem vence recebe <i class="mono">${real(c.valor * 2)}</i></small></p></div>${CV.erro ? `<p class="cve">${esc(CV.erro)}</p>` : falta ? '<p class="cve">Seu saldo não dá para esta aposta.</p>' : ''}<div class="par"><button class="btn vermelho" data-a="cvnao" ${CV.ocup ? 'disabled' : ''}>Recusar</button><button class="btn" data-a="cvsim" ${CV.ocup || falta ? 'disabled' : ''}>${CV.ocup ? 'Entrando...' : 'Aceitar'}</button></div>`;
  } else if (S.eu && CV.comecou && S.mesas[CV.comecou]?.st === 'jogando') { const x = S.mesas[CV.comecou]; h = `<div class="cvq">${x.js.filter(j => j.id !== S.eu).slice(0, 1).map(j => jav(j, 'm')).join('')}<p><b>Sua partida de Truco começou!</b><small>${x.js.filter(j => j.id !== S.eu).map(j => esc(j.nome)).join(', ')} já ${x.n === 2 ? 'está' : 'estão'} na mesa.</small></p></div><button class="btn" data-a="cvir">Ir para a mesa</button>`; }
  if (!h) { if (e) e.remove(); if (CV.tit) { document.title = CV.tit; CV.tit = ''; } return; }
  if (!e) { e = document.createElement('div'); e.id = 'cvt'; e.setAttribute('role', 'alertdialog'); e.setAttribute('aria-label', 'Convite de Truco'); document.body.append(e); CV.tit ||= document.title; document.title = '🃏 Convite de Truco'; } if (e._h !== h) { e._h = h; e.innerHTML = h; }
}
let cvCtx; function cvSom() { navigator.vibrate?.([120, 80, 120]); try { cvCtx ||= new AudioContext(); const n = cvCtx.currentTime;[[660, 0], [880, .14], [1175, .28]].forEach(([f, t]) => { const o = cvCtx.createOscillator(), g = cvCtx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.06, n + t); g.gain.exponentialRampToValueAtTime(.0008, n + t + .3); o.connect(g).connect(cvCtx.destination); o.start(n + t); o.stop(n + t + .3); }); } catch { } }
let cvN = 0; setInterval(() => { if (!db) return; if (!S.eu) { if (CV.c) fecharCv(); CV.rec = {}; CV.comecou = null; } if (CV.comecou && S.aba === 'truco' && TR.mesa === CV.comecou) CV.comecou = null; meusConvites(); verCv(); cartaoCv(); if (TR.conv && ++cvN % 6 === 0) render(); }, 500);
const A_CV = { trconv: () => TR.conv = !TR.conv, trchama: (v, k) => seguro(() => convidar(v, k)), cvsim: aceitarCv, cvnao: recusarCv, cvir: () => { const id = CV.comecou; CV.comecou = null; irAba('truco'); TR.mesa = id; } };

// Roleta europeia (um zero): rodada de 40 s igual para todo mundo
const RODA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const VERM = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const RD = 40, RFECHA = 25, RGIRA = 34; // aposta até 25 s, bola gira até 34 s, resultado até 40 s
const corN = n => n === 0 ? 'v' : VERM.has(n) ? 'r' : 'p';
const seq = (a, b, p = 1) => { const r = []; for (let i = a; i <= b; i += p) r.push(i); return r; };
const FORA = { d1: ['1ª dúzia', seq(1, 12)], d2: ['2ª dúzia', seq(13, 24)], d3: ['3ª dúzia', seq(25, 36)], c1: ['Coluna 1', seq(1, 34, 3)], c2: ['Coluna 2', seq(2, 35, 3)], c3: ['Coluna 3', seq(3, 36, 3)], baixo: ['1 a 18', seq(1, 18)], alto: ['19 a 36', seq(19, 36)], par: ['Par', seq(2, 36, 2)], impar: ['Ímpar', seq(1, 35, 2)], verm: ['Vermelho', seq(1, 36).filter(n => VERM.has(n))], preto: ['Preto', seq(1, 36).filter(n => !VERM.has(n))] };
const numsDe = k => FORA[k] ? FORA[k][1] : k.split('-').map(Number);
const PAGR = k => 36 / numsDe(k).length - 1;
const NOMEA = { 1: 'Pleno', 2: 'Cavalo', 3: 'Rua', 4: 'Quadra', 6: 'Linha' };
const nomeAp = k => FORA[k] ? FORA[k][0] : `${k === '0-1-2-3' ? 'Primeiros quatro' : NOMEA[numsDe(k).length]} ${k.replace(/-/g, ', ')}`;
const SETORES = { vizinhos: ['Vizinhos do zero', { '0-2-3': 2, '4-7': 1, '12-15': 1, '18-21': 1, '19-22': 1, '25-26-28-29': 2, '32-35': 1 }], terco: ['Terço', { '5-8': 1, '10-11': 1, '13-16': 1, '23-24': 1, '27-30': 1, '33-36': 1 }], orfaos: ['Órfãos', { 1: 1, '6-9': 1, '14-17': 1, '17-20': 1, '31-34': 1 }], zero: ['Jogo do zero', { '0-3': 1, '12-15': 1, 26: 1, '32-35': 1 }] };
const RB = { ficha: 10, ap: null, rod: 0, hist: [], ult: {}, viz: 2, painel: '', msg: '', apaga: false, girou: 0 };
const rRod = () => Math.floor(agora() / (RD * 1000)), rSeg = () => agora() / 1000 % RD;
const somaR = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const misto = r => { let h = Math.imul(r, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; h ^= h >>> 16; return (h >>> 0) % 37; };
const rolN = r => S.rolrod[r]?.n ?? misto(r); // rodada sem aposta gira igual para todos, sem gravar nada
const apRol = r => Object.values(S.rolap).filter(a => a.r === r);
const ganhoRol = (ap, n) => Math.round(Object.entries(ap).reduce((s, [k, v]) => s + (numsDe(k).includes(n) ? v * 36 / numsDe(k).length : 0), 0));
function rolAviso(t) { RB.msg = t; rolTick(); clearTimeout(RB.m); RB.m = setTimeout(() => { RB.msg = ''; rolTick(); }, 2600); }
function minhas() { const r = rRod(); if (RB.rod !== r || RB.conta !== S.eu) { if (RB.conta === S.eu && somaR(RB.ap)) RB.ult = RB.ap; if (RB.conta !== S.eu) RB.ult = {}; RB.rod = r; RB.conta = S.eu; RB.ap = { ...(S.rolap[r + '_' + S.eu]?.ap || {}) }; RB.pago = somaR(RB.ap); RB.hist = []; } return RB.ap; }
function rolMuda(novo) {
  if (S.leitura) return avisar('Você só pode ver. Peça ao dono permissão de edição para jogar.', 'ruim'); const at = minhas(); if (!RL.certo) return rolAviso('Acertando a hora com o servidor. Tente de novo em um instante.'); if (rSeg() >= RFECHA - .7) return rolAviso('Apostas encerradas. Espere a próxima rodada.');
  for (const k in novo) if (!novo[k]) delete novo[k]; const t = somaR(novo); if (t - RB.pago > saldoVivo()) return rolAviso('Saldo fake insuficiente para essa ficha.');
  RB.hist.push(at); RB.ap = novo; rolTick(); clearTimeout(RB.t); RB.t = setTimeout(rolSalva, 400);
}
const porFichas = (o, mult = 1) => { const n = { ...minhas() }; for (const k in o) n[k] = (n[k] || 0) + o[k] * RB.ficha * 100 * mult; rolMuda(n); };
async function rolSalva() {
  if (RB.enviando) { RB.t = setTimeout(rolSalva, 150); return; } const ap = { ...RB.ap }, r = RB.rod, t = somaR(ap), dif = t - RB.pago, c = eu(), id = r + '_' + c.id; if (!dif && JSON.stringify(S.rolap[id]?.ap || {}) === JSON.stringify(ap)) return; RB.enviando = true;
  try { if (dif > 0) { RB.pago = t; await mover(dif); } const d = { r, conta: c.id, nome: nomePub(c), avatar: c.avatar, cor: c.cor, ap, ab: true }; S.rolap[id] = { id, ...d }; t ? regAp('r' + r, 'roleta', t, Object.entries(ap).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${nomeAp(k)} ${real(v)}`).join(' · '), 'rolap/' + id, r) : tiraAp('r' + r); await db.doc('rolap/' + id).set(d); if (dif < 0) { const q = mover(dif); if (RB.rod === r) RB.pago = t; await q; } } catch (e) { RB.ap = { ...(S.rolap[id]?.ap || {}) }; RB.pago = somaR(RB.ap); rolAviso(e.code ? 'Não deu para salvar a aposta.' : e.message); }
  RB.enviando = false; rolTick();
}
async function sortearRol(r) {
  if (RB.abrindo === r || S.rolrod[r] || S.leitura) return; RB.abrindo = r;
  try { let x; do x = crypto.getRandomValues(new Uint32Array(1))[0]; while (x >= 4294967290 - 4294967290 % 37); const v = await criarSe('rolrod/' + r, { r, n: x % 37 }); S.rolrod[r] = { id: String(r), ...v.d }; } catch (e) { console.warn(e); RB.abrindo = 0; }
}
const pagandoR = new Set();
async function pagarRol() {
  if (S.leitura || !S.eu) return; const ag = rRod(), s = rSeg();
  for (const a of Object.values(S.rolap)) {
    if (a.pago !== undefined || pagandoR.has(a.id) || a.r > ag || a.r === ag && s < RGIRA || RB.enviando) continue; const rod = S.rolrod[a.r]; if (!rod) { sortearRol(a.r); continue; }
    pagandoR.add(a.id); try { let g = -1; await mexer('rolap/' + a.id, x => { g = -1; if (x.pago !== undefined) return null; g = ganhoRol(x.ap || {}, rod.n); return { pago: g, ab: false }; }); a.pago = Math.max(0, g); if (g > 0) await creditar(a.conta, g); } catch (e) { console.warn(e); pagandoR.delete(a.id); }
  }
}

// Pano: zero + 12 colunas de números + coluna 2:1 (14 x 5 unidades)
const numEm = (c, l) => 3 * c + 3 - l; // l = 0 em cima
const PONTOS = (() => {
  const P = [], add = (k, x, y, w, h) => P.push([k.sort((a, b) => a - b).join('-'), x, y, w, h]), b = .34;
  for (let c = 0; c < 12; c++) for (let l = 0; l < 3; l++) { const n = numEm(c, l), x = c + 1; if (l < 2) add([n, numEm(c, l + 1)], x + b / 2, l + 1 - b / 2, 1 - b, b); if (c < 11) add([n, numEm(c + 1, l)], x + 1 - b / 2, l + b / 2, b, 1 - b); if (l < 2 && c < 11) add([n, numEm(c, l + 1), numEm(c + 1, l), numEm(c + 1, l + 1)], x + 1 - b / 2, l + 1 - b / 2, b, b); }
  for (let c = 0; c < 12; c++) { const t = [numEm(c, 0), numEm(c, 1), numEm(c, 2)]; add(t, c + 1 + b / 2, 3 - b / 2, 1 - b, b); if (c < 11) add([...t, ...t.map(n => n + 3)], c + 2 - b / 2, 3 - b / 2, b, b); }
  [3, 2, 1].forEach((n, l) => add([0, n], 1 - b / 2, l + b / 2, b, 1 - b)); add([0, 2, 3], 1 - b / 2, 1 - b / 2, b, b); add([0, 1, 2], 1 - b / 2, 2 - b / 2, b, b); add([0, 1, 2, 3], 1 - b / 2, 3 - b / 2, b, b); return P;
})();
const CENTRO = (() => { const C = { 0: [.5, 1.5] }; for (let c = 0; c < 12; c++) for (let l = 0; l < 3; l++) C[numEm(c, l)] = [c + 1.5, l + .5]; PONTOS.forEach(([k, x, y, w, h]) => C[k] = [x + w / 2, y + h / 2]);['c3', 'c2', 'c1'].forEach((k, i) => C[k] = [13.5, i + .5]);['d1', 'd2', 'd3'].forEach((k, i) => C[k] = [3 + i * 4, 3.5]);['baixo', 'par', 'verm', 'preto', 'impar', 'alto'].forEach((k, i) => C[k] = [2 + i * 2, 4.5]); return C; })();
const caixa = (x, y, w, h) => `--x:${+x.toFixed(3)};--y:${+y.toFixed(3)};--w:${+w.toFixed(3)};--h:${+h.toFixed(3)}`; // o CSS deita a mesa no computador e põe em pé no celular
function pano() {
  const B = (k, x, y, w, h, cl, t, r) => `<button data-a="rl" data-v="${k}" class="cz ${cl}" style="${caixa(x, y, w, h)}" aria-label="${r || nomeAp(k)}">${t}</button>`; let h = B('0', 0, 0, 1, 3, 'v zero', '0');
  for (let c = 0; c < 12; c++) for (let l = 0; l < 3; l++) { const n = numEm(c, l); h += B(String(n), c + 1, l, 1, 1, corN(n), n); }
  ['c3', 'c2', 'c1'].forEach((k, i) => h += B(k, 13, i, 1, 1, 'fo', '2:1'));['d1', 'd2', 'd3'].forEach((k, i) => h += B(k, 1 + i * 4, 3, 4, 1, 'fo', FORA[k][0]));
  [['baixo', '1–18'], ['par', 'PAR'], ['verm', '<i class="los r"></i>'], ['preto', '<i class="los p"></i>'], ['impar', 'ÍMPAR'], ['alto', '19–36']].forEach(([k, t], i) => h += B(k, 1 + i * 2, 4, 2, 1, 'fo', t));
  return h + PONTOS.map(([k, x, y, w, hh]) => `<button data-a="rl" data-v="${k}" class="pt2" style="${caixa(x, y, w, hh)}" tabindex="-1" aria-label="${nomeAp(k)}"></button>`).join('');
}
// Pista oval na ordem da roda
function pista() {
  const W = 700, H = 190, R = H / 2 - 2, r = R - 40, reto = W - 2 * R - 4, per = 2 * reto + 2 * Math.PI * (R - 20), p = (d, rr) => { d = (d % per + per) % per; const arco = Math.PI * (R - 20), cx1 = R + 2, cx2 = cx1 + reto, cy = H / 2; if (d < reto) return [cx1 + d, cy - rr]; d -= reto; if (d < arco) { const a = -Math.PI / 2 + d / arco * Math.PI; return [cx2 + rr * Math.cos(a), cy + rr * Math.sin(a)]; } d -= arco; if (d < reto) return [cx2 - d, cy + rr]; d -= reto; const a = Math.PI / 2 + d / arco * Math.PI; return [cx1 + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
  const passo = per / 37, ini = reto + Math.PI * (R - 20) / 2 - passo / 2, f = x => x.map(v => v.toFixed(1)).join(' ');
  const cel = RODA.map((n, i) => { const a = ini + i * passo, A = [], B = []; for (let k = 0; k <= 5; k++) { A.push(f(p(a + passo * k / 5, R))); B.unshift(f(p(a + passo * k / 5, r))); } const [tx, ty] = p(a + passo / 2, R - 20); return `<g class="pc ${corN(n)}" data-a="rlviz" data-v="${n}" role="button" aria-label="${n} e vizinhos"><path d="M${A.join('L')}L${B.join('L')}Z"/><text x="${tx.toFixed(1)}" y="${(ty + 5).toFixed(1)}">${n}</text></g>`; }).join('');
  const x = d => p(d, r), st = [['terco', 'Terço', .19, 120], ['orfaos', 'Órfãos', .4, 150], ['vizinhos', 'Vizinhos do zero', .64, 180], ['zero', 'Jogo do zero', .855, 90]], xs = [60, 215, 350, 530, 640];
  return `<svg viewBox="0 0 ${W} ${H}">${cel}<rect x="58" y="44" width="584" height="102" rx="51" fill="#0b3d2a"/>${st.map(([k, n], i) => `<g class="ps" data-a="rlset" data-v="${k}" role="button" aria-label="${n}"><rect x="${xs[i]}" y="46" width="${xs[i + 1] - xs[i]}" height="98" rx="${i % 3 ? 0 : 40}"/><text x="${(xs[i] + xs[i + 1]) / 2}" y="100">${n}</text></g>`).join('')}</svg>`;
}
function roda() {
  const q = 360 / 37, pt = (a, r) => { const x = (a - 90) * Math.PI / 180; return `${(200 + r * Math.cos(x)).toFixed(2)} ${(200 + r * Math.sin(x)).toFixed(2)}`; };
  return `<svg viewBox="0 0 400 400" role="img" aria-label="Roda da roleta"><defs><radialGradient id="mad"><stop offset=".72" stop-color="#3b1d0c"/><stop offset=".86" stop-color="#8a4b1f"/><stop offset="1" stop-color="#4a240e"/></radialGradient><radialGradient id="our" cx=".4" cy=".35"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#7a4f12"/></radialGradient><radialGradient id="cone" cx=".42" cy=".38"><stop offset="0" stop-color="#8d5a2c"/><stop offset="1" stop-color="#35190a"/></radialGradient></defs>
  <circle cx="200" cy="200" r="198" fill="url(#mad)"/><circle cx="200" cy="200" r="168" fill="#2a1408" stroke="#d9a441" stroke-width="2"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<rect x="196" y="20" width="8" height="20" rx="4" fill="url(#our)" transform="rotate(${a} 200 200) ${i % 2 ? 'rotate(90 200 30)' : ''}"/>`).join('')}
  <g id="rotor">${RODA.map((n, i) => { const a = i * q - q / 2, b = a + q; return `<path d="M${pt(a, 150)}A150 150 0 0 1 ${pt(b, 150)}L${pt(b, 84)}A84 84 0 0 0 ${pt(a, 84)}Z" fill="${{ v: '#0f8a4b', r: '#c4161c', p: '#15151a' }[corN(n)]}" stroke="#e2b659" stroke-width="1"/><text x="200" y="66" transform="rotate(${(i * q).toFixed(2)} 200 200)" text-anchor="middle" fill="#fff" font-size="14" font-weight="800" font-family="Archivo,sans-serif">${n}</text>`; }).join('')}<circle cx="200" cy="200" r="118" fill="none" stroke="#e2b659" stroke-width="1.500"/><circle cx="200" cy="200" r="84" fill="url(#cone)" stroke="#e2b659" stroke-width="2"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 200 200)"><rect x="196" y="146" width="8" height="54" rx="4" fill="url(#our)"/><circle cx="200" cy="144" r="8" fill="url(#our)"/></g>`).join('')}<circle cx="200" cy="200" r="20" fill="url(#our)"/></g>
  <circle id="bola" r="7" fill="#fff" stroke="#9aa" stroke-width="1"/></svg>`;
}
function telaRol() {
  const bt = (a, ic, n, id = '') => `<button data-a="${a}" ${id && `id="${id}"`}><i>${ic}</i>${n}</button>`;
  return `<div class="rol" id="rol"><header><span class="bdupla">${btMenu}${btVolta}</span><div class="rst"><b id="rlst"></b><span class="rbar"><i id="rlb"></i></span></div><div class="bsal mono"><small>Saldo</small><b id="rls"></b></div></header>
  <div class="rhist" id="rlh" aria-label="Últimos números"></div><p class="rmsg" id="rlmsg" role="status"></p>
  <section class="rgiro"><div class="rwheel">${roda()}<div class="rres" id="rlres"></div></div><div class="rinfo"><span class="rot">Suas apostas</span><div class="rmy" id="rlmy"></div><span class="rot">Na mesa agora</span><div class="rmesa" id="rlm"></div><div id="rlest"></div></div></section>
  <section class="raposta"><div class="pano" id="pano">${pano()}<div class="rfs" id="rlf"></div></div><div class="cxr"><div class="passo"><span>Vizinhos de cada lado</span><button data-a="rlv" data-v="-1" aria-label="Menos">−</button><b class="mono" id="rlv"></b><button data-a="rlv" data-v="1" aria-label="Mais">+</button></div><div class="pis">${pista()}</div><p class="mini">Toque num número para apostar nele e nos vizinhos da roda, ou num setor inteiro.</p></div>
  <div class="fichas" id="rlfi">${FICHAS.map(f => `<button data-a="rlficha" data-v="${f[0]}" aria-label="Ficha de R$ ${f[0].toLocaleString('pt-BR')}">${fichaHtml(f)}</button>`).join('')}</div>
  <div class="rbts">${bt('rldesf', '↩', 'Desfazer')}${bt('rlrep', '⟳', 'Repetir')}${bt('rldob', '×2', 'Dobrar')}${bt('rlapaga', '⌫', 'Apagar', 'rlap')}${bt('rllimpa', '✕', 'Limpar')}${bt('rlvista', '◎', 'Vizinhos', 'rlvi')}${bt('rlajuda', '?', 'Prêmios')}</div></section><div id="rlx"></div></div>`;
}
const PREMIOS = [['Pleno', '1 número', '35:1'], ['Cavalo', '2 números, na linha entre eles', '17:1'], ['Rua', '3 números, na beira da fileira', '11:1'], ['Quadra', '4 números, no cruzamento', '8:1'], ['Linha', '6 números, entre duas ruas', '5:1'], ['Dúzia ou coluna', '12 números', '2:1'], ['Cor, par/ímpar, 1–18/19–36', '18 números', '1:1']];
const cobre = k => { document.querySelectorAll('#pano .luz').forEach(e => e.classList.remove('luz')); if (k) numsDe(k).forEach(n => $(`#pano .cz[data-v="${n}"]`)?.classList.add('luz')); };
document.addEventListener('pointerover', e => { if (S.aba === 'roleta') cobre(e.target.closest?.('#pano [data-v]')?.dataset.v); });
const RPASSO = 360 / 37, giro = t => t * 14 % 360;
function anima() {
  if (S.aba !== 'roleta' || !$('#rotor') || !$('#rol').classList.contains('gira')) return RB.raf = 0; const t = agora() / 1000, s = rSeg(), r = rRod(), rt = giro(t), gir = s >= RFECHA && s < RGIRA, n = rolN(s < RFECHA ? r - 1 : r), alvo = RODA.indexOf(n) * RPASSO, sabe = !apRol(r).length || S.rolrod[r]; let ang = alvo + rt, raio = 98;
  if (gir) { const u = (s - RFECHA) / (RGIRA - RFECHA), e = 1 - Math.pow(1 - u, 2.2), fim = alvo + giro(t + RGIRA - s); ang = (sabe ? fim : 0) - (1 - e) * 360 * 9; const q = Math.max(0, (u - .62) / .38); raio = 160 - 62 * Math.min(1, q * 1.25) + (q > .3 && q < 1 ? Math.abs(Math.sin(q * 17)) * 16 * (1 - q) : 0); }
  $('#rotor').setAttribute('transform', `rotate(${rt.toFixed(2)} 200 200)`); const a = (ang - 90) * Math.PI / 180, b = $('#bola'); b.setAttribute('cx', (200 + raio * Math.cos(a)).toFixed(1)); b.setAttribute('cy', (200 + raio * Math.sin(a)).toFixed(1)); RB.raf = requestAnimationFrame(anima);
}
function rolTick() {
  if (S.aba !== 'roleta' || !$('#rol') || !eu()) return; const r = rRod(), s = rSeg(), ap = minhas(), T = somaR(ap), abre = s < RFECHA, gir = !abre && s < RGIRA, L = apRol(r); if (!abre && L.length && !S.rolrod[r]) sortearRol(r); const res = !abre && !gir && (!L.length || S.rolrod[r]) ? rolN(r) : null;
  setT('rlst', abre ? (s > RFECHA - 5 ? `Últimas apostas: ${Math.ceil(RFECHA - s)} s` : `Apostas abertas: ${Math.ceil(RFECHA - s)} s`) : gir ? 'Apostas encerradas' : `Próxima: ${Math.ceil(RD - s)} s`); $('#rlb').style.width = (abre ? (1 - s / RFECHA) * 100 : gir ? 100 : (RD - s) / (RD - RGIRA) * 100) + '%'; $('#rol').classList.toggle('gira', !abre); $('#rol').classList.toggle('pistav', !!RB.pista); if (!abre && !RB.raf) RB.raf = requestAnimationFrame(anima); $('#rlvi').classList.toggle('on', !!RB.pista); $('#rlvi').lastChild.textContent = RB.pista ? 'Mesa' : 'Vizinhos'; $('#rol').classList.toggle('corre', abre && s > RFECHA - 5);
  setT('rls', realC(saldoVivo() - (T - RB.pago))); setT('rlv', String(RB.viz)); $('#rlap').classList.toggle('on', RB.apaga);
  setH('rlres', res === null ? '' : `<b class="${corN(res)}">${res}</b><small>${res ? `${VERM.has(res) ? 'Vermelho' : 'Preto'} · ${res % 2 ? 'Ímpar' : 'Par'} · ${res < 19 ? '1–18' : '19–36'}` : 'Zero'}</small>`);
  document.querySelectorAll('#pano .cz').forEach(e => e.classList.toggle('sai', res !== null && numsDe(e.dataset.v).includes(res)));
  setH('rlf', Object.entries(ap).map(([k, v]) => { const [x, y] = CENTRO[k] || [0, 0]; return `<span class="${res !== null && !numsDe(k).includes(res) ? 'perde' : ''}" style="--x:${x};--y:${y}">${fichaDe(v)}</span>`; }).join(''));
  const N = seq(1, 40).map(i => rolN(r - i)), H = (res !== null ? [res] : []).concat(N); setH('rlh', H.slice(0, 18).map((n, i) => `<b class="${corN(n)} ${i ? '' : 'novo'}">${n}</b>`).join(''));
  if (RB.estR !== r) { RB.estR = r; const C = Array(37).fill(0); N.forEach(n => C[n]++); const O = seq(0, 36).sort((a, b) => C[b] - C[a]), v = Math.round(N.filter(n => VERM.has(n)).length / .4), z = Math.round(N.filter(n => !n).length / .4), l = a => a.map(n => `<span><b class="${corN(n)}">${n}</b><small>${C[n]}x</small></span>`).join(''); setH('rlest', `<div class="qf"><div><span class="rot">Quentes</span><div>${l(O.slice(0, 4))}</div></div><div><span class="rot">Frios</span><div>${l(O.slice(-4).reverse())}</div></div></div><div class="rvp" title="Nas últimas 40 rodadas"><i class="r" style="flex:${v}">${v}%</i><i class="v" style="flex:${Math.max(z, 6)}">${z}%</i><i class="p" style="flex:${100 - v - z}">${100 - v - z}%</i></div>`); }
  setH('rlm', L.filter(a => somaR(a.ap) && !oculto(a)).map(a => `<span class="ap">${av(a, 'p')}<b>${esc(a.nome)}</b><i class="mono">${real(somaR(a.ap))}</i></span>`).join('') || '<p class="fraco">Ninguém apostou nesta rodada ainda.</p>');
  setH('rlmy', Object.entries(ap).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="${res === null ? '' : numsDe(k).includes(res) ? 'ganha' : 'perde'}">${fichaDe(v)}${nomeAp(k)}</span>`).join('') || '<p class="fraco">Você não apostou nesta rodada.</p>');
  setH('rlx', RB.ajuda ? `<div class="modal"><div class="painel"><h3>Quanto paga cada aposta<button class="limpar" data-a="rlajuda" aria-label="Fechar">${IC.x}</button></h3><div class="paga">${PREMIOS.map(([a, b, c]) => `<p><b>${a}</b><span>${b}</span><i class="mono">${c}</i></p>`).join('')}</div><p class="mini">Roda europeia, com um zero só: a casa fica com 2,7% em média. O dinheiro é fake e não tem limite de aposta.</p></div></div>` : '');
  let m = RB.msg; if (!m) { const g = res !== null && T ? ganhoRol(ap, res) : 0; m = res !== null ? T ? g > T ? `Deu ${res}! Você ganhou ${real(g - T)}.` : g === T ? `Deu ${res}. Você empatou.` : g ? `Deu ${res}. Voltou ${real(g)}, você perdeu ${real(T - g)}.` : `Deu ${res}. Você perdeu ${real(T)}.` : `Deu ${res}.` : gir ? 'A bola está girando...' : RB.apaga ? 'Toque numa ficha do pano para tirar.' : T ? `Sua aposta: ${real(T)} em ${plural(new Set(Object.keys(ap).flatMap(numsDe)).size, 'número')}` : 'Escolha a ficha e toque na mesa.'; }
  setT('rlmsg', m); document.querySelectorAll('#rlfi button').forEach(b => b.classList.toggle('on', +b.dataset.v === RB.ficha));
}
setInterval(() => { rolTick(); if (S.eu) pagarRol(); }, 200);
const A_ROL = {
  rl: k => { if (RB.apaga) { const n = { ...minhas() }; if (!n[k]) return rolAviso('Não tem ficha sua aí.'); delete n[k]; return rolMuda(n); } porFichas({ [k]: 1 }); }, rlficha: v => { RB.ficha = +v; RB.apaga = false; rolTick(); },
  rlset: v => porFichas(SETORES[v][1]), rlviz: v => { const i = RODA.indexOf(+v), o = {}; for (let k = -RB.viz; k <= RB.viz; k++) o[RODA[(i + k + 37) % 37]] = 1; porFichas(o); }, rlv: v => { RB.viz = Math.max(1, Math.min(8, RB.viz + +v)); rolTick(); },
  rldesf: () => { minhas(); if (!RB.hist.length) return rolAviso('Nada para desfazer.'); const a = RB.hist.pop(), h = RB.hist; rolMuda({ ...a }); h.pop(); }, rlrep: () => { minhas(); if (!somaR(RB.ult)) return rolAviso('Você ainda não tem aposta para repetir.'); const n = { ...RB.ap }; for (const k in RB.ult) n[k] = (n[k] || 0) + RB.ult[k]; rolMuda(n); },
  rldob: () => { const n = { ...minhas() }; if (!somaR(n)) return rolAviso('Coloque uma ficha primeiro.'); for (const k in n) n[k] *= 2; rolMuda(n); }, rlapaga: () => { RB.apaga = !RB.apaga; rolTick(); }, rlvista: () => { RB.pista = !RB.pista; rolTick(); }, rlajuda: () => { RB.ajuda = !RB.ajuda; rolTick(); }, rllimpa: () => { if (somaR(minhas())) rolMuda({}); }
};

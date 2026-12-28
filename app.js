// Telas gerais, eventos e ligação com o banco
const ABAS = [['futebol', '⚽', 'Futebol'], ['tenis', '🎾', 'Tênis'], ['mesa', '🏓', 'Tênis de Mesa'], ['bacbo', '🎲', 'Bac Bo'], ['estudio', '🎙️', 'Estúdio Futebol'], ['roleta', '🎡', 'Roleta'], ['aviao', '✈️', 'Aviãozinho'], ['mines', '💣', 'Mines'], ['truco', '🃏', 'Truco'], ['mov', '🕒', 'Movimentações'], ['bilhete', '🎟️', 'Bilhete'], ['meus', '🧾', 'Meus bilhetes'], ['ranking', '🏆', 'Ranking'], ['transf', '💸', 'Transferir'], ['adm', '🛡️', 'Administrar contas']];
const TF = { para: '', valor: '', busca: '' };
const marca = `<div class="marca"><span class="logo">${IC.trofeu}</span><div><b>Fake<i>Bet</i></b><small>SIMULAÇÃO FAKE</small></div></div>`;
const avisoFake = '<p class="aviso"><b class="am">SIMULAÇÃO FAKE:</b> banca, odds e prêmios são de mentira. Sem dinheiro real, sem depósito, sem saque.</p>';
const pend = id => Object.values(S.apostas).filter(b => b.conta === id && b.st === 'pendente').length;
const recs = n => n ? ` · 🔄 ${plural(n, 'recarga')}` : '';
const lucro = c => c.retornado - c.apostado + Object.values(S.apostas).filter(b => b.conta === c.id && b.st === 'pendente').reduce((s, b) => s + b.valor, 0);
const linhaRank = (c, i) => { const l = lucro(c), p = pend(c.id); return `<div class="lr p${i + 1} ${c.id === S.eu ? 'vc' : ''}" style="--c:${c.cor}"><span class="pos mono">${i + 1}°</span>${av(c)}<div class="q1"><b>${esc(c.nome)}${i === 0 ? ' ' + IC.coroa : ''}${c.id === S.eu ? ' <em>VOCÊ</em>' : ''}</b><small class="mono">${l >= 0 ? '+' : ''}${real(l)} · ${c.ganhos}G · ${c.perdidos}P${p ? ` · ${plural(p, 'pendente')}` : ''}${recs(c.recargas)}</small></div><div class="q2"><small>SALDO</small><b class="mono">${real(c.saldo)}</b></div></div>`; };

const btMenu = `<button class="red2 bmn" data-a="menu" aria-label="Abrir menu" title="Menu">${IC.menu}</button>`;
const btVolta = `<button class="voltar" data-a="aba" data-v="futebol" aria-label="Voltar para o início" title="Voltar">${IC.volta}</button>`;
const GRUPOS = [['Apostas', ['futebol', 'tenis', 'mesa', 'bilhete', 'meus']], ['Cassino', ['estudio', 'aviao', 'mines', 'roleta', 'bacbo']], ['Com os amigos', ['truco', 'transf', 'ranking']]];
function gaveta() {
  if (!S.menu || !S.eu || !eu()) return ''; const c = eu();
  return `<div class="gfundo" data-a="menu"></div><aside class="gav" role="dialog" aria-label="Menu"><div class="gt">${marca}<button class="red2" data-a="menu" aria-label="Fechar menu">${IC.x}</button></div><div class="gu">${av(c)}<span><b>${esc(c.nome)}</b><small class="mono">${real(c.saldo)}</small></span></div>
  ${[...GRUPOS, ...(c.adm ? [['Administração', ['adm']]] : [])].map(([t, l]) => `<h4>${t}</h4><ul>${l.map(k => { const [, e, n] = ABAS.find(x => x[0] === k); return `<li><button class="${S.aba === k ? 'on' : ''}" data-a="aba" data-v="${k}"><span>${e}</span>${n}${k === 'bilhete' && S.bilhete.length ? `<em>${S.bilhete.length}</em>` : ''}</button></li>`; }).join('')}</ul>`).join('')}
  <h4>Conta</h4><ul><li><button class="${S.aba === 'config' ? 'on' : ''}" data-a="aba" data-v="config"><span>⚙️</span>Configurações</button></li><li><button data-a="sair"><span>🔁</span>Trocar de conta</button></li></ul><h4>Jogadores</h4><ul><li><button class="${S.aba === 'mov' ? 'on' : ''}" data-a="aba" data-v="mov"><span>🕒</span>Movimentações</button></li></ul></aside>`;
}
function telaLogin() {
  const n = visiveis().length, f = S.form, cr = S.auth === 'criar', R = ranking();
  const senha = (id, rot, ph) => `<label class="rot" for="${id}">${rot}</label><label class="campo">${IC.cadeado}<input id="${id}" data-i="f.${id}" type="password" maxlength="40" value="${esc(f[id] || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  return `<header class="topo solto">${marca}<button class="red2" data-a="atualizar" aria-label="Atualizar">${IC.att}</button></header><main class="login"><section class="cartao"><div class="seg"><button class="${cr ? 'on' : ''}" data-a="auth" data-v="criar">${IC.mais} Criar conta</button><button class="${cr ? '' : 'on'}" data-a="auth" data-v="entrar">${IC.entrar} Entrar</button></div>
  <div class="vagas"><div><b class="mono">Contas: ${S.pronto ? n : '…'}/50</b><small>${S.pronto ? `${50 - n} vagas restantes` : 'Contando as contas...'}</small></div><span><i style="width:${n * 2}%"></i></span></div>
  ${S.avisos.map(a => `<p class="aviso ${a.tipo}" role="status">${esc(a.t)}</p>`).join('')}${S.erro ? `<p class="aviso ruim">${esc(S.erro)}</p>` : ''}${S.excl ? `<p class="aviso ruim" role="status">${esc(S.excl)}</p>` : ''}
  ${S.pend ? `<p class="veio">🎟️ ${S.pend.de ? esc(S.pend.de) + ' mandou um bilhete' : 'Você recebeu um bilhete'} com ${plural(S.pend.s.length, 'seleção').replace('seleçãos', 'seleções')}. Entre na sua conta para ver e apostar.</p>` : ''}<h1>${cr ? 'Criar <i>conta</i>' : 'Entrar na <i>conta</i>'}</h1><p class="sub">${cr ? 'Escolha um nome novo de jogador e uma senha: a conta nasce com banca fake de R$ 100,00, salva no banco de dados. São no máximo 50 contas.' : 'Digite o nome da sua conta e a senha para carregar sua banca e seus bilhetes.'}</p>
  <form data-f="${cr ? 'criar' : 'entrar'}"><label class="rot" for="nome">Nome do jogador</label><label class="campo">${IC.pessoa}<input id="nome" data-i="f.nome" maxlength="20" value="${esc(f.nome || '')}" placeholder="Ex.: Zé da Odd" autocomplete="off"></label>
  ${cr ? `<div class="par">${`<div>${senha('senha', 'Crie sua senha', 'Mínimo 3 caracteres')}</div><div>${senha('senha2', 'Repita a senha', 'Igual à de cima')}</div>`}</div>` : senha('senha', 'Senha', 'Sua senha')}
  <button class="btn" ${S.pronto && !S.ocupado ? '' : 'disabled'}>${!S.pronto ? 'Carregando...' : S.ocupado ? 'Só um instante...' : cr ? 'Criar conta' : 'Entrar'}</button></form>
  ${cr ? `<div class="previa" style="--c:${f.cor}">${av(f, 'g')}<div><b>${esc((f.nome || '').trim() || 'Seu jogador')}</b><small class="mono">Banca fake de R$ 100,00</small></div></div><span class="rot">Escolha seu avatar</span><div class="avs">${AVATARES.map(a => `<button class="${f.avatar === a ? 'on' : ''}" data-a="avatar" data-v="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div><span class="rot">Cor de destaque</span><div class="cores">${CORES.map(c => `<button class="${f.cor === c ? 'on' : ''}" style="--c:${c}" data-a="cor" data-v="${c}" aria-label="Cor ${c}"></button>`).join('')}</div>` : ''}
  <p class="aviso peq">Brincadeira entre amigos: não use aqui uma senha que você usa em outro lugar.${cr ? '' : ' As contas antigas começam com a senha 123.'}</p>
  ${cr ? '' : `<span class="rot">Já tem conta? Toque no seu nome</span><div class="nomesx">${R.map(c => `<button data-a="nome" data-v="${esc(c.nome)}">${av(c, 'p')}<b>${esc(c.nome)}</b><i class="mono">${real(c.saldo)}</i></button>`).join('')}</div>`}</section>
  <aside class="cartao"><h3>${IC.medalha} Ranking de saldo</h3><p class="mono fraco">Jogos atualizados: ${S.meta ? quando(S.meta.em) : '—'} (Brasília)</p><div class="rk est">${R.slice(0, 5).map(linhaRank).join('') || '<p class="nada">Carregando jogadores...</p>'}</div>${avisoFake}<div class="dica"><p>🃏 Tem aba de Truco mineiro: 1x1 ou 2x2, ponto até 12, com aposta e prêmio em dobro.</p></div></aside></main>`;
}
function telaRanking() {
  const R = ranking(), P = [R[1], R[0], R[2]];
  return `<div class="col7"><div class="cab"><h2>${IC.medalha} Ranking de saldo</h2><button class="chip vdt" data-a="atualizar">${IC.att} Atualizar agora</button></div><p class="mono fraco">Todos os jogadores, do maior saldo para o menor. Jogos atualizados pela última vez em ${S.meta ? quando(S.meta.em) : '—'} (Brasília) — os resultados chegam sozinhos e liquidam os bilhetes, mexendo nos saldos.</p>
  <div class="podio">${P.map((c, i) => c ? `<div class="pd${[2, 1, 3][i]}">${i === 1 ? IC.coroa : ''}<b class="mono">${[2, 1, 3][i]}°</b>${av(c, i === 1 ? 'g' : 'm')}<strong>${esc(c.nome)}</strong><i class="mono">${realP(c.saldo)}</i><small class="mono">${c.recargas ? '🔄 ' + plural(c.recargas, 'recarga') : ''}</small></div>` : '').join('')}</div><div class="rk">${R.map(linhaRank).join('')}</div><p class="mini">Saldo, lucro/prejuízo e bilhetes ganhos/perdidos vêm dos registros salvos no banco de dados. Todo mundo começa com R$ 100,00 fake.</p></div>`;
}
const FT = [[100, '100', '#64748b'], [1000, '1k', '#2563eb'], [10000, '10k', '#059669'], [100000, '100k', '#7c3aed'], [500000, '500k', '#e11d48'], [1000000, '1M', '#ca8a04'], [5000000, '5M', '#0e7490'], [10000000, '10M', '#18181b']];
function telaTransf() {
  const c = eu(), v = lerValor(TF.valor), O = visiveis().filter(x => x.id !== c.id).sort((a, b) => a.nome.localeCompare(b.nome)), p = S.contas[TF.para], T = S.transf.filter(t => t.de === c.id || t.para === c.id).sort((a, b) => b.em - a.em).slice(0, 20);
  const bt = !p ? 'Escolha quem recebe' : !v ? 'Coloque o valor' : v > c.saldo ? 'Saldo fake insuficiente' : `Transferir ${real(v)} para ${esc(p.nome)}`;
  return `<div class="col5"><h2>${IC.setas} Transferir</h2><p class="sub">Passe saldo fake para outro jogador: sai do seu saldo e entra no dele, no mesmo valor.</p><div class="painel meu">${av(c, 'g')}<div><b>${esc(c.nome)}</b><small>SEU SALDO FAKE</small>${cabe(real(c.saldo), 25)}</div></div>
  <div class="painel"><h3><span class="n">1</span> Quem recebe?</h3><div class="quem" data-keep="quem">${O.map(x => `<button class="${TF.para === x.id ? 'on' : ''}" data-a="tfpara" data-v="${esc(x.id)}">${av(x)}<span><b>${esc(x.nome)}</b><small class="mono">Saldo ${real(x.saldo)}</small></span><i></i></button>`).join('')}</div></div>
  <div class="painel"><h3><span class="n">2</span> Quanto você quer transferir?</h3><label class="rot" for="tfvalor">Valor da transferência</label><div class="vl"><label class="cx2v"><b class="mono">R$</b><input id="tfvalor" class="mono" data-i="tfvalor" inputmode="decimal" value="${esc(TF.valor)}" placeholder="0,00"></label><button class="bt" data-a="tflimpa" ${TF.valor ? '' : 'disabled'}>Limpar</button></div><div class="ft">${FT.map(([n, t, k]) => `<button data-a="tfficha" data-v="${n}" style="--f:${k}" ${v + n * 100 > c.saldo ? 'disabled' : ''}><b class="mono">${t}</b></button>`).join('')}</div><p class="mini c">Toque numa ficha para somar · pode tocar várias vezes</p></div>
  <div class="painel"><h3><span class="n">3</span> Confirmar</h3><button class="btn" data-a="tfenvia" ${p && v && v <= c.saldo && !S.ocupado ? '' : 'disabled'}>${bt}</button><p class="mini c">Dinheiro 100% fake: só muda o saldo dentro da brincadeira.</p></div>
  <div class="painel"><h3>${IC.hist} Suas últimas transferências</h3>${T.map(t => { const s = t.de === c.id, o = S.contas[s ? t.para : t.de] || S.fora[s ? t.para : t.de]; return `<div class="tl">${av(avPub(o))}<span><b>${esc(o?.adm ? 'Banca FakeBet' : o?.nome || '?')}</b><small>${s ? 'Você enviou' : 'Enviou para você'} · ${quando(t.em)}</small></span><i class="mono ${s ? 'vm' : 'vd'}">${s ? '-' : '+'}${real(t.valor)}</i></div>`; }).join('') || '<p class="nada">Nenhuma transferência ainda.</p>'}</div></div>`;
}
async function transferir() {
  const v = lerValor(TF.valor), p = S.contas[TF.para]; if (!p || p.id === S.eu) throw new Error('Escolha quem recebe.');
  await debitar(S.eu, v); await creditar(p.id, v); await db.collection('transf').add({ de: S.eu, para: p.id, valor: v, em: Date.now() }); TF.valor = ''; TF.para = ''; avisar(`${real(v)} enviado para ${p.nome}!`);
}
// Painel da conta Adm: tirar saldo, excluir e restaurar contas
const AD = { ver: 'cas', id: null, valor: '', exc: null, busca: '' };
const soAdm = () => { if (!eu()?.adm) throw new Error('Só a conta Adm pode fazer isso.'); };
function telaAdm() {
  const q = slug(AD.busca), L = visiveis().filter(c => !q || slug(c.nome).includes(q)).sort((a, b) => estaOn(b) - estaOn(a) || b.saldo - a.saldo), F = Object.values(S.fora).filter(c => !c.adm), v = lerValor(AD.valor), X = AD.exc && S.contas[AD.exc];
  return `<div class="col5"><h2>🛡️ Administrar contas</h2><p class="sub">Só a conta Adm vê esta tela. Quem está online aparece primeiro, com a aba em que está agora. Toque num jogador para ver as últimas apostas, tirar saldo ou excluir a conta.</p><label class="campo busca">${IC.busca}<input id="adbusca" data-i="adbusca" value="${esc(AD.busca)}" placeholder="Buscar jogador" aria-label="Buscar jogador" autocomplete="off"></label>
  <div class="adl">${L.map(c => { const on = AD.id === c.id; return `<div class="adc ${on ? 'on' : ''}"><button class="adt" data-a="adabre" data-v="${esc(c.id)}" aria-expanded="${on}">${av(c)}<span><b>${esc(c.nome)}</b><small class="mono">${real(c.saldo)}</small>${estaOn(c) ? `<small class="adon">${ondeEsta(c)}</small>` : ''}</span>${on ? IC.cima : IC.baixo}</button>${on ? `<div class="adx">${abasUl()}${AD.ver !== 'conta' ? ultimasAp(c) : `<label class="rot" for="advalor">Quanto tirar (R$)</label><input id="advalor" class="cx mono" data-i="advalor" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(AD.valor)}"><p class="mini">${v > c.saldo ? 'Esse valor é maior que o saldo da conta.' : v ? `Vai ficar com ${real(c.saldo - v)}.` : 'Digite o valor ou use Tirar tudo.'}</p><div class="par"><button class="btn" data-a="adtira" data-v="${esc(c.id)}" ${v && v <= c.saldo && !S.ocupado ? '' : 'disabled'}>Tirar ${v ? real(v) : 'saldo'}</button><button class="btn esc" data-a="adtudo" data-v="${esc(c.id)}" ${c.saldo ? '' : 'disabled'}>Tirar tudo</button></div><button class="btn vermelho" data-a="adexc" data-v="${esc(c.id)}">Excluir conta</button>`}</div>` : ''}</div>`; }).join('') || '<p class="nada">Nenhum jogador com esse nome.</p>'}</div>
  ${F.length ? `<h3>Contas excluídas</h3><div class="adl">${F.map(c => `<div class="adc fora"><div class="adt">${av(c)}<span><b>${esc(c.nome)}</b><small class="mono">${real(c.saldo)} · excluída ${quando(c.fora)}</small></span><button class="chip vdt" data-a="advolta" data-v="${esc(c.id)}">Restaurar</button></div></div>`).join('')}</div>` : ''}
  ${X ? `<div class="modal"><div class="painel c"><h3 class="c">Excluir a conta de ${esc(X.nome)}?</h3><p>${esc(X.nome)} sai do site na hora, some do ranking e não consegue mais entrar. Se mudar de ideia, dá para restaurar aqui, com o mesmo saldo.</p><button class="btn vermelho" data-a="adexcok" data-v="${esc(X.id)}" ${S.ocupado ? 'disabled' : ''}>Excluir conta</button><button class="btn esc" data-a="adexc" data-v="">Cancelar</button></div></div>` : ''}</div>`;
}
async function tirarSaldo(id, v) { soAdm(); const n = S.contas[id]?.nome; let f = 0; await mexer('contas/' + id, c => { f = c.adm ? 0 : v === 'tudo' ? c.saldo : v; if (!f || f > c.saldo) { f = 0; return null; } return { saldo: c.saldo - f }; }); if (!f) throw new Error('Não deu para tirar: o saldo da conta mudou. Confira o valor.'); AD.valor = ''; avisar(`${real(f)} tirado de ${n}.`); }
async function excluirConta(id) { soAdm(); const n = S.contas[id]?.nome; const r = await mexer('contas/' + id, c => c.adm ? null : { fora: Date.now(), visto: 0 }); if (!r) throw new Error('Não deu para excluir essa conta.'); AD.exc = AD.id = null; avisar(`Conta de ${n} excluída.`); }
async function voltarConta(id) { soAdm(); const c = S.fora[id]; if (!c) return; if (contaDe(slug(c.nome))) throw new Error(`Já existe outra conta com o nome ${c.nome}.`); if (visiveis().length >= 50) throw new Error('As 50 vagas já foram preenchidas.'); await mexer('contas/' + id, () => ({ fora: 0 })); avisar(`Conta de ${c.nome} restaurada.`); }
function telaConfig() {
  const c = eu(), f = S.form, k = (id, r) => `<label class="rot" for="${id}">${r}</label><label class="campo">${IC.cadeado}<input id="${id}" data-i="f.${id}" type="password" maxlength="40" value="${esc(f[id] || '')}" autocomplete="off"></label>`;
  return `<div class="col5"><h2>${IC.config} Configurações</h2><p class="sub">Conta de ${esc(c.nome)}, criada em ${dataHora(c.criada, { day: '2-digit', month: '2-digit', year: 'numeric' })}.</p><form class="painel" data-f="senha"><h3>${IC.cadeado} Trocar a senha</h3>${k('atual', 'Senha atual')}${k('nova', 'Senha nova')}${k('nova2', 'Repita a senha nova')}<button class="btn" ${S.ocupado ? 'disabled' : ''}>Trocar senha</button><p class="mini c">Não use uma senha que você usa em outro lugar.</p></form></div>`;
}
const recarga = () => eu().saldo >= 500 || RC.conta !== S.eu ? '' : RC.por ? `<p class="aviso">${avisoRec(RC.por)}</p>` : RC.ok ? `<p class="aviso rec">Sua banca está quase zerada. <button class="chip vdt" data-a="recarga">🔄 Recarregar R$ 100,00 fake</button></p>` : '';
// Quem está com o site aberto: cada um dá um sinal na própria conta a cada 3 minutos, só com a tela visível
const SINAL = 180000;
const online = () => visiveis().filter(c => c.id === S.eu || Date.now() - (c.visto || 0) < SINAL + 75000).sort((a, b) => (b.id === S.eu) - (a.id === S.eu) || a.nome.localeCompare(b.nome));
let ultSinal = 0, ultOnde = '', tOnde = 0;
// Trocou de aba: avisa logo, para o Adm ver em que tela a pessoa está
function mudouAba() { if (!S.eu || S.aba === ultOnde || eu()?.adm) return; ultOnde = S.aba; clearTimeout(tOnde); tOnde = setTimeout(() => sinal(true), 700); }
function sinal(forca) { if (!S.eu || !db || eu()?.adm || document.hidden || !forca && Date.now() - ultSinal < SINAL) return; ultSinal = Date.now(); db.doc('contas/' + S.eu).update({ visto: ultSinal, ult: ultSinal, onde: ultOnde = S.aba }).catch(e => console.warn(e)); }
function sumir(id = S.eu) { if (!id || !db || S.contas[id]?.adm || !ultSinal) return; ultSinal = 0; db.doc('contas/' + id).update({ visto: 0, ult: Date.now() }).catch(() => { }); }
setInterval(() => sinal(), 20000); setInterval(() => { if (S.eu && !document.hidden && (!RL.certo || performance.now() - RL.ult > 600000)) acertarRelogio(S.eu); }, 3000); document.addEventListener('visibilitychange', () => { if (S.eu) { RL.certo = false; if (!document.hidden) acertarRelogio(S.eu); } }); document.addEventListener('visibilitychange', () => sinal()); addEventListener('pagehide', () => sumir());
const estaOn = c => c.id === S.eu || Date.now() - (c.visto || 0) < SINAL + 75000;
function ha(ms) { const m = Math.floor(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24); return m < 1 ? 'há menos de 1 minuto' : m < 60 ? `há ${plural(m, 'minuto')}` : h < 24 ? `há ${plural(h, 'hora')}${m % 60 && h < 6 ? ` e ${m % 60} min` : ''}` : `há ${plural(d, 'dia')}`; }
function telaMov() {
  const u = c => Math.max(c.ult || 0, c.visto || 0), L = visiveis().map(c => ({ c, on: estaOn(c), u: u(c) })).sort((a, b) => b.on - a.on || b.u - a.u || a.c.nome.localeCompare(b.c.nome));
  return `<div class="col5"><h2>${IC.hist} Movimentações</h2><p class="sub">Quem está no site agora e quando cada um entrou pela última vez.</p><div class="movs">${L.map(({ c, on, u }) => `<div class="mov ${on ? 'on' : ''}">${av(c)}<span><b>${esc(c.nome)}${c.id === S.eu ? ' <em>você</em>' : ''}</b><small>${on ? eu()?.adm ? ondeEsta(c) : 'Online agora' : u ? `Online pela última vez ${ha(Date.now() - u)}` : 'Ainda não entrou no site novo'}</small></span>${!on && u ? `<time class="mono">${quando(u)}</time>` : ''}<i></i></div>`).join('')}</div></div>`;
}
function quemOnline() { const L = online(); return `<section class="onl" aria-label="Jogadores online"><b><i></i>${L.length} online</b><div data-keep="onl">${L.map(c => `<span style="--c:${c.cor}">${av(c, 'p')}${esc(c.nome)}${c.id === S.eu ? ' <em>você</em>' : ''}</span>`).join('')}</div>${L.length === 1 && L[0].id === S.eu ? '<small>Só você por enquanto.</small>' : ''}</section>`; }
function telaApp() {
  const atual = ABAS.find(x => x[0] === S.aba) || ['config', '⚙️', 'Configurações'], c = eu(), pos = ranking().findIndex(x => x.id === c.id) + 1, T = { ranking: telaRanking, transf: telaTransf, meus: telaMeus, truco: telaTruco, config: telaConfig, mov: telaMov, adm: c.adm ? telaAdm : telaMov, bilhete: () => `<div class="col5">${painelBilhete()}</div>` };
  if (S.aba === 'truco' && TR.mesa) { const m = S.mesas[TR.mesa]; if (m && m.st !== 'cancelada' && m.js.some(j => j.id === S.eu)) return mesaTruco(m); }
  return `<header class="topo"><div class="l1"><div class="lm">${btMenu}${marca}</div><div class="dirt"><div class="saldo">${IC.carteira}<div><small>SALDO FAKE<i> · ${esc(c.nome)} · ${c.adm ? 'conta oculta' : pos + '° lugar'}</i></small>${cabe(real(c.saldo), 18)}</div></div><div class="uz">${av(c)}<span><b>${esc(c.nome)}</b><small class="mono">${c.adm ? 'conta oculta' : pos + '° no ranking'}</small></span><button data-a="sair">${IC.troca} Sair</button></div><button class="red2" data-a="atualizar" aria-label="Atualizar" title="Atualizar">${IC.att}</button><button class="red2 ${S.aba === 'config' ? 'on' : ''}" data-a="aba" data-v="config" aria-label="Configurações" title="Configurações">${IC.config}</button></div></div>
  <p class="onde">${S.aba === 'futebol' ? '' : btVolta}<span>${atual[1]}</span> ${atual[2]}${S.bilhete.length && S.aba !== 'bilhete' ? `<button class="chip vdt" data-a="aba" data-v="bilhete">🎟️ Bilhete <b>${S.bilhete.length}</b></button>` : ''}</p></header>
  <main>${avisoFake}${S.leitura ? '<p class="aviso ruim">Você está só olhando.</p>' : ''}${S.avisos.map(a => `<p class="aviso ${a.tipo}" role="status">${esc(a.t)}</p>`).join('')}${recarga()}${S.link ? `<div class="modal"><div class="painel"><h3>Link do bilhete<button class="limpar" data-a="fechalnk" aria-label="Fechar">${IC.x}</button></h3><p>Copie e mande para quem quiser:</p><input class="lnk" readonly value="${esc(S.link)}"></div></div>` : ''}${S.aba === 'futebol' ? quemOnline() : ''}${(T[S.aba] || (() => telaEsporte(S.aba)))()}</main>`;
}
// Telas de jogo: montadas uma vez e atualizadas por dentro
const FIXAS = { bacbo: [telaBac, bacTick, 'tbac'], roleta: [telaRol, rolTick, 'trol'], aviao: [telaAv, avTick, 'tavi'], mines: [telaMn, mnTick, 'tmni'], estudio: [telaEs, esTick, 'testu'] };
// Recarga: só aparece com a banca zerada e sem nenhuma aposta de jogo aberta (aposta esportiva pode ficar pendente)
const RC = { ok: false, por: '', conta: null, aba: '', prox: 0, esp: 4000, vendo: false };
const avisoRec = g => g === 'Truco' || g === 'Mines' ? `Você tem uma partida aberta no ${g}. Termine ela para poder recarregar a banca.` : `Sua aposta no ${g} ainda está aberta. Quando ela acabar, se a banca estiver zerada, a recarga aparece aqui.`;
function abertoAqui() { // o que este aparelho já sabe
  const meu = a => a.conta === S.eu && a.pago === undefined, r = rRod();
  if (BB.enviando || BB.rod === rodadaAgora() && totAp(BB.pend) || Object.values(S.bacap).some(a => meu(a) && totAp(a))) return 'Bac Bo';
  if (RB.enviando || RB.conta === S.eu && RB.rod === r && somaR(RB.ap) !== RB.pago || Object.values(S.rolap).some(a => meu(a) && somaR(a.ap))) return 'Roleta';
  if (AV.P.some(P => P.ap && P.ap.st !== 'fila' && P.ap.dono === S.eu)) return 'Aviator'; if (MN.quem === S.eu && (MN.ocup || vivoM())) return 'Mines';
  if (ES.env || totE(ES.pend) || ES.m && ES.m.conta === S.eu && ES.m.pago === undefined && totE(ES.m)) return 'Estúdio Futebol'; return mesaMinha() ? 'Truco' : '';
}
async function jogoAberto() { // confere também no banco: vale para outra aba, outro aparelho e página recarregada
  const c = S.eu, l = abertoAqui(); if (l) return l; const salas = db.collection('salas');
  for (const [nome, n, soma] of [['bacap', 'Bac Bo', totAp], ['rolap', 'Roleta', a => somaR(a.ap)]]) { let a = false; (await db.collection(nome).where('conta', '==', c).where('ab', '==', true).get()).docs.forEach(d => { const x = { ...d.data(), id: d.id }; if (x.pago === undefined && soma(x)) { a = true; if (!S[nome][d.id]) S[nome][d.id] = x; } }); if (a) return n; }
  if ((await salas.where('conta', '==', c).where('av', '==', true).get()).docs.length) { recuperarAv(); return 'Aviator'; }
  if ((await db.doc('salas/min_' + c).get()).data()?.st === 'jogando') return 'Mines';
  const f = (await db.doc('salas/fs_' + c).get()).data(); if (f && f.pago === undefined && totE(f)) { if (!ES.m || ES.m.r !== f.r) recuperarE(); return 'Estúdio Futebol'; }
  return (await db.collection('mesas').orderBy('em', 'desc').limit(15).get()).docs.some(d => { const m = d.data(); return (m.st === 'aberta' || m.st === 'jogando') && m.js?.some(j => j.id === c); }) ? 'Truco' : '';
}
function mudaRC(ok, por) { if (RC.ok === ok && RC.por === por) return; RC.ok = ok; RC.por = por; render(); }
async function olharRecarga() {
  if (!S.eu || !eu() || !db) return; const ag = Date.now(); if (RC.conta !== S.eu) Object.assign(RC, { conta: S.eu, ok: false, por: '', prox: ag + 1500, esp: 4000 }); if (RC.aba !== S.aba) { RC.aba = S.aba; RC.esp = 4000; RC.prox = Math.min(RC.prox, ag + 1500); }
  if (VO.n || saldoVivo() >= 500) { RC.prox = ag + 1500; RC.esp = 4000; return mudaRC(false, ''); } const l = abertoAqui(); if (l) { RC.prox = ag + 1500; RC.esp = 4000; return mudaRC(false, l); }
  if (RC.ok || RC.vendo || document.hidden || ag < RC.prox) return; RC.vendo = true; const c = S.eu; let por = null; try { por = await jogoAberto(); } catch (e) { console.warn(e); } RC.vendo = false;
  RC.prox = Date.now() + RC.esp; RC.esp = Math.min(60000, RC.esp * 2); if (por !== null && S.eu === c && RC.conta === c && !VO.n && saldoVivo() < 500) mudaRC(!por, por); // sem resposta do banco, tenta de novo depois
}
// Botão de recarga também dentro dos jogos de tela cheia
setInterval(() => { olharRecarga(); let e = $('#rec'); const on = !!(S.eu && eu() && FIXAS[S.aba] && RC.ok && RC.conta === S.eu && saldoVivo() < 500 && !VO.n); if (on && !e) { e = document.createElement('div'); e.id = 'rec'; e.innerHTML = '<span>Sua banca zerou.</span><button data-a="recarga">🔄 Recarregar R$ 100,00 fake</button>'; document.body.append(e); } else if (!on && e) e.remove(); }, 400);
let ultima = '', fila = 0, telaV = '';
// Atualiza só o que mudou, sem recriar os campos: recriar fechava o teclado do celular a cada letra
function remendar(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.id !== b.id) return a.replaceWith(b); if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; } if (a.isEqualNode(b)) { if (a.nodeName === 'INPUT' && a.value !== b.value) a.value = b.value; if (!a.querySelector('input,select')) return; }
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  const A = [...a.childNodes], B = [...b.childNodes]; B.forEach((n, i) => A[i] ? remendar(A[i], n) : a.append(n)); A.slice(B.length).forEach(n => n.remove());
  if (a.nodeName === 'INPUT' && a.value !== b.value) a.value = b.value; if (a.nodeName === 'SELECT') a.value = [...a.options].find(o => o.hasAttribute('selected'))?.value ?? a.options[0]?.value;
}
function render() { if (!fila) fila = requestAnimationFrame(desenhar); }
function desenhar() {
  fila = 0; precisa(S.aba); mudouAba(); ligarUlt(); if (S.eu && S.pronto && !eu()) { const x = S.fora[S.eu]; S.eu = null; S.auth = 'entrar'; S.menu = false; TR.mesa = null; if (x) S.excl = `A conta ${x.nome} foi excluída pelo administrador.`; } const fixa = S.eu && FIXAS[S.aba], bac = S.eu && S.aba === 'bacbo', h = !S.eu ? telaLogin() : fixa ? fixa[0]() : telaApp(), root = $('#app');
  const telaA = S.eu + '|' + S.aba; if (h !== ultima && telaA === telaV && !fixa) { const t = document.createElement('template'); t.innerHTML = h; const B = [...t.content.childNodes], A = [...root.childNodes]; B.forEach((n, i) => A[i] ? remendar(A[i], n) : root.append(n)); A.slice(B.length).forEach(n => n.remove()); ultima = h; document.body.className = S.eu && $('.tmesa') ? 'ttruco' : ''; }
  telaV = telaA;
  if (h !== ultima) {
    const a = document.activeElement, id = a && root.contains(a) && a.id, sel = id && a.selectionStart, ss = id && a.selectionEnd, keep = {}; root.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = [e.scrollLeft, e.scrollTop]); const y = scrollY;
    root.innerHTML = h; ultima = h; root.querySelectorAll('[data-keep]').forEach(e => { const k = keep[e.dataset.keep]; if (k) { e.scrollLeft = k[0]; e.scrollTop = k[1]; } });
    if (id) { const e = document.getElementById(id); if (e) { e.focus({ preventScroll: true }); try { if (sel !== null && e.setSelectionRange) e.setSelectionRange(sel, ss); } catch { } } } scrollTo(0, y);
    document.body.className = !S.eu ? '' : fixa ? fixa[2] : $('.tmesa') ? 'ttruco' : '';
  }
  const g = $('#gav'), gh = gaveta(); if (g._h !== gh) { const era = !!g._h; g._h = gh; g.innerHTML = gh; if (gh && !era) g.querySelector('.gt button').focus({ preventScroll: true }); if (!gh && era) $('[data-a=menu]')?.focus({ preventScroll: true }); }
  if (fixa && !bac) fixa[1]();
  if (bac) { bacTick(); const f = $('#fichas'); if (f && !f._ok) { f._ok = 1; const b = f.querySelector('.on'); if (b) f.scrollLeft = b.offsetLeft - f.clientWidth / 2; } }
}
function irAba(v) { S.menu = false; S.aba = v; S.busca = ''; S.liga = ''; S.max = 40; S.filtro = 'todos'; S.avisos = []; BB.menu = BB.hist = BB.confirma = false; render(); requestAnimationFrame(() => { scrollTo(0, 0); }); }
const A = {
  aba: irAba, auth: v => { S.auth = v; S.form.senha = S.form.senha2 = ''; S.avisos = []; }, avatar: v => S.form.avatar = v, cor: v => S.form.cor = v, nome: v => { S.form.nome = v; S.form.senha = ''; setTimeout(() => $('#senha')?.focus(), 60); },
  sair: () => { sumir(); S.menu = false; S.eu = null; S.auth = 'entrar'; S.form = { avatar: '⚽', cor: CORES[0] }; S.bilhete = []; S.avisos = []; TR.mesa = null; TR.criando = false; scrollTo(0, 0); },
  atualizar: async () => { await buscarJogos(); await placaresAoVivo(); await liquidar(); avisar(S.meta ? `Tudo sincronizado. Jogos e odds são de ${quando(S.meta.em)}.` : 'Tudo sincronizado.'); },
  recarga: () => seguro(async () => { const g = await jogoAberto(); if (g) { mudaRC(false, g); throw new Error(avisoRec(g)); } let ok; await mexer('contas/' + S.eu, c => { ok = c.saldo < 500; return ok ? { saldo: c.saldo + 10000, recargas: c.recargas + 1 } : null; }); if (ok) avisar('Banca recarregada com R$ 100,00 fake!'); }),
  filtro: v => S.filtro = v, liga: v => S.liga = v, abrir: v => S.abertos[v] = !S.abertos[v], sel: togSel, maisj: () => S.max = (S.max || 40) + 40, compb: () => compartilhar(S.bilhete, S.valor), compa: v => { const b = S.apostas[v]; if (b) compartilhar(b.sels, (b.valor / 100).toFixed(2).replace('.', ',')); }, fechalnk: () => S.link = '', limparBil: () => { S.bilhete = []; S.veio = ''; }, valor: v => S.valor = v, apostar: () => seguro(apostar),
  tfpara: v => TF.para = v, tflimpa: () => TF.valor = '', tfficha: v => TF.valor = ((lerValor(TF.valor) + v * 100) / 100).toFixed(2).replace('.', ','), tfenvia: () => seguro(transferir),
  bac: apostarBac, ficha: v => { BB.ficha = +v; bacTick(); }, bacmenu: () => { BB.menu = !BB.menu; bacTick(); }, bachist: () => { BB.hist = true; BB.menu = false; bacTick(); }, bacexc: () => { BB.confirma = true; BB.menu = false; bacTick(); }, bacexc2: () => seguro(excluirRodadas), bacfecha: () => { BB.hist = BB.confirma = false; bacTick(); },
  trregras: () => TR.regras = !TR.regras, trajuda: () => TR.ajuda = !TR.ajuda, trnovo: () => TR.criando = true, trcancela: () => TR.criando = false, trn: v => TR.n = +v, trd: v => TR.d = v, trv: v => TR.valor = v, trcriar: () => seguro(criarMesa), trentra: (v, k) => seguro(() => entrarMesa(v, +k)), trmesa: v => TR.mesa = v, trlobby: () => { TR.mesa = null; TR.saindo = false; }, trsaindo: () => TR.saindo = true, trficar: () => TR.saindo = false, trsai: v => seguro(() => sairMesa(v)), trjoga: (v, k) => seguro(() => jogarCarta(v, k)), trpede: v => seguro(() => pedir(v)), trsim: v => seguro(() => responder(v, true)), trnao: v => seguro(() => responder(v, false)),
  menu: () => S.menu = !S.menu, ...A_ROL, ...A_AV, ...A_MN, ...A_ES, ...A_CV,
  adver: v => { AD.ver = v; AU.max = 10; }, admais: () => AU.max += 10, adabre: v => { AD.id = AD.id === v ? null : v; AD.valor = ''; }, adtira: v => seguro(() => tirarSaldo(v, lerValor(AD.valor))), adtudo: v => seguro(() => tirarSaldo(v, 'tudo')), adexc: v => AD.exc = v || null, adexcok: v => seguro(() => excluirConta(v)), advolta: v => seguro(() => voltarConta(v))
};
const campos = { busca: v => S.busca = v, valor: v => S.valor = v, tfvalor: v => TF.valor = v, trvalor: v => TR.valor = v, adbusca: v => AD.busca = v, advalor: v => AD.valor = v, ...C_AV, ...C_MN};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; A[b.dataset.a]?.(b.dataset.v, b.dataset.k); desenhar(); });
document.addEventListener('input', e => { const k = e.target.dataset?.i; if (!k) return; if (k.startsWith('f.')) S.form[k.slice(2)] = e.target.value; else campos[k](e.target.value); render(); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.f; seguro(f === 'criar' ? criarConta : f === 'entrar' ? entrar : f === 'avchat' ? falarAv : trocarSenha); });
setInterval(() => { if (S.eu && (ESP[S.aba] || S.aba === 'mov')) render(); }, 30000);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.menu) { S.menu = false; render(); } });

// Liga no banco
function ouvir(col, guarda, depois) { col.onSnapshot(s => { guarda(s); depois?.(s); render(); }, e => { S.erro = 'A conexão com o banco caiu. Feche e abra a página de novo.'; console.warn(e); render(); }); }
const mapa = (nome, ok = () => true) => s => { const o = {}; s.docs.forEach(d => { const x = d.data(); if (ok(x)) o[d.id] = { ...x, id: d.id }; }); S[nome] = o; };
// Cada coleção só é ouvida quando a aba precisa dela, para caber no plano grátis
const ligado = {}, soMeu = [];
const uma = (k, f) => { if (!ligado[k] && db) { ligado[k] = 1; f(); } };
const abertas = nome => s => { s.docChanges().forEach(m => { const x = { ...m.doc.data(), id: m.doc.id }; if (m.type !== 'removed') S[nome][x.id] = x; else if (S[nome][x.id]) S[nome][x.id].pago ??= 0; }); const v = Object.values(S[nome]); if (v.length > 300) v.sort((a, b) => a.r - b.r).slice(0, 150).forEach(x => { if (x.pago !== undefined) delete S[nome][x.id]; }); };
const rodadas = (nome, n) => ouvir(db.collection(nome).orderBy('r', 'desc').limit(n), s => s.docs.forEach(d => { S[nome][d.id] = { ...d.data(), id: d.id }; }));
function meuOuvir(q, guarda) { soMeu.push(q.onSnapshot(s => { guarda(s); render(); }, e => console.warn(e))); }
function precisa(aba) {
  if (!S.eu) return;
  if (aba === 'bacbo') uma('bac', () => { ouvir(db.collection('bacap').where('ab', '==', true), abertas('bacap')); rodadas('bacrod', 25); });
  if (aba === 'roleta') uma('rol', () => { ouvir(db.collection('rolap').where('ab', '==', true), abertas('rolap')); rodadas('rolrod', 40); });
  if (aba === 'aviao') { uma('aviao', ligarAviao); if (AV.quem !== S.eu) { AV.quem = S.eu; AV.P = [novoPainel(), novoPainel()]; AV.minhas = null; recuperarAv(); } }
  if (aba === 'mines' && MN.quem !== S.eu) { MN.quem = S.eu; MN.rod = 0; MN.plano.clear(); abrirMines(); }
  if (aba === 'estudio') { uma('estudio', ligarEstudio); uma('estap', ouvirApE); }
  if (aba === 'truco') uma('truco', () => ouvir(db.collection('mesas').orderBy('em', 'desc').limit(15), mapa('mesas', x => x.js)));
  if (aba === 'meus') uma('meus', () => meuOuvir(db.collection('apostas').where('conta', '==', S.eu).limit(300), s => { S.ap2 = {}; s.docs.forEach(d => S.ap2[d.id] = { ...d.data(), id: d.id }); juntarAp(); }));
  if (aba === 'transf') uma('transf', () => { const T = {}, g = k => s => { T[k] = s.docs.map(d => d.data()); S.transf = Object.values(T).flat(); }; ['de', 'para'].forEach(k => meuOuvir(db.collection('transf').where(k, '==', S.eu).limit(100), g(k))); });
}
// Pedido do dono em 24/12/2026: todas as bancas em R$ 1.000,00. Vale uma vez por conta; o saldo de antes fica guardado em 'antes'
let igualando = false;
async function igualar() { if (igualando || S.leitura) return; igualando = true; try { for (const c of visiveis()) if (!c.aj) await mexer('contas/' + c.id, x => x.aj || x.adm ? null : { aj: 1, antes: x.saldo, saldo: 100000 }); } catch (e) { console.warn(e); } igualando = false; }
// Pedido do dono em 27/12/2026: tirar R$ 40.000,00 do Gmz, uma vez só
const tirarGmz = () => { const c = S.contas.gmz; if (c && !c.t2712 && !S.leitura) mexer('contas/gmz', x => x.t2712 || x.fora ? null : { t2712: 1, saldo: Math.max(0, x.saldo - 4000000) }).catch(e => console.warn(e)); };
const juntarAp = () => { S.apostas = { ...S.ap2, ...S.ap1 }; };
// Os pênaltis saíram do site: devolve a aposta de desafio ou partida que ficou aberta
async function devolverPenaltis() {
  const eu1 = S.eu; try { for (const [i, k] of ['jog0', 'jog1'].entries()) for (const d of (await db.collection('salas').where(k, '==', eu1).where('pv', '==', true).get()).docs) { let g = 0; await mexer('salas/' + d.id, x => { g = 0; if (!x.pv || x['dv' + i]) return null; if (x.st === 'pfi') { if (x.pago || x.venc !== i) return null; g = x.valor * 2; return { pago: true, pv: false }; } if (x.st !== 'pab' && x.st !== 'pjo') return null; g = x.valor; return { ['dv' + i]: true, pv: x.st === 'pjo' && !x['dv' + (1 - i)] }; }); if (g) await creditar(eu1, g); } } catch (e) { console.warn(e); }
}
// O tigre saiu do site: acerta giros que não tinham chegado ao banco
async function acertarTigre() { const k = 'fb_tg_' + S.eu; try { const x = Math.trunc(+localStorage.getItem(k)) || 0; if (!x) return; localStorage.removeItem(k); try { await mover(x); } catch (e) { if (e.code) localStorage.setItem(k, x); } } catch (e) { console.warn(e); } }
// Ao entrar: paga o que ficou aberto de uma visita anterior
async function entrou() {
  RL.certo = false; acertarRelogio(S.eu);
  sinal(true); MN.quem = AV.quem = null; recuperarAv(); recuperarE(); acertarTigre(); devolverPenaltis();
  soMeu.splice(0).forEach(f => f()); ligarConvites(); delete ligado.meus; delete ligado.transf; S.ap2 = {}; S.transf = []; juntarAp(); const c = S.eu;
  for (const nome of ['bacap', 'rolap']) try { const s = await db.collection(nome).where('conta', '==', c).where('ab', '==', true).get(); s.docs.forEach(d => { S[nome][d.id] ||= { ...d.data(), id: d.id }; }); } catch (e) { console.warn(e); }
}
// Jogos, placares e odds: um robô do GitHub atualiza o ramo "dados" uma vez por semana (e quando mandam rodar)
const DADOS = 'https://raw.githubusercontent.com/Mateus000077/fakebet/dados/jogos.json';
async function buscarJogos() {
  try {
    const n = Math.floor(Date.now() / 60000), le = async u => { const r = await fetch(u + '?t=' + n, { cache: 'no-store' }); if (!r.ok) throw new Error(u); return r.json(); };
    const x = await le(DADOS).catch(() => le('dados/jogos.json')), o = {};
    for (const L of Object.values(x.ligas)) if (ESP[L.esp]) for (const id in L.jogos || {}) { const j = L.jogos[id]; if (j && j.casa && j.fora && !isNaN(new Date(j.ini))) o[id] = { ...j, id, esp: L.esp, liga: L.liga, ord: L.ord, sl: L.sl, ...(j.status === 'encerrado' || j.status === 'cancelado' ? {} : S.vivo[id]) }; }
    S.jogos = o; S.meta = { em: x.em }; abrirLink(); render(); liquidar(); placaresAoVivo();
  } catch (e) { console.warn(e); }
}
// Placares na hora: o próprio site pergunta à fonte pelos jogos que já começaram, sem depender do robô
S.vivo = {}; try { S.vivo = JSON.parse(localStorage.getItem('fb_placares') || '{}'); } catch { }
const FONTE = 'https://site.api.espn.com/apis/site/v2/sports/', diaET = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }).replaceAll('-', ''), num = v => Math.trunc(Number(v) || 0);
function lerFutebol(c) {
  const T = {}; c.competitors.forEach(t => T[t.homeAway] = t); const a = T.home, b = T.away, st = c.status.type, n = st.name || '', ext = /AET|PEN|EXTRA/.test(n);
  if (/CANCEL|ABANDON|FORFEIT/.test(n)) return { status: 'cancelado' }; if (/POSTPONED/.test(n)) return { status: 'agendado', adiado: true };
  if (st.state === 'in') return { status: 'ao_vivo', gc: num(a.score), gf: num(b.score), min: c.status.displayClock || '' };
  if (!(st.state === 'post' && st.completed)) return null;
  const seg = d => d.clock?.value || 0, det = c.details || [], stats = {}; let G = [num(a.score), num(b.score)], gols = det.filter(d => d.scoringPlay && !d.shootout);
  if (ext) { if (!gols.length) return G[0] || G[1] ? null : { status: 'encerrado', gc: 0, gf: 0, stats }; gols = gols.filter(g => seg(g) <= 5400); G = [a, b].map(t => gols.filter(g => g.team?.id === t.id).length); }
  if (gols.length && gols.length === G[0] + G[1]) { const t = gols.reduce((x, y) => seg(y) < seg(x) ? y : x).team?.id; if (t === a.id || t === b.id) stats.primeiro = t === a.id ? 'c' : 'f'; }
  const esc = [a, b].map(t => { const s = (t.statistics || []).find(x => x.name === 'wonCorners'); return s && /^[\d.]+$/.test(s.displayValue) ? num(s.displayValue) : null; });
  if (!ext && !esc.includes(null) && esc[0] + esc[1]) stats.escanteios = esc; if (!ext && det.length) stats.cartoes = det.filter(d => d.yellowCard || d.redCard).length;
  return { status: 'encerrado', gc: G[0], gf: G[1], stats };
}
const nomeT = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/ +/).filter(x => x.length > 1).sort().join(' ');
function lerTenis(c, j) {
  let [A1, B1] = c.competitors; if (nomeT(j.casa) === nomeT(B1.athlete?.displayName)) [A1, B1] = [B1, A1]; const L = [A1, B1].map(p => p.linescores || []), g = L.map(l => l.filter(s => s.winner).length), st = c.status.type, sets = L[0].map((s, i) => ({ a: num(s.value), b: num(L[1][i]?.value) }));
  if (st.completed) return { status: 'encerrado', gc: g[0], gf: g[1], stats: { sets }, ...(Math.max(...g) < (j.alvo || 2) || /RETIRED|WALKOVER|FORFEIT/.test(st.name) ? { wo: true } : {}) };
  return /CANCEL/.test(st.name) ? { status: 'cancelado' } : st.state === 'in' ? { status: 'ao_vivo', gc: g[0], gf: g[1], stats: { sets } } : null;
}
let vendo = false;
let volta = 0;
async function placaresAoVivo() {
  if (vendo || document.hidden || !S.meta) return; vendo = true;
  try {
    const J = Object.values(S.jogos).filter(j => { const h = (Date.now() - new Date(j.ini)) / 36e5; return j.esp !== 'mesa' && !j.semHora && h > -.2 && h < 240 && j.status !== 'encerrado' && j.status !== 'cancelado'; }), P = {};
    const comAp = new Set(Object.values(S.apostas).filter(b => b.st === 'pendente').flatMap(b => b.sels.map(s => s.j))); J.sort((a, b) => comAp.has(b.id) - comAp.has(a.id) || new Date(b.ini) - new Date(a.ini)); // primeiro os jogos com aposta
    for (const j of J) { const d = diaET(j.ini); if (j.esp === 'futebol') { if (j.sl && j.es) (P[`soccer/${j.sl}/scoreboard?dates=${d}&limit=300`] ||= []).push(j); } else for (const t of ['atp', 'wta']) (P[`tennis/${t}/scoreboard?dates=${d}&limit=200`] ||= []).push(j); }
    const K = Object.keys(P), B = K.filter(u => P[u].some(j => comAp.has(j.id))), O = K.filter(u => !B.includes(u)), v0 = O.length ? volta % O.length : 0, U = [...B, ...O.slice(v0), ...O.slice(0, v0)].slice(0, 24); volta += Math.max(1, 24 - B.length); let mudou = false; // o resto em rodízio
    await Promise.all(U.map(async u => {
      try {
        const r = await fetch(FONTE + u); if (!r.ok) return; const E = (await r.json()).events || [];
        const C = u.startsWith('soccer') ? E.map(e => [e.id, e.competitions[0]]) : E.flatMap(e => (e.groupings || []).filter(g => /singles/.test(g.grouping?.slug || '')).flatMap(g => (g.competitions || []).map(c => [c.id, c])));
        for (const j of P[u]) {
          const c = (C.find(x => j.es && x[0] === j.es) || (j.esp === 'tenis' && C.find(([, c]) => { const n = c.competitors.map(p => nomeT(p.athlete?.displayName)); return n.includes(nomeT(j.casa)) && n.includes(nomeT(j.fora)) && Math.abs(new Date(c.date) - new Date(j.ini)) < 108e6; })) || [])[1];
          const x = c && (j.esp === 'futebol' ? lerFutebol(c) : lerTenis(c, j)); if (!x) continue;
          S.vivo[j.id] = x; const v = S.jogos[j.id]; if (v && v.status !== 'encerrado' && JSON.stringify([v.status, v.gc, v.gf, v.min]) !== JSON.stringify([x.status, x.gc, x.gf, x.min])) { Object.assign(v, x); mudou = true; }
        }
      } catch (e) { console.warn(e); }
    }));
    if (mudou) { render(); liquidar(); try { localStorage.setItem('fb_placares', JSON.stringify(Object.fromEntries(Object.entries(S.vivo).filter(([i, x]) => x.status === 'encerrado' && S.jogos[i])))); } catch { } }
    if (mudou && Object.keys(P).length > 24) setTimeout(placaresAoVivo, 4000);
  } finally { vendo = false; }
}
setInterval(placaresAoVivo, 60000); document.addEventListener('visibilitychange', () => placaresAoVivo());
async function ligar() {
  render(); S.ap1 = {}; S.ap2 = {}; const t = setTimeout(() => { if (!S.pronto) { S.erro = 'O banco de dados ainda não respondeu. Confira a internet; vai carregar sozinho quando voltar.'; render(); } }, 10000);
  buscarJogos(); setInterval(buscarJogos, 300000); db = abrirBanco(); if (!db) { clearTimeout(t); S.erro = 'O site está sendo preparado. Volte daqui a pouco.'; return render(); }
  ouvir(db.collection('contas'), mapa('contas', x => x.nome && !x.fora), s => { S.fora = {}; s.docs.forEach(d => { const x = d.data(); if (x.nome && x.fora) S.fora[d.id] = { ...x, id: d.id }; }); if (!s.metadata.fromCache) { S.pronto = true; S.erro = ''; clearTimeout(t); liquidar(); igualar(); tirarGmz(); } });
  ouvir(db.collection('apostas').where('st', '==', 'pendente').limit(400), s => { S.ap1 = {}; s.docs.forEach(d => S.ap1[d.id] = { ...d.data(), id: d.id }); juntarAp(); }, liquidar);
}
ligar();

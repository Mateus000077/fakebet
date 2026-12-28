// Ligação com o Firebase (plano grátis). A chave abaixo é pública por natureza: quem protege os dados são as regras do Firestore.
const FIREBASE = { apiKey: 'AIzaSyAcyCRjX2JLqVEASiDC6bOoGuxhGhVzj44', authDomain: 'fakebet-354c3.firebaseapp.com', projectId: 'fakebet-354c3', storageBucket: 'fakebet-354c3.firebasestorage.app', messagingSenderId: '722924217105', appId: '1:722924217105:web:e5e24ec5ca93ff486f22b0' };
function abrirBanco() {
  if (self.BANCO_TESTE) return self.BANCO_TESTE; if (!FIREBASE) return null;
  firebase.initializeApp(FIREBASE); const f = firebase.firestore(); f.settings({ ignoreUndefinedProperties: true, merge: true }); return f;
}
// Cria um documento só se ele ainda não existir; devolve o que ficou valendo
const criarSe = (caminho, dados) => db.runTransaction(async t => { const ref = db.doc(caminho), s = await t.get(ref); if (s.exists) return { novo: false, d: s.data() }; t.set(ref, dados); return { novo: true, d: dados }; });
// Hora oficial: a do servidor do banco. Conta com um cronômetro que não muda quando alguém mexe no relógio do celular
// ok = já tem a hora do servidor; certo = conferida desde a última vez que a tela apagou ou o site ficou escondido
const RL = { ok: false, certo: false, base: 0, em: 0, ida: 0 };
const agora = () => RL.ok ? Math.round(RL.base + performance.now() - RL.em) : Date.now();
async function horaServidor(conta) {
  if (self.BANCO_TESTE) return self.HORA_TESTE ? self.HORA_TESTE() : Date.now();
  const ref = db.doc('salas/rel_' + conta); await ref.set({ st: 'rel', t: firebase.firestore.FieldValue.serverTimestamp() }); RL.ida = performance.now();
  return (await ref.get({ source: 'server' })).data().t.toMillis();
}
async function acertarRelogio(conta) {
  if (!conta || !db || RL.vai) return; RL.vai = true; let m = null;
  for (let i = 0; i < 3; i++) try { const a = performance.now(); RL.ida = 0; const h = await horaServidor(conta), b = RL.ida || performance.now(); if (!m || b - a < m.d) m = { d: b - a, base: h, em: (a + b) / 2 }; if (m.d < 250) break; } catch (e) { console.warn(e); }
  // Se o banco não responder à conta da hora, usa a hora do servidor do próprio site (precisão de meio segundo)
  if (!m) try { const x = performance.now(), r = await fetch('index.html?h=' + Math.random(), { method: 'HEAD', cache: 'no-store' }), h = Date.parse(r.headers.get('date')); if (h) m = { base: h + 500, em: (x + performance.now()) / 2 }; } catch (e) { console.warn(e); }
  if (m) Object.assign(RL, { ok: true, certo: !document.hidden, base: m.base, em: m.em }); RL.vai = false; RL.ult = performance.now(); return !!m;
}

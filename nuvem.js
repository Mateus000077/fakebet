// Ligação com o Firebase (plano grátis). A chave abaixo é pública por natureza: quem protege os dados são as regras do Firestore.
const FIREBASE = { apiKey: 'AIzaSyAcyCRjX2JLqVEASiDC6bOoGuxhGhVzj44', authDomain: 'fakebet-354c3.firebaseapp.com', projectId: 'fakebet-354c3', storageBucket: 'fakebet-354c3.firebasestorage.app', messagingSenderId: '722924217105', appId: '1:722924217105:web:e5e24ec5ca93ff486f22b0' };
function abrirBanco() {
  if (self.BANCO_TESTE) return self.BANCO_TESTE; if (!FIREBASE) return null;
  firebase.initializeApp(FIREBASE); const f = firebase.firestore(); f.settings({ ignoreUndefinedProperties: true, merge: true }); return f;
}
// Cria um documento só se ele ainda não existir; devolve o que ficou valendo
const criarSe = (caminho, dados) => db.runTransaction(async t => { const ref = db.doc(caminho), s = await t.get(ref); if (s.exists) return { novo: false, d: s.data() }; t.set(ref, dados); return { novo: true, d: dados }; });

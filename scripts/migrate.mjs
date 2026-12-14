// Casa: passo 1. Move as tarefas, eventos e avisos antigos (listas partilhadas)
// para uma casa própria. Corre uma vez, a partir do GitHub Actions.
// Os dados antigos ficam onde estão, como cópia de segurança (as novas regras fecham-nos).
import admin from 'firebase-admin';

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();

const people = (await db.collection('people').get()).docs;
if (!people.length) { console.log('Não há pessoas antigas para mudar. Nada a fazer.'); process.exit(0); }

// Não corre duas vezes
for (const p of people) {
  const u = await db.doc('users/' + p.id).get();
  if (u.exists) { console.log('Já foi feito antes (encontrei users/' + p.id.slice(0, 6) + '…). Nada a fazer.'); process.exit(0); }
}

const members = Object.fromEntries(people.map(p => [p.id, p.data().who]));
const house = db.collection('households').doc();
const pick = (d, keys) => Object.fromEntries(keys.filter(k => k in d).map(k => [k, d[k]]));
const ITEM = ['title', 'due', 'w', 'part', 'owner', 'done', 'doneAt', 'createdAt'];
const EVENT = ['title', 'who', 'part', 'rep', 'days', 'dates', 'skip', 'createdAt'];

const w = db.bulkWriter();
w.set(house, { name: 'Casa', members, createdAt: Date.now() });
for (const p of people) w.set(db.doc('users/' + p.id), { household: house.id });

let n = { items: 0, events: 0, tokens: 0 };
for (const d of (await db.collection('items').get()).docs) { w.set(house.collection('items').doc(d.id), pick(d.data(), ITEM)); n.items++; }
for (const d of (await db.collection('events').get()).docs) { w.set(house.collection('events').doc(d.id), pick(d.data(), EVENT)); n.events++; }
for (const d of (await db.collection('tokens').get()).docs) {
  const t = d.data();
  if (!t.uid || !(t.uid in members)) continue;
  w.set(house.collection('tokens').doc(d.id), { uid: t.uid, who: t.who, updatedAt: t.updatedAt || Date.now() });
  n.tokens++;
}
await w.close();

console.log(`Feito. Casa criada para ${people.length} pessoa(s): ${n.items} tarefas, ${n.events} eventos, ${n.tokens} telemóveis com avisos.`);

// Rembit: relatório do teste (beta). Sem nomes nem tarefas, só datas e contagens.
// Corre à mão no GitHub Actions: Actions > Relatório do beta > Run workflow.
import admin from 'firebase-admin';

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const H = 3600e3, D = 24 * H;
const fmt = ms => ms ? new Date(ms).toISOString().slice(0, 10) : '-';
const yes = b => (b ? 'sim' : 'não');

const houses = (await db.collection('households').get()).docs;
let rows = [], tot = { n: 0, joined: 0, joined48: 0, notifBoth: 0, partnerActive: 0 };

for (const h of houses) {
  const d = h.data();
  const slots = Object.values(d.members || {});
  const partner = slots.find(s => s !== 'L');
  const created = typeof d.createdAt === 'number' ? d.createdAt : 0;
  const joinH = d.joinedAt && created ? Math.round((d.joinedAt - created) / H) : null;
  const notif = d.notifOn || {}, first = d.firstAction || {};
  const pFirst = partner ? first[partner] : 0;
  const partnerWeek1 = !!(pFirst && d.joinedAt && pFirst - d.joinedAt <= 7 * D);
  const items = (await h.ref.collection('items').count().get()).data().count;
  const events = (await h.ref.collection('events').count().get()).data().count;
  tot.n++;
  if (partner) tot.joined++;
  if (joinH !== null && joinH <= 48) tot.joined48++;
  if (slots.length === 2 && slots.every(s => notif[s])) tot.notifBoth++;
  if (partnerWeek1) tot.partnerActive++;
  rows.push([h.id.slice(0, 6), fmt(created), yes(!!d.inviteSharedAt), partner ? `${joinH ?? '?'}h` : 'não', slots.map(s => notif[s] ? 'sim' : 'não').join('/'), yes(partnerWeek1), items, events]);
}

const head = ['casa', 'criada', 'convite', 'par entrou', 'avisos', 'par ativo sem.1', 'tarefas', 'eventos'];
console.log(head.join(' | '));
for (const r of rows) console.log(r.join(' | '));
console.log('');
const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '-');
console.log(`Casas: ${tot.n}`);
console.log(`Par entrou: ${tot.joined} (${pct(tot.joined, tot.n)}), em 48h: ${tot.joined48} (${pct(tot.joined48, tot.n)})`);
console.log(`Avisos ligados nos dois: ${tot.notifBoth} (${pct(tot.notifBoth, tot.joined)} das casas com par)`);
console.log(`Par fez algo na 1.ª semana: ${tot.partnerActive} (${pct(tot.partnerActive, tot.joined)} das casas com par)`);

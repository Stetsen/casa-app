// Rembit: envia avisos às horas de cada altura (hora de Madrid), casa a casa.
// Corre no GitHub Actions. Precisa do segredo FIREBASE_SERVICE_ACCOUNT.
import admin from 'firebase-admin';

const SLOTS = [ // [altura, hora, minuto]
  ['manha', 8, 30],
  ['almoco', 13, 0],
  ['fim', 18, 30],
  ['noite', 21, 0],
];
const WINDOW_MIN = 45;           // o GitHub às vezes atrasa; aceita até 45 min depois
const TZ = 'Europe/Madrid';
const LABEL = { manha: 'De manhã', almoco: 'Ao almoço', fim: 'Fim do trabalho', noite: 'À noite' };
const EVL = { dia: 'dia todo', manha: 'manhã', tarde: 'tarde', noite: 'noite' };

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const force = (process.env.SLOT || 'auto').trim();
const APP = (process.env.APP_URL || '').replace(/\/?$/, '/').replace(/^\/$/, '');

// Data e hora em Madrid
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
}).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${parts.year}-${parts.month}-${parts.day}`;
const nowMin = (+parts.hour % 24) * 60 + +parts.minute;
const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday); // 0 = segunda
const list = arr => arr.length <= 4 ? arr.join(', ') : arr.slice(0, 4).join(', ') + ` e mais ${arr.length - 4}`;

// Envia a uma pessoa de uma casa (todos os telemóveis dela)
async function send(house, tokensSnap, who, title, body) {
  const tokens = tokensSnap.docs.filter(d => d.data().who === who).map(d => d.id);
  if (!tokens.length) return;
  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    webpush: {
      notification: { tag: 'rembit-' + title, ...(APP ? { icon: APP + 'icons/icon-192.png', badge: APP + 'icons/badge-96.png' } : {}) },
      ...(APP ? { fcmOptions: { link: APP } } : {}),
    },
  });
  // apaga telemóveis que já não existem
  await Promise.all(res.responses.map((r, i) => {
    const c = r.error?.code || '';
    if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token') || c.includes('invalid-argument'))
      return house.collection('tokens').doc(tokens[i]).delete();
  }));
  console.log(`casa ${house.id.slice(0, 6)} · ${who}: ${res.successCount} ok, ${res.failureCount} falhas`);
}

// "[Nome] juntou-se à vossa casa": avisa quem convidou, uma vez, em qualquer corrida
const houses = (await db.collection('households').get()).docs;
if (force !== 'test') for (const h of houses) {
  const d = h.data();
  if (!d.joinedAt || d.joinNotified || Date.now() - d.joinedAt > 3 * 864e5) continue;
  const joiner = Object.values(d.members || {}).find(x => x !== 'L');
  const tokensSnap = await h.ref.collection('tokens').get();
  await send(h.ref, tokensSnap, 'L', 'Rembit', `${(d.names || {})[joiner] || 'O teu par'} juntou-se à vossa casa.`);
  await h.ref.update({ joinNotified: true });
}

// Que altura é agora?
let slot = force === 'test' ? 'test' : SLOTS.find(([k]) => k === force)?.[0];
if (!slot) {
  const hit = SLOTS.find(([, h, m]) => nowMin >= h * 60 + m && nowMin < h * 60 + m + WINDOW_MIN);
  if (!hit) { console.log(`nada a enviar às ${parts.hour}:${parts.minute}`); process.exit(0); }
  slot = hit[0];
  // não envia duas vezes a mesma altura no mesmo dia
  try { await db.doc(`notifylog/${today}_${slot}`).create({ at: Date.now() }); }
  catch { console.log(`${slot} já enviado hoje`); process.exit(0); }
}

console.log(`${houses.length} casa(s), altura: ${slot}`);

for (const h of houses) {
  const house = h.ref;
  const members = [...new Set(Object.values(h.data().members || {}))];
  const tokensSnap = await house.collection('tokens').get();
  if (!tokensSnap.size) continue;

  if (slot === 'test') {
    for (const who of members) await send(house, tokensSnap, who, 'Rembit', 'Os avisos estão a funcionar.');
    continue;
  }

  const items = (await house.collection('items').get()).docs.map(d => d.data());
  const events = slot === 'manha' ? (await house.collection('events').get()).docs.map(d => d.data()) : [];

  for (const who of members) {
    const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
    let title, body;
    if (slot === 'manha') {
      const evs = events.filter(e => (e.who === 'A' || e.who === who) &&
        (e.rep ? (e.days || []).includes(dow) && !(e.skip || []).includes(today) : (e.dates || []).includes(today)));
      const bits = [];
      if (mine.length) bits.push(`${mine.length} tarefa${mine.length > 1 ? 's' : ''}: ${list(mine.map(i => i.title))}`);
      if (evs.length) bits.push('Agenda: ' + list(evs.map(e => e.title + (EVL[e.part] && e.part !== 'dia' ? ` (${EVL[e.part]})` : ''))));
      if (!bits.length) continue;
      title = 'Bom dia. Hoje no Rembit';
      body = bits.join(' · ');
    } else {
      let now = mine.filter(i => i.part === slot);
      if (slot === 'noite') now = now.concat(mine.filter(i => !i.part));
      if (!now.length) continue;
      title = LABEL[slot];
      body = (slot === 'noite' && now.some(i => !i.part) ? 'Ainda por fazer hoje: ' : '') + list(now.map(i => i.title));
    }
    await send(house, tokensSnap, who, title, body);
  }
}

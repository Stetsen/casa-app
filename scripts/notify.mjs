// Casa: envia avisos às horas de cada altura (hora de Madrid).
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

const tokensSnap = await db.collection('tokens').get();
const tokensFor = who => tokensSnap.docs.filter(d => d.data().who === who).map(d => d.id);

async function send(who, title, body) {
  const tokens = tokensFor(who);
  if (!tokens.length) { console.log(`sem telemóveis registados para ${who}`); return; }
  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    webpush: {
      notification: { tag: 'casa-' + title, ...(APP ? { icon: APP + 'icons/icon-192.png' } : {}) },
      ...(APP ? { fcmOptions: { link: APP } } : {}),
    },
  });
  // apaga telemóveis que já não existem
  await Promise.all(res.responses.map((r, i) => {
    const c = r.error?.code || '';
    if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token') || c.includes('invalid-argument'))
      return db.doc('tokens/' + tokens[i]).delete();
  }));
  console.log(`${who}: ${title} | ${body} -> ${res.successCount} ok, ${res.failureCount} falhas`);
}

if (force === 'test') {
  for (const who of ['L', 'S']) await send(who, 'Casa', 'Os avisos estão a funcionar.');
  process.exit(0);
}

// Que altura é agora?
let slot = SLOTS.find(([k]) => k === force)?.[0];
if (!slot) {
  const hit = SLOTS.find(([, h, m]) => nowMin >= h * 60 + m && nowMin < h * 60 + m + WINDOW_MIN);
  if (!hit) { console.log(`nada a enviar às ${parts.hour}:${parts.minute}`); process.exit(0); }
  slot = hit[0];
  // não envia duas vezes a mesma altura no mesmo dia
  try { await db.doc(`notifylog/${today}_${slot}`).create({ at: Date.now() }); }
  catch { console.log(`${slot} já enviado hoje`); process.exit(0); }
}

const items = (await db.collection('items').get()).docs.map(d => d.data());
const events = (await db.collection('events').get()).docs.map(d => d.data());
const list = arr => arr.length <= 4 ? arr.join(', ') : arr.slice(0, 4).join(', ') + ` e mais ${arr.length - 4}`;

for (const who of ['L', 'S']) {
  const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
  let title, body;
  if (slot === 'manha') {
    const evs = events.filter(e => (e.who === 'A' || e.who === who) &&
      (e.rep ? (e.days || []).includes(dow) && !(e.skip || []).includes(today) : (e.dates || []).includes(today)));
    const bits = [];
    if (mine.length) bits.push(`${mine.length} tarefa${mine.length > 1 ? 's' : ''}: ${list(mine.map(i => i.title))}`);
    if (evs.length) bits.push('Agenda: ' + list(evs.map(e => e.title + (EVL[e.part] && e.part !== 'dia' ? ` (${EVL[e.part]})` : ''))));
    if (!bits.length) continue;
    title = 'Bom dia. Hoje na Casa';
    body = bits.join(' · ');
  } else {
    let now = mine.filter(i => i.part === slot);
    if (slot === 'noite') now = now.concat(mine.filter(i => !i.part));
    if (!now.length) continue;
    title = LABEL[slot];
    body = (slot === 'noite' && now.some(i => !i.part) ? 'Ainda por fazer hoje: ' : '') + list(now.map(i => i.title));
  }
  await send(who, title, body);
}

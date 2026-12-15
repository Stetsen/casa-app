// Rembit: lógica dos avisos, partilhada pela Cloud Function e pelo script de teste manual.
// Não importa o firebase-admin: recebe db (Firestore) e messaging de quem a chama.

export const TZ = 'Europe/Madrid';
export const SLOTS = [ // [altura, hora, minuto], hora de Madrid
  ['manha', 8, 30],
  ['almoco', 13, 0],
  ['fim', 18, 30],
  ['noite', 21, 0],
];
const LABEL = { manha: 'Bom dia', almoco: 'Hora de almoço', fim: 'Acabou o trabalho', noite: 'À noite' };
const EVL = { dia: 'dia todo', manha: 'manhã', tarde: 'tarde', noite: 'noite' };

// Data e hora em Madrid
export function madridNow(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
  }).formatToParts(date).map(x => [x.type, x.value]));
  return {
    today: `${p.year}-${p.month}-${p.day}`,
    min: (+p.hour % 24) * 60 + +p.minute,
    dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), // 0 = segunda
    label: `${p.hour}:${p.minute}`,
  };
}

// Que altura corresponde a esta hora (aceita até `windowMin` minutos de atraso)
export function slotAt(now, windowMin) {
  const hit = SLOTS.find(([, h, m]) => now.min >= h * 60 + m && now.min < h * 60 + m + windowMin);
  return hit ? hit[0] : null;
}

// Garante que cada altura só é enviada uma vez por dia
export async function claim(db, today, slot) {
  try { await db.doc(`notifylog/${today}_${slot}`).create({ at: Date.now() }); return true; }
  catch { return false; }
}

// Frases dos avisos para um dia (guia de marca: factos, sem culpa)
function texts(today) {
  // «Tarefa», «Outra» e «Mais uma» (no máximo 3 nomes, depois "e mais N")
  const q = t => `«${t}»`;
  const list = arr => {
    const n = arr.map(q);
    if (n.length > 3) return n.slice(0, 3).join(', ') + ` e mais ${n.length - 3}`;
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0];
  };
  const daysLate = due => Math.round((Date.parse(today) - Date.parse(due)) / 864e5);
  // Escada dos avisos (guia de marca): factos, sem culpa
  function lateLine(late) {
    if (!late.length) return '';
    if (late.length > 1) return `Ficaram de dias anteriores: ${list(late.map(i => i.title))}.`;
    const d = daysLate(late[0].due);
    return d <= 1 ? `${q(late[0].title)} ficou de ontem. Convém tratar hoje.` : `${q(late[0].title)} está na lista há ${d} dias.`;
  }
  const stillLine = arr => arr.length === 1
    ? `${q(arr[0].title)} ainda está na lista de hoje.`
    : `${list(arr.map(i => i.title))} ainda estão na lista de hoje.`;
  return { q, list, lateLine, stillLine };
}

// Envia a uma pessoa de uma casa (todos os telemóveis dela)
async function send({ messaging, app }, house, tokensSnap, who, title, body) {
  const tokens = tokensSnap.docs.filter(d => d.data().who === who).map(d => d.id);
  if (!tokens.length) return 0;
  const res = await messaging.sendEachForMulticast({
    tokens,
    notification: { title, body },
    webpush: {
      notification: { tag: 'rembit-' + title, ...(app ? { icon: app + 'icons/icon-192.png', badge: app + 'icons/badge-96.png' } : {}) },
      ...(app ? { fcmOptions: { link: app } } : {}),
    },
  });
  // apaga telemóveis que já não existem
  await Promise.all(res.responses.map((r, i) => {
    const c = r.error?.code || '';
    if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token') || c.includes('invalid-argument'))
      return house.collection('tokens').doc(tokens[i]).delete();
  }));
  console.log(`casa ${house.id.slice(0, 6)} · ${who}: ${res.successCount} ok, ${res.failureCount} falhas`);
  return res.successCount;
}

// Última vez que cada pessoa recebeu um aviso (só o servidor lê e escreve)
const stateDoc = (db, hid, who) => db.doc(`notifystate/${hid}_${who}`);

// "[Nome] juntou-se à vossa casa": avisa quem convidou, uma vez
export async function joinNotice(ctx, ref, data) {
  if (!data.joinedAt || data.joinNotified) return;
  const joiner = Object.values(data.members || {}).find(x => x !== 'L');
  const tokensSnap = await ref.collection('tokens').get();
  await send(ctx, ref, tokensSnap, 'L', 'Rembit', `${(data.names || {})[joiner] || 'O teu par'} juntou-se à vossa casa.`);
  await ref.update({ joinNotified: true });
}

// Envia uma altura ('manha', 'almoco', 'fim', 'noite' ou 'test') a todas as casas
export async function runSlot({ db, messaging, app = '', slot, now = madridNow() }) {
  const ctx = { messaging, app };
  const { today, dow } = now;
  const { list, lateLine, stillLine } = texts(today);

  const houses = (await db.collection('households').get()).docs;
  console.log(`${houses.length} casa(s), altura: ${slot}`);
  for (const h of houses) {
    const house = h.ref;
    const members = [...new Set(Object.values(h.data().members || {}))];
    const tokensSnap = await house.collection('tokens').get();
    if (!tokensSnap.size) continue;

    if (slot === 'test') {
      for (const who of members) await send(ctx, house, tokensSnap, who, 'Rembit', 'Os avisos estão a funcionar.');
      continue;
    }

    const items = (await house.collection('items').get()).docs.map(d => d.data());
    const events = slot === 'manha' ? (await house.collection('events').get()).docs.map(d => d.data()) : [];

    for (const who of members) {
      const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
      let title = LABEL[slot], lines = [];
      if (slot === 'manha') {
        const evs = events.filter(e => (e.who === 'A' || e.who === who) &&
          (e.rep ? (e.days || []).includes(dow) && !(e.skip || []).includes(today) : (e.dates || []).includes(today)));
        const due = mine.filter(i => i.due === today);
        if (due.length) lines.push(`Hoje: ${list(due.map(i => i.title))}.`);
        lines.push(lateLine(mine.filter(i => i.due < today)));
        if (evs.length) lines.push('Na agenda: ' + evs.map(e => e.title + (EVL[e.part] && e.part !== 'dia' ? ` (${EVL[e.part]})` : '')).join(', ') + '.');
      } else {
        const atSlot = mine.filter(i => i.part === slot);
        const due = atSlot.filter(i => i.due === today);
        if (due.length) lines.push(`${slot === 'noite' ? 'Hoje à noite' : 'Hoje'}: ${list(due.map(i => i.title))}.`);
        let late = atSlot.filter(i => i.due < today);
        if (slot === 'noite') {
          // à noite também vai o que não tem altura
          const open = mine.filter(i => !i.part && i.due === today);
          if (open.length) lines.push(stillLine(open));
          late = late.concat(mine.filter(i => !i.part && i.due < today));
        }
        lines.push(lateLine(late));
      }
      const body = lines.filter(Boolean).join(' ');
      if (!body) continue;
      if (await send(ctx, house, tokensSnap, who, title, body)) await stateDoc(db, h.id, who).set({ at: Date.now() });
    }
  }
}

// "Lembrar de novo": repete o que ainda está por fazer, para quem ativou, ao intervalo que escolheu.
// 9:00-13:00 manhã · 13:01-18:00 almoço · 18:01-22:30 tudo o que está aberto hoje.
// Em todas as janelas: tarefas de dias anteriores e de hoje cuja altura já passou.
const WINDOWS = [[9 * 60, 13 * 60, ['manha']], [13 * 60 + 1, 18 * 60, ['almoco']], [18 * 60 + 1, 22 * 60 + 30, null]];
const PART_MIN = Object.fromEntries(SLOTS.map(([k, h, m]) => [k, h * 60 + m]));
export const REPEAT_OPTIONS = [60, 90, 120];
const SLACK_MS = 5 * 60e3; // as corridas não são exatas ao segundo

export async function runRepeats({ db, messaging, app = '', now = madridNow(), at = Date.now() }) {
  const win = WINDOWS.find(([a, b]) => now.min >= a && now.min <= b);
  if (!win) return;
  const parts = win[2];
  const { today } = now;
  const { list, lateLine } = texts(today);
  const ctx = { messaging, app };

  for (const h of (await db.collection('households').get()).docs) {
    const d = h.data();
    const repeat = d.repeat || {};
    const members = [...new Set(Object.values(d.members || {}))].filter(w => REPEAT_OPTIONS.includes(repeat[w]));
    if (!members.length) continue;
    const tokensSnap = await h.ref.collection('tokens').get();
    if (!tokensSnap.size) continue;
    let items = null;

    for (const who of members) {
      const st = await stateDoc(db, h.id, who).get();
      const last = st.exists ? st.data().at || 0 : 0;
      if (at - last < repeat[who] * 60e3 - SLACK_MS) continue;
      items ??= (await h.ref.collection('items').get()).docs.map(x => x.data());
      const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
      const todays = mine.filter(i => i.due === today)
        .filter(i => !parts || parts.includes(i.part) || (i.part && PART_MIN[i.part] <= now.min));
      const lines = [];
      if (todays.length) lines.push(`Ainda na lista: ${list(todays.map(i => i.title))}.`);
      lines.push(lateLine(mine.filter(i => i.due < today)));
      const body = lines.filter(Boolean).join(' ');
      if (!body) continue;
      if (await send(ctx, h.ref, tokensSnap, who, 'Rembit', body)) await stateDoc(db, h.id, who).set({ at });
    }
  }
}

// ---------- Avisos do par: tarefa nova e tarefa feita ----------
// Um aviso por ação, ao outro membro da casa. Nunca entre as 22:30 e as 8:00 (hora de Madrid).
// Cada pessoa pode desligar em Definições (pnotify[slot] === false); ligado por defeito.
const DOW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const QUIET = { from: 22 * 60 + 30, to: 8 * 60 };

export function isQuiet(now = madridNow()) {
  return now.min >= QUIET.from || now.min < QUIET.to;
}

function addDaysISO(iso, n) {
  const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// "para hoje", "para amanhã", "para qui 17 dez", "para quando der"
export function whenText(item, today) {
  if (!item.due) return 'para quando der';
  if (item.due === today) return 'para hoje';
  if (item.due === addDaysISO(today, 1)) return 'para amanhã';
  const d = new Date(item.due + 'T12:00:00Z');
  const label = `${DOW[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()} ${MES[d.getUTCMonth()]}`;
  return item.w === 'week' ? `até ${label}` : `para ${label}`;
}

const otherOf = (members, who) => [...new Set(Object.values(members || {}))].find(x => x !== who);
const wants = (house, who) => (house.pnotify || {})[who] !== false;

// Quem deve ser avisado quando uma tarefa é criada: o outro, se for para ele ou para ninguém.
export function createdRecipient(house, item) {
  const by = item.createdBy;
  if (!by) return null;
  const to = otherOf(house.members, by);
  if (!to || !(!item.owner || item.owner === to)) return null;
  return wants(house, to) ? to : null;
}

// Quem deve ser avisado quando uma tarefa é feita: o outro, se era para ele, para ninguém, ou se foi ele que a criou.
export function doneRecipient(house, item) {
  const by = item.doneBy;
  if (!by) return null;
  const to = otherOf(house.members, by);
  if (!to) return null;
  if (!(!item.owner || item.owner === to || item.createdBy === to)) return null;
  return wants(house, to) ? to : null;
}

export async function notifyCreated(ctx, houseRef, item, now = madridNow()) {
  if (isQuiet(now)) return;
  const house = (await houseRef.get()).data() || {};
  const to = createdRecipient(house, item);
  if (!to) return;
  const name = (house.names || {})[item.createdBy] || 'O teu par';
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit',
    `${name} adicionou «${item.title}» ${whenText(item, now.today)}.`);
}

export async function notifyDone(ctx, houseRef, item, now = madridNow()) {
  if (isQuiet(now)) return;
  const house = (await houseRef.get()).data() || {};
  const to = doneRecipient(house, item);
  if (!to) return;
  const name = (house.names || {})[item.doneBy] || 'O teu par';
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit', `${name} fez «${item.title}».`);
}

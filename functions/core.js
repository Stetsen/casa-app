// Rembit: lógica dos avisos, partilhada pela Cloud Function e pelo script de teste manual.
// Não importa o firebase-admin: recebe db (Firestore) e messaging de quem a chama.

export const TZ = 'Europe/Madrid';
export const SLOTS = [ // [altura, hora, minuto], hora de Madrid
  ['manha', 8, 30],
  ['almoco', 13, 0],
  ['fim', 18, 30],
  ['noite', 21, 0],
];

// Textos dos avisos em cada idioma. Cada pessoa recebe no seu (house.langs[slot]); por defeito português.
const L = {
  pt: {
    label: { manha: 'Bom dia', almoco: 'Hora de almoço', fim: 'Acabou o trabalho', noite: 'À noite' },
    evl: { dia: 'dia todo', manha: 'manhã', tarde: 'tarde', noite: 'noite' },
    q: t => `«${t}»`, and: 'e', more: n => ` e mais ${n}`,
    lateMany: l => `Ficaram de dias anteriores: ${l}.`,
    lateYesterday: x => `${x} ficou de ontem. Convém tratar hoje.`,
    lateDays: (x, d) => `${x} está na lista há ${d} dias.`,
    stillOne: x => `${x} ainda está na lista de hoje.`,
    stillMany: l => `${l} ainda estão na lista de hoje.`,
    today: 'Hoje', tonight: 'Hoje à noite', agenda: 'Na agenda', still: 'Ainda na lista',
    test: 'Os avisos estão a funcionar.', joined: n => `${n} juntou-se à vossa casa.`, partner: 'O teu par',
    added: (n, x, w) => `${n} adicionou ${x} ${w}.`, did: (n, x) => `${n} fez ${x}.`,
    ev: (n, x, when, tm, forWho) => `${n} marcou ${x} ${when}${tm}, ${forWho}.`,
    evWhen: { today: 'hoje', tomorrow: 'amanhã', more: k => ` e mais ${k} ${k > 1 ? 'dias' : 'dia'}`, weekly: d => `todas as semanas (${d})`, at: h => ` às ${h}` },
    evFor: { A: 'para os dois', you: 'para ti' },
    exp: (n, x, amt, share) => `${n} adicionou ${x}, ${amt}: deves ${share}.`,
    expPaidByYou: (n, x, amt, share) => `${n} registou que pagaste ${x}, ${amt}: ${n} deve-te ${share}.`,
    locale: 'pt-PT',
    w: { any: 'para quando der', today: 'para hoje', tomorrow: 'para amanhã', on: l => `para ${l}`, by: l => `até ${l}` },
    dow: ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'],
    mes: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  },
  es: {
    label: { manha: 'Buenos días', almoco: 'Hora de comer', fim: 'Fin del trabajo', noite: 'Esta noche' },
    evl: { dia: 'todo el día', manha: 'mañana', tarde: 'tarde', noite: 'noche' },
    q: t => `«${t}»`, and: 'y', more: n => ` y ${n} más`,
    lateMany: l => `Quedaron de días anteriores: ${l}.`,
    lateYesterday: x => `${x} quedó de ayer. Conviene hacerlo hoy.`,
    lateDays: (x, d) => `${x} lleva ${d} días en la lista.`,
    stillOne: x => `${x} sigue en la lista de hoy.`,
    stillMany: l => `${l} siguen en la lista de hoy.`,
    today: 'Hoy', tonight: 'Esta noche', agenda: 'En la agenda', still: 'Aún en la lista',
    test: 'Los avisos funcionan.', joined: n => `${n} se ha unido a vuestra casa.`, partner: 'Tu pareja',
    added: (n, x, w) => `${n} ha añadido ${x} ${w}.`, did: (n, x) => `${n} ha hecho ${x}.`,
    ev: (n, x, when, tm, forWho) => `${n} ha apuntado ${x} ${when}${tm}, ${forWho}.`,
    evWhen: { today: 'hoy', tomorrow: 'mañana', more: k => ` y ${k} ${k > 1 ? 'días' : 'día'} más`, weekly: d => `todas las semanas (${d})`, at: h => ` a las ${h}` },
    evFor: { A: 'para los dos', you: 'para ti' },
    exp: (n, x, amt, share) => `${n} ha añadido ${x}, ${amt}: debes ${share}.`,
    expPaidByYou: (n, x, amt, share) => `${n} ha apuntado que pagaste ${x}, ${amt}: ${n} te debe ${share}.`,
    locale: 'es-ES',
    w: { any: 'para cuando se pueda', today: 'para hoy', tomorrow: 'para mañana', on: l => `para el ${l}`, by: l => `hasta el ${l}` },
    dow: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
    mes: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    label: { manha: 'Good morning', almoco: 'Lunchtime', fim: 'Work’s done', noite: 'Tonight' },
    evl: { dia: 'all day', manha: 'morning', tarde: 'afternoon', noite: 'night' },
    q: t => `“${t}”`, and: 'and', more: n => ` and ${n} more`,
    lateMany: l => `Left over from earlier days: ${l}.`,
    lateYesterday: x => `${x} is from yesterday. Best done today.`,
    lateDays: (x, d) => `${x} has been on the list for ${d} days.`,
    stillOne: x => `${x} is still on today’s list.`,
    stillMany: l => `${l} are still on today’s list.`,
    today: 'Today', tonight: 'Tonight', agenda: 'On the calendar', still: 'Still on the list',
    test: 'Reminders are working.', joined: n => `${n} joined your home.`, partner: 'Your partner',
    added: (n, x, w) => `${n} added ${x} ${w}.`, did: (n, x) => `${n} finished ${x}.`,
    ev: (n, x, when, tm, forWho) => `${n} added ${x} ${when}${tm}, ${forWho}.`,
    evWhen: { today: 'today', tomorrow: 'tomorrow', more: k => ` and ${k} more ${k > 1 ? 'days' : 'day'}`, weekly: d => `every week (${d})`, at: h => ` at ${h}`, on: l => `on ${l}` },
    evFor: { A: 'for both of you', you: 'for you' },
    exp: (n, x, amt, share) => `${n} added ${x}, ${amt}: you owe ${share}.`,
    expPaidByYou: (n, x, amt, share) => `${n} noted you paid ${x}, ${amt}: ${n} owes you ${share}.`,
    locale: 'en-IE',
    w: { any: 'for whenever', today: 'for today', tomorrow: 'for tomorrow', on: l => `for ${l}`, by: l => `by ${l}` },
    dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    mes: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};
export const langOf = (house, who) => { const l = ((house || {}).langs || {})[who]; return L[l] ? l : 'pt'; };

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
function texts(today, lang = 'pt') {
  const T = L[lang] || L.pt;
  // «Tarefa», «Outra» e «Mais uma» (no máximo 3 nomes, depois "e mais N")
  const q = T.q;
  const list = arr => {
    const n = arr.map(q);
    if (n.length > 3) return n.slice(0, 3).join(', ') + T.more(n.length - 3);
    return n.length > 1 ? n.slice(0, -1).join(', ') + ` ${T.and} ` + n[n.length - 1] : n[0];
  };
  const daysLate = due => Math.round((Date.parse(today) - Date.parse(due)) / 864e5);
  // Escada dos avisos (guia de marca): factos, sem culpa
  function lateLine(late) {
    if (!late.length) return '';
    if (late.length > 1) return T.lateMany(list(late.map(i => i.title)));
    const d = daysLate(late[0].due);
    return d <= 1 ? T.lateYesterday(q(late[0].title)) : T.lateDays(q(late[0].title), d);
  }
  const stillLine = arr => arr.length === 1 ? T.stillOne(q(arr[0].title)) : T.stillMany(list(arr.map(i => i.title)));
  return { T, q, list, lateLine, stillLine };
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
  const T = L[langOf(data, 'L')];
  await send(ctx, ref, tokensSnap, 'L', 'Rembit', T.joined((data.names || {})[joiner] || T.partner));
  await ref.update({ joinNotified: true });
}

// Envia uma altura ('manha', 'almoco', 'fim', 'noite' ou 'test') a todas as casas
export async function runSlot({ db, messaging, app = '', slot, now = madridNow() }) {
  const ctx = { messaging, app };
  const { today, dow } = now;

  const houses = (await db.collection('households').get()).docs;
  console.log(`${houses.length} casa(s), altura: ${slot}`);
  for (const h of houses) {
    const house = h.ref;
    const hd = h.data();
    const members = [...new Set(Object.values(hd.members || {}))];
    const tokensSnap = await house.collection('tokens').get();
    if (!tokensSnap.size) continue;

    if (slot === 'test') {
      for (const who of members) await send(ctx, house, tokensSnap, who, 'Rembit', L[langOf(hd, who)].test);
      continue;
    }

    const items = (await house.collection('items').get()).docs.map(d => d.data());
    const events = slot === 'manha' ? (await house.collection('events').get()).docs.map(d => d.data()) : [];

    for (const who of members) {
      const { T, list, lateLine, stillLine } = texts(today, langOf(hd, who));
      const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
      let title = T.label[slot], lines = [];
      if (slot === 'manha') {
        const evs = events.filter(e => (e.who === 'A' || e.who === who) &&
          (e.rep ? (e.days || []).includes(dow) && !(e.skip || []).includes(today) : (e.dates || []).includes(today)));
        const due = mine.filter(i => i.due === today);
        if (due.length) lines.push(`${T.today}: ${list(due.map(i => i.title))}.`);
        lines.push(lateLine(mine.filter(i => i.due < today)));
        if (evs.length) lines.push(`${T.agenda}: ` + evs
          .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
          .map(e => e.title + (e.time ? ` (${e.time.replace(/^0(\d)/, '$1')})` : T.evl[e.part] && e.part !== 'dia' ? ` (${T.evl[e.part]})` : ''))
          .join(', ') + '.');
      } else {
        const atSlot = mine.filter(i => i.part === slot);
        const due = atSlot.filter(i => i.due === today);
        if (due.length) lines.push(`${slot === 'noite' ? T.tonight : T.today}: ${list(due.map(i => i.title))}.`);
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
      const { T, list, lateLine } = texts(today, langOf(d, who));
      const mine = items.filter(i => !i.done && i.due && i.due <= today && (!i.owner || i.owner === who));
      const todays = mine.filter(i => i.due === today)
        .filter(i => !parts || parts.includes(i.part) || (i.part && PART_MIN[i.part] <= now.min));
      const lines = [];
      if (todays.length) lines.push(`${T.still}: ${list(todays.map(i => i.title))}.`);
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
const QUIET = { from: 22 * 60 + 30, to: 8 * 60 };

export function isQuiet(now = madridNow()) {
  return now.min >= QUIET.from || now.min < QUIET.to;
}

function addDaysISO(iso, n) {
  const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// "para hoje", "para amanhã", "para qui 17 dez", "para quando der" (e o mesmo em ES e EN)
export function whenText(item, today, lang = 'pt') {
  const T = L[lang] || L.pt, W = T.w;
  if (!item.due) return W.any;
  if (item.due === today) return W.today;
  if (item.due === addDaysISO(today, 1)) return W.tomorrow;
  const d = new Date(item.due + 'T12:00:00Z');
  const label = `${T.dow[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()} ${T.mes[d.getUTCMonth()]}`;
  return item.w === 'week' ? W.by(label) : W.on(label);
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
  const lang = langOf(house, to), T = L[lang];
  const name = (house.names || {})[item.createdBy] || T.partner;
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit',
    T.added(name, T.q(item.title), whenText(item, now.today, lang)));
}

export async function notifyDone(ctx, houseRef, item, now = madridNow()) {
  if (isQuiet(now)) return;
  const house = (await houseRef.get()).data() || {};
  const to = doneRecipient(house, item);
  if (!to) return;
  const T = L[langOf(house, to)];
  const name = (house.names || {})[item.doneBy] || T.partner;
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit', T.did(name, T.q(item.title)));
}

/* ---------- Agenda e Contas: avisos ao par ---------- */
const hm = h => (h || '').replace(/^0(\d)/, '$1');   // 07:00 → 7:00

// "hoje", "amanhã", "sex 18 dez e mais 2 dias", "todas as semanas (seg, qua)"; e a hora, se houver
export function eventWhen(ev, today, lang = 'pt') {
  const T = L[lang] || L.pt, W = T.evWhen;
  const tm = ev.time ? W.at(hm(ev.time)) : '';
  if (ev.rep) return [W.weekly((ev.days || []).slice().sort((a, b) => a - b).map(i => T.dow[i]).join(', ')), tm];
  const dates = (ev.dates || []).filter(d => d >= today).sort();
  const first = dates[0] || (ev.dates || [])[0] || today;
  let w;
  if (first === today) w = W.today;
  else if (first === addDaysISO(today, 1)) w = W.tomorrow;
  else {
    const d = new Date(first + 'T12:00:00Z');
    const l = `${T.dow[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()} ${T.mes[d.getUTCMonth()]}`;
    w = W.on ? W.on(l) : l;
  }
  if (dates.length > 1) w += W.more(dates.length - 1);
  return [w, tm];
}

// Evento novo: avisa o outro se o evento for para ele ou para os dois.
export async function notifyEvent(ctx, houseRef, ev, now = madridNow()) {
  if (isQuiet(now) || !ev.createdBy) return;
  const house = (await houseRef.get()).data() || {};
  const to = otherOf(house.members, ev.createdBy);
  if (!to || !(ev.who === to || ev.who === 'A') || !wants(house, to)) return;
  const lang = langOf(house, to), T = L[lang];
  const name = (house.names || {})[ev.createdBy] || T.partner;
  const [when, tm] = eventWhen(ev, now.today, lang);
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit',
    T.ev(name, T.q(ev.title), when, tm, ev.who === 'A' ? T.evFor.A : T.evFor.you));
}

// Despesa nova: avisa sempre o outro, com o que muda para ele.
export async function notifyExpense(ctx, houseRef, x, now = madridNow()) {
  if (isQuiet(now) || !x.createdBy) return;
  const house = (await houseRef.get()).data() || {};
  const to = otherOf(house.members, x.createdBy);
  if (!to || !wants(house, to)) return;
  const lang = langOf(house, to), T = L[lang];
  const eur = c => new Intl.NumberFormat(T.locale, { style: 'currency', currency: 'EUR' }).format(Math.round(c) / 100);
  const share = x.split === 'all' ? x.amount : x.amount / 2;
  const name = (house.names || {})[x.createdBy] || T.partner;
  const text = x.paidBy === to ? T.expPaidByYou : T.exp;
  await send(ctx, houseRef, await houseRef.collection('tokens').get(), to, 'Rembit', text(name, T.q(x.title), eur(x.amount), eur(share)));
}

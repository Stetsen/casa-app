// Rembit: Cloud Functions dos avisos.
// - avisos: corre às horas certas (hora de Madrid) e envia a altura que corresponder.
// - parEntrou: avisa quem convidou assim que o par entra na casa.
// - tarefaNova / tarefaFeita: avisam o par quando uma tarefa é adicionada ou feita.
import { setGlobalOptions } from 'firebase-functions/v2';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { TZ, madridNow, slotAt, claim, runSlot, runRepeats, joinNotice, notifyCreated, notifyDone, notifyEvent, notifyExpense } from './core.js';

// Região: tem de ser compatível com a localização da base de dados Firestore (ver README).
const REGION = 'us-central1'; // Firestore em nam5 (EUA): os triggers têm de estar numa região compatível
const APP = 'https://stetsen.github.io/casa-app/';

initializeApp();
setGlobalOptions({ region: REGION, maxInstances: 1, memory: '256MiB' });

// Corre a cada meia hora entre as 8:00 e as 22:30 (Madrid):
// 1) avisos fixos às 08:30, 13:00, 18:30 e 21:00; 2) "Lembrar de novo" para quem o ativou.
export const avisos = onSchedule({ schedule: '0,30 8-22 * * *', timeZone: TZ, retryCount: 1 }, async () => {
  const now = madridNow();
  const db = getFirestore(), messaging = getMessaging();
  const slot = slotAt(now, 10);
  if (slot && (await claim(db, now.today, slot))) await runSlot({ db, messaging, app: APP, slot, now });
  await runRepeats({ db, messaging, app: APP, now });
});

export const parEntrou = onDocumentUpdated('households/{hid}', async (event) => {
  const before = event.data?.before?.data() || {};
  const after = event.data?.after?.data() || {};
  if (!after.joinedAt || before.joinedAt || after.joinNotified) return;
  await joinNotice({ messaging: getMessaging(), app: APP }, event.data.after.ref, after);
});

export const tarefaNova = onDocumentCreated('households/{hid}/items/{id}', async (event) => {
  const item = event.data?.data();
  if (!item || item.done) return;
  await notifyCreated({ messaging: getMessaging(), app: APP }, event.data.ref.parent.parent, item);
});

export const eventoNovo = onDocumentCreated('households/{hid}/events/{id}', async (event) => {
  const ev = event.data?.data();
  if (!ev) return;
  await notifyEvent({ messaging: getMessaging(), app: APP }, event.data.ref.parent.parent, ev);
});

export const despesaNova = onDocumentCreated('households/{hid}/money/{id}', async (event) => {
  const x = event.data?.data();
  if (!x) return;
  await notifyExpense({ messaging: getMessaging(), app: APP }, event.data.ref.parent.parent, x);
});

export const tarefaFeita = onDocumentUpdated('households/{hid}/items/{id}', async (event) => {
  const before = event.data?.before?.data() || {};
  const after = event.data?.after?.data() || {};
  if (before.done || !after.done || !after.doneBy) return;
  await notifyDone({ messaging: getMessaging(), app: APP }, event.data.after.ref.parent.parent, after);
});

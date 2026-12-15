// Rembit: envio manual de avisos (teste ou uma altura à escolha), a partir do GitHub Actions.
// Os avisos automáticos correm na Cloud Function (functions/index.js).
// Precisa do segredo FIREBASE_SERVICE_ACCOUNT.
import admin from 'firebase-admin';
import { runSlot } from '../functions/core.js';

const slot = (process.env.SLOT || 'test').trim();
if (!['test', 'manha', 'almoco', 'fim', 'noite'].includes(slot)) { console.log(`altura desconhecida: ${slot}`); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const app = (process.env.APP_URL || '').replace(/\/?$/, '/').replace(/^\/$/, '');
await runSlot({ db: admin.firestore(), messaging: admin.messaging(), app, slot });

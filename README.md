# Rembit

Shared household app for couples: today's view, tasks, calendar, shopping list and shared expenses, with phone notifications. Installable web app (PWA), in Portuguese, Spanish and English.

- **App:** plain HTML, CSS and JavaScript, no build step, hosted on GitHub Pages.
- **Data and sign-in:** Firebase (Auth + Firestore, compat SDK 10.14.1).
- **Notifications:** Firebase Cloud Functions (Blaze plan) + Firebase Cloud Messaging.
- **Waitlist site:** separate repo `rembit-site` (getrembit.com).

---

## Tabs (modules)

| Tab | File | What it does |
|---|---|---|
| Hoje | `js/hub.js` | Today: events, your tasks and anyone's (max 5), urgent shopping, balance |
| Tarefas | `js/tasks.js` | Tasks by day, then by person; add form with when / time of day / who |
| Agenda | `js/week.js` | Events by week (ids still say `week`); one-off on several dates or weekly, optional time |
| Compras | `js/shop.js` | Shopping list in two sections: next time out / weekly shop |
| Contas | `js/money.js` | Shared expenses, balance and settle-up |

To add a module: a button and a section in `index.html`, one line in `VIEWS` (`js/app.js`), and its render function.

## Files

| File | Role |
|---|---|
| `index.html` | All screens. Scripts load in order; they share globals |
| `config.js` | Firebase web config (real values live only in the deployed repo; never overwrite) |
| `js/i18n.js` | Language detection, ES/EN dictionaries keyed by the PT text, `t()` and `applyI18n()` |
| `js/splash.js` | Logo while the session loads (separate file because of the CSP) |
| `js/util.js` | Dates, `esc()`, constants, `personGroups()`, `patch()`, `toast()` |
| `js/sheet.js` | Edit panel for tasks, events, shopping items and expenses |
| `js/firebase.js` | Sign-in, house creation, invites, data listeners (`listen()`), push setup |
| `js/settings.js` | Settings: names, language, reminders, partner notifications, quick buttons, invite |
| `js/onboarding.js` | First-run steps and tips |
| `js/app.js` | Tabs (`VIEWS`, `setView`, `render`) and add forms |
| `functions/` | Cloud Functions: `avisos`, `parEntrou`, `tarefaNova`, `tarefaFeita`, `eventoNovo`, `despesaNova` (texts in `core.js`, per language) |
| `firestore.rules` | Security rules (publish in the Firebase console after every change) |
| `scripts/check-i18n.mjs` | Checks every `t('…')` has ES and EN; lists unused translations |
| `scripts/notify.mjs`, `report.mjs` | Manual test notification and beta report (GitHub Actions) |

## Data (Firestore)

Everything lives under `households/{hid}`. Each house has two slots: **L** (who created it) and **S** (who joined with the invite). **A** means both (events only).

| Path | Fields |
|---|---|
| `households/{hid}` | `name`, `names{L,S}`, `members{uid:slot}`, `quick[]`, `equick[]`, `langs{slot}`, `repeat{slot}`, `pnotify{slot}`, onboarding dates |
| `items/{id}` | tasks: `title`, `due`, `w`, `part`, `owner`, `done`, `doneAt`, `doneBy`, `createdAt`, `createdBy`, `auto` (`shop` for the automatic shopping task) |
| `events/{id}` | `title`, `who`, `time`, `rep`, `days[]`, `dates[]`, `skip[]`, `createdAt`, `createdBy` (`part` is legacy) |
| `shop/{id}` | `title`, `when` (`next`/`week`), `bought`, `boughtAt`, `boughtBy`, `createdAt`, `createdBy` |
| `money/{id}` | `title`, `amount` (cents), `paidBy`, `split` (`half`/`all`), `createdAt`, `createdBy`, `settleId` |
| `settles/{id}` | `from`, `to`, `amount` (cents), `full`, `createdAt`, `createdBy`, `settleId` |
| `tokens`, `invites`, `notifylog`, `notifystate` | push tokens, invite codes, notification dedupe (server only) |

- The balance is computed on the phone from open expenses and partial payments (`settleId` empty). A full settle-up writes its id into every open expense and payment.
- Automatic task: when "Na próxima saída" goes from empty to one item, a task "Comprar o que faz falta" is created for today, for anyone. It closes when the last urgent item is bought, and is deleted if the urgent items are removed.
- Clean-up on load: tasks done more than 30 days ago, shopping bought more than 60 days ago.

## Security

- Rules: only the two members of a house can read or write it; person fields only accept house slots; each person can only mark themselves (`createdBy`, `doneBy`, `boughtBy`); settled expenses can only change `settleId`.
- Every place that writes HTML escapes user text with `esc()`.
- Content-Security-Policy in `index.html`: scripts only from the app and `www.gstatic.com`, connections only to Google/Firebase. If a new Firebase feature is blocked, the browser console says "Refused to…": add that domain to the policy.
- Emails stay in Firebase Auth. The service account lives only in the GitHub secret `FIREBASE_SERVICE_ACCOUNT`. The API key is restricted to the site.

## Releasing a change

1. Bump the version in `index.html` (all `?v=` values) so phones load the new files.
2. Run `node scripts/check-i18n.mjs` (must say 0 without translation).
3. Merge the PR. If `firestore.rules` changed, publish it in the Firebase console. If `functions/` changed, deploy them (below).

## Cloud Functions

Firestore is in `nam5` (United States), so functions run in `us-central1`.

Deploy from Google Cloud Shell:
```
cd ~/casa-app && git pull && cd functions && npm install && cd .. && npx firebase-tools deploy --only functions --project casa-app-d7ea5
```
First time: `git clone https://github.com/Stetsen/casa-app.git`, then `npx firebase-tools login --no-localhost`. If the deploy says the account is missing permissions, give it the "Service Account User" role in IAM.

**Reminders (`avisos`)**, Madrid time, only when there's something for that person: 8:30 morning summary (tasks and events with times), 13:00 lunch tasks, 18:30 after-work tasks, 21:00 evening and anything still open. Optional repeats ("Lembrar de novo") between 9:00 and 22:30.
**Partner notifications (`tarefaNova`, `tarefaFeita`)**: when a task is added for you or for anyone, and when one that concerns you is done. Never between 22:30 and 8:00. Each person can turn them off.
**Agenda and Contas (`eventoNovo`, `despesaNova`)**: when the other person adds an event for you or for both (with when, time and who), or an expense (with what you owe or are owed). Same switch and quiet hours as partner notifications.
Each notification is sent in the recipient's language (`langs` on the house).

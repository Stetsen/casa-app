# Casa: setup guide

Casa is a web app you install on your Android phones. It has the same Tarefas and Semana as the Claude version, plus real notifications.

- **App:** hosted free on GitHub Pages
- **Shared data and logins:** Firebase (free plan, no card)
- **Notifications:** a GitHub scheduled job that checks Casa every 30 minutes and notifies whoever has something due

Total time: about 45 minutes, done once on a computer.

---

## 1. Put the code on GitHub (5 min)

1. Create a free account at github.com if you don't have one.
2. Click **New repository**. Name it `casa`, set it to **Public** (free GitHub Pages needs that; no personal data lives in the code) and create it.
3. Click **uploading an existing file** and drag in **everything from this folder except the `.github` folder**.
4. Some computers hide or skip the `.github` folder, so create that file by hand: **Add file > Create new file**, type the name `.github/workflows/notify.yml`, paste the contents of that file from this folder, and commit.

## 2. Create the Firebase project (15 min)

1. Go to console.firebase.google.com, click **Create a project**, name it `casa`. You can turn Google Analytics off.
2. On the project home, click the web icon **`</>`**, register the app as `casa`, skip hosting.
3. Firebase shows a block with `apiKey`, `authDomain` and so on. Copy each value into **`config.js`** on GitHub (open the file, click the pencil icon, edit, commit).
4. **Build > Authentication > Get started**, choose **Email/Password** and enable it.
5. **Authentication > Settings > Authorized domains > Add domain**: add `YOURUSERNAME.github.io`.
6. **Build > Firestore Database > Create database**. Pick a location in Europe (for example `europe-southwest1`, which is Madrid) and start in **production mode**.
7. In Firestore, open the **Rules** tab, paste the contents of **`firestore.rules`** and click **Publish**. Each household can only see its own data.
7b. **Authentication > Settings > User actions**: make sure **Email enumeration protection** is turned on.
8. **Project settings (gear icon) > Cloud Messaging > Web Push certificates > Generate key pair**. Copy the key into `vapidKey` in `config.js`.

## 3. Turn on the website (2 min)

1. In the GitHub repo: **Settings > Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
2. After a minute your app is live at **`https://YOURUSERNAME.github.io/casa/`**.

## 4. Turn on the notifications (5 min)

1. Firebase: **Project settings > Service accounts > Generate new private key**. A `.json` file downloads.
   This file is a password for your database. Never upload it to the repo or send it to anyone.
2. GitHub repo: **Settings > Secrets and variables > Actions**.
   - **Secrets** tab > **New repository secret**: name `FIREBASE_SERVICE_ACCOUNT`, value: open the `.json` file in a text editor and paste all of it.
   - **Variables** tab > **New repository variable**: name `APP_URL`, value: your app link from step 3.
3. Open the **Actions** tab. If GitHub asks, click to enable workflows. Then delete the `.json` file from your computer.

## 5. On each phone (2 min each)

1. Open the app link in **Chrome**.
2. Type your email and a password, then tap **Criar conta**. Next time, use **Entrar**.
3. Write your name (and a household name if you like) and tap **Criar casa**. Then tap **Convidar** on the yellow banner to send your partner an invite link.
4. Tap **Ativar avisos** (the yellow button at the top) and allow notifications.
5. Chrome menu (⋮) > **Install app** or **Add to home screen**.


## 6. Test it

GitHub repo > **Actions > Avisos (envio manual) > Run workflow**, choose `test` and run it. Both phones should get "Os avisos estão a funcionar" within a minute.

Optional: once you've both created accounts, go to Firebase **Authentication > Settings > User actions** and turn off **Enable create (sign-up)**.

---

## When notifications arrive (Madrid time)

| Time | What you get |
|---|---|
| 08:30 | Good morning summary: today's tasks plus your events (gym, office) |
| 13:00 | Tasks marked "Ao almoço" |
| 18:30 | Tasks marked "Fim do trabalho" |
| 21:00 | Tasks marked "À noite", plus anything without a time of day still not done |

- Each person only gets their own tasks and tasks for "qualquer um". Nothing is sent when there's nothing to do.
- GitHub sometimes runs scheduled jobs a few minutes late, so a notification can arrive up to about 30 minutes after the time above.
- Reminders are sent by the Cloud Function `avisos` (see section 7). To change the times, edit the `SLOTS` list at the top of `functions/core.js` and deploy again.

## If something doesn't work

- **"Esta conta não tem acesso"**: the email isn't in the Firestore rules, or has a typo there.
- **No "Ativar avisos" button**: notifications are blocked for the site. In Chrome: site settings > Notifications > Allow.
- **Test notification doesn't arrive**: open **Actions**, click the last run and read the log. It says how many phones it sent to and whether any failed.

## 7. Reminders on Firebase Cloud Functions

Automatic reminders run on Firebase, not on GitHub. GitHub Actions is only used for manual tests.

**One-time setup**
1. Firebase console > **Upgrade** > Blaze plan, add a card.
2. Google Cloud console > **Billing > Budgets & alerts** > create a budget of 1 € with email alerts at 50 % and 100 %.
3. The Firestore database is in `nam5` (United States), so the functions run in `us-central1` (`REGION` in `functions/index.js`). Firestore triggers must run in a region compatible with the database location.

**Deploy (first time and after any change in `functions/`)**
1. Open https://console.cloud.google.com, choose the project, and click the **Cloud Shell** icon (top right, `>_`).
2. Run:
   ```
   git clone https://github.com/Stetsen/casa-app.git && cd casa-app/functions && npm install && cd ..
   npx firebase-tools login --no-localhost
   npx firebase-tools deploy --only functions --project casa-app-d7ea5
   ```
3. If it asks to enable APIs (Cloud Functions, Cloud Build, Artifact Registry, Cloud Scheduler, Eventarc), answer yes and run the deploy again if needed.
4. Next time: `cd casa-app && git pull && cd functions && npm install && cd .. && npx firebase-tools deploy --only functions --project casa-app-d7ea5`

**Partner notifications**: `tarefaNova` and `tarefaFeita` tell the other person when a task is added for them (or for nobody), and when a task is done that was theirs, nobody's or created by them. Never between 22:30 and 8:00. Each person can turn them off in Definições.

**Check it works**
- Firebase console > **Functions**: `avisos`, `parEntrou`, `tarefaNova` and `tarefaFeita` are listed.
- Google Cloud console > **Cloud Scheduler**: one job for `avisos`, running every 30 minutes from 8:00 to 22:30 (Madrid). Fixed reminders go out at 8:30, 13:00, 18:30 and 21:00 (up to 10 minutes after). People who turned on **Lembrar de novo** in Definições also get repeats between 9:00 and 22:30 (see `runRepeats` in `functions/core.js`).
- Logs: Firebase console > Functions > `avisos` > Logs.

## Languages (PT, ES, EN)

- The app picks the phone's language (Portuguese, Spanish or English; anything else gets English). Each person can change it in Settings › Language.
- All app text lives in `js/i18n.js`. Portuguese is the source: the Spanish and English dictionaries are keyed by the Portuguese text. Missing keys fall back to Portuguese.
- Each person's language is saved on the household as `langs.<slot>`, so the Cloud Functions send reminders in that person's language. The texts are in `functions/core.js` (object `L`).
- Privacy note: `privacy.html`, `privacy-es.html`, `privacy-en.html`. The app links to the one that matches the language.
- Quick tasks already saved in a household stay as they were typed. Only the suggestions for new households are translated.

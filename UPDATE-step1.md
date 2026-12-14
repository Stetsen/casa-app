# Casa update, step 1: separate households

What changes: each couple's data lives in its own private household, and the database rules only let a household's members see it. Emails stay in Firebase's login system and are never copied into the database. New sign-ups get a verification email.

Casa will be unavailable for a few minutes while you do this. Do the steps in this order.

## 1. Turn on email protection (1 min)
Firebase > **Authentication > Settings > User actions** > make sure **Email enumeration protection** is on. Save.

## 2. Upload the new files to GitHub (5 min)
In your `casa` repo:
- **Replace** `index.html`, `README.md` and `scripts/notify.mjs` (Add file > Upload files, drag them in, commit).
- **Add** `scripts/migrate.mjs` the same way (drag the `scripts` folder, or upload it inside `scripts`).
- **Create** `.github/workflows/migrate.yml`: Add file > Create new file, type that exact name, paste the file's contents, commit.
- **Delete** `seed.json` (open it, click the bin icon, commit). It's no longer used.

## 3. Move your data into your household (2 min)
GitHub > **Actions** > **Mudar dados para casas (passo 1)** > **Run workflow**.
Open the run when it finishes. The last line should say something like:
`Feito. Casa criada para 2 pessoa(s): 5 tarefas, 0 eventos, 2 telemóveis com avisos.`
If it says "Já foi feito antes", it already ran; that's fine.

## 4. Publish the new rules (1 min)
Firebase > **Firestore Database > Rules**. Replace everything with the contents of `firestore.rules`, then **Publish**.

## 5. Check on your phones (2 min)
Close Casa completely on both phones and open it again. Your tasks should be there, as before.
Then GitHub > Actions > **Avisos da Casa** > Run workflow > `test`. Both phones should get a notification.

## If something looks wrong
- **"Bem-vindo, ainda não tens uma casa" on your phone:** the move in step 3 didn't run or failed. Don't tap "Criar casa". Run step 3 again and read the log.
- **Tasks don't load:** check the rules were published (step 4) and that step 3 finished.
- The old data is still in Firestore as a backup (the `items`, `events`, `tokens` and `people` collections). Nobody can open it through the app. Once everything works for a week, you can delete those four collections in the Firebase console.

// Casa · firebase
// Login, casa, dados e avisos (Firebase).
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- Firebase ---------- */
const CFG=self.CASA_CONFIG;
firebase.initializeApp(CFG.firebase);
const auth=firebase.auth(),fs=firebase.firestore();
let me='',hid='',unsub=[];
function gate(which){for(const id of ['gLogin','gHouse','gWait'])$(id).hidden=id!==which;$('gate').hidden=!which}
const ERR={'auth/invalid-credential':'Email ou palavra-passe errados.','auth/wrong-password':'Email ou palavra-passe errados.','auth/user-not-found':'Ainda não há conta com este email. Toca em "Criar conta".','auth/email-already-in-use':'Já existe conta com este email. Toca em "Entrar".','auth/weak-password':'A palavra-passe precisa de pelo menos 6 caracteres.','auth/invalid-email':'Esse email não parece válido.','auth/network-request-failed':'Sem internet.'};
const showErr=e=>{$('gErr').textContent=ERR[e.code]||'Não deu: '+(e.code||e.message)};
$('gForm').onsubmit=e=>{e.preventDefault();$('gErr').textContent='';auth.signInWithEmailAndPassword($('gEmail').value.trim(),$('gPass').value).catch(showErr)};
$('gNew').onclick=()=>{if(!$('gForm').reportValidity())return;$('gErr').textContent='';auth.createUserWithEmailAndPassword($('gEmail').value.trim(),$('gPass').value).then(c=>c.user.sendEmailVerification().catch(()=>{})).catch(showErr)};
$('gHouseBtn').onclick=async()=>{
  const u=auth.currentUser;if(!u)return;$('gHouseBtn').disabled=true;
  const ref=fs.collection('households').doc();
  try{await ref.set({name:'Casa',members:{[u.uid]:'L'},createdAt:Date.now()});await fs.doc('users/'+u.uid).set({household:ref.id})}
  catch(e){$('gHouseBtn').disabled=false;toast('Não foi possível criar a casa');return}
  hid=ref.id;me='L';start();
};
auth.onAuthStateChanged(async u=>{
  unsub.forEach(f=>f());unsub=[];
  if(!u){gate('gLogin');return}
  gate('gWait');
  hid='';me='';
  try{
    const p=await fs.doc('users/'+u.uid).get();
    if(p.exists&&p.data().household){
      const h=await fs.doc('households/'+p.data().household).get();
      const m=h.exists?(h.data().members||{})[u.uid]:'';
      if(m){hid=h.id;me=m}
    }
  }catch(e){}
  if(!hid){gate('gHouse');return}
  start();
});
function start(){
  gate('');
  const base='households/'+hid+'/';
  db={doc:p=>fs.doc(base+p),collection:c=>fs.collection(base+c)};
  unsub.push(db.collection('events').onSnapshot(s=>{events=s.docs.map(x=>({id:x.id,...x.data()}));render()},()=>{}));
  unsub.push(db.collection('items').onSnapshot(s=>{
    items=s.docs.map(x=>({id:x.id,...x.data()}));
    const cut=Date.now()-30*864e5;
    for(const i of items)if(i.done&&i.doneAt&&i.doneAt<cut)db.doc('items/'+i.id).delete().catch(()=>{});
    render();
  },()=>{$('sub').textContent='Não foi possível carregar'}));
  setupPush(false);
}

/* ---------- avisos ---------- */
const pushOK='Notification' in window&&'serviceWorker' in navigator&&firebase.messaging.isSupported();
async function setupPush(ask){
  if(!pushOK){$('bell').hidden=true;return}
  if(!ask&&Notification.permission!=='granted'){$('bell').hidden=Notification.permission==='denied';return}
  try{
    if(ask&&(await Notification.requestPermission())!=='granted'){toast('Os avisos estão bloqueados. Ativa-os nas definições do Chrome para este site.');$('bell').hidden=true;return}
    const reg=await navigator.serviceWorker.register('firebase-messaging-sw.js');
    const token=await firebase.messaging().getToken({vapidKey:CFG.vapidKey,serviceWorkerRegistration:reg});
    await db.doc('tokens/'+token).set({uid:auth.currentUser.uid,who:me,updatedAt:Date.now()});
    $('bell').hidden=true;if(ask)toast('Avisos ativados neste telemóvel');
  }catch(e){if(ask)toast('Não foi possível ativar os avisos');console.error(e)}
}
$('bell').onclick=()=>setupPush(true);
if(pushOK)firebase.messaging().onMessage(async m=>{
  const n=m.notification||{};
  try{const reg=await navigator.serviceWorker.getRegistration()||await navigator.serviceWorker.ready;
    await reg.showNotification(n.title||'Casa',{body:n.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'casa-'+(n.title||''),renotify:true});
  }catch(e){toast((n.title?n.title+': ':'')+(n.body||''))}
});

// Rembit · firebase
// Login, criar casa, juntar-se por convite, dados da casa e avisos (Firebase).
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- Firebase ---------- */
const CFG=self.CASA_CONFIG;
firebase.initializeApp(CFG.firebase);
const auth=firebase.auth(),fs=firebase.firestore();
// guarda os dados no telemóvel: a app abre e funciona sem rede (ex.: no supermercado) e sincroniza depois
try{fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
auth.languageCode=LANG;   // emails do Firebase (verificação, nova palavra-passe) no idioma da app
let me='',hid='',unsub=[],onbPending=false,onbRole='';
function gate(which){for(const id of ['gLogin','gHouse','gJoin','gName','gQuick','gInvite','gNotif','gInstall','gWait'])$(id).hidden=id!==which;$('gate').hidden=!which}

/* ---------- convite pendente (link #join-CODIGO) ---------- */
let joinCode='';
{
  const m=location.hash.match(/^#join-([A-Za-z0-9]{20,64})$/);
  if(m){joinCode=m[1];try{sessionStorage.setItem('casa-join',joinCode)}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
  else{try{joinCode=sessionStorage.getItem('casa-join')||''}catch(e){}}
  $('gInv').hidden=!joinCode;
}
addEventListener('hashchange',()=>{if(/^#join-/.test(location.hash))location.reload()});
function clearJoin(){joinCode='';try{sessionStorage.removeItem('casa-join')}catch(e){}$('gInv').hidden=true}

/* ---------- login ---------- */
const ERR={'auth/invalid-credential':'O email ou a palavra-passe não estão certos. Tenta outra vez ou toca em Esqueci-me da palavra-passe.','auth/wrong-password':'O email ou a palavra-passe não estão certos. Tenta outra vez ou toca em Esqueci-me da palavra-passe.','auth/user-not-found':'Ainda não há conta com este email. Toca em "Criar conta".','auth/email-already-in-use':'Já existe conta com este email. Toca em "Entrar".','auth/weak-password':'A palavra-passe precisa de pelo menos 6 caracteres.','auth/invalid-email':'Esse email não parece válido.','auth/network-request-failed':'Parece que estás sem internet. Tenta outra vez quando tiveres ligação.'};
let langSaved=false;
const showErr=e=>{$('gErr').textContent=t(ERR[e.code]||(console.error(e),'Não deu para entrar. Tenta outra vez daqui a pouco.'))};
$('gForm').onsubmit=e=>{e.preventDefault();$('gErr').textContent='';auth.signInWithEmailAndPassword($('gEmail').value.trim(),$('gPass').value).catch(showErr)};
$('gForgot').onclick=async()=>{
  const em=$('gEmail').value.trim();$('gOk').hidden=true;
  if(!em){$('gErr').textContent=t('Escreve o teu email acima e toca outra vez aqui.');$('gEmail').focus();return}
  $('gErr').textContent='';$('gForgot').disabled=true;
  try{await auth.sendPasswordResetEmail(em)}
  catch(e){if(e.code==='auth/invalid-email'||e.code==='auth/network-request-failed'){showErr(e);$('gForgot').disabled=false;return}}
  // a mesma mensagem quer a conta exista ou não, para não revelar que emails têm conta
  $('gOk').textContent=t('Se existir uma conta com este email, enviámos um link para criares uma nova palavra-passe. Vê também o spam.');$('gOk').hidden=false;
  setTimeout(()=>{$('gForgot').disabled=false},30000);
};
$('gNew').onclick=()=>{if(!$('gForm').reportValidity())return;$('gErr').textContent='';auth.createUserWithEmailAndPassword($('gEmail').value.trim(),$('gPass').value).then(c=>c.user.sendEmailVerification().catch(()=>{})).catch(showErr)};

/* ---------- criar casa ---------- */
$('gHouseF').onsubmit=async e=>{
  e.preventDefault();
  const u=auth.currentUser;if(!u)return;
  const name=$('gHName').value.trim(),house=$('gHHouse').value.trim();if(!name)return;
  $('gHouseBtn').disabled=true;
  const ref=fs.collection('households').doc();
  try{await ref.set({name:house,names:{L:name},members:{[u.uid]:'L'},createdAt:Date.now()});await fs.doc('users/'+u.uid).set({household:ref.id,onboarded:false})}
  catch(err){$('gHouseBtn').disabled=false;toast(t('Não deu para criar a casa. Verifica a ligação e tenta outra vez.'));return}
  hid=ref.id;me='L';onbRole='initiator';onbPending=true;start();
};

/* ---------- juntar-se por convite ---------- */
let invite=null;
async function showJoin(){
  gate('gJoin');$('gJoinF').hidden=true;$('gJOut').hidden=true;$('gJT').textContent=t('Um momento');$('gJP').textContent=t('A abrir o convite…');
  let s=null;try{s=await fs.doc('invites/'+joinCode).get()}catch(e){}
  const inv=s&&s.exists?s.data():null;
  const exp=inv&&inv.expiresAt&&inv.expiresAt.toMillis?inv.expiresAt.toMillis():0;
  if(!inv||inv.usedBy||exp<Date.now()){
    $('gJT').textContent=t('Este convite já não funciona');
    $('gJP').textContent=t('Já foi usado ou passou o prazo. Pede um convite novo a quem to enviou.');
    $('gJOut').hidden=false;clearJoin();return;
  }
  invite={code:joinCode,...inv};
  const house=(inv.householdName||'').trim();
  $('gJT').textContent=t('Olá!');
  if(house){$('gJP').textContent=t('{name} convidou-te para partilharem a casa:',{name:inv.fromName});$('gJP').append(document.createElement('br'),Object.assign(document.createElement('strong'),{textContent:house}))}
  else $('gJP').textContent=t('{name} convidou-te para o Rembit.',{name:inv.fromName});
  $('gJoinBtn').textContent=t('Juntar-me à casa');
  $('gJoinF').hidden=false;$('gJName').focus();
}
$('gJoinF').onsubmit=async e=>{
  e.preventDefault();
  const u=auth.currentUser,name=$('gJName').value.trim();if(!u||!invite||!name)return;
  $('gJoinBtn').disabled=true;
  const b=fs.batch(),now=Date.now();
  b.update(fs.doc('households/'+invite.household),{['members.'+u.uid]:invite.slot,['names.'+invite.slot]:name,joinCode:invite.code,joinedAt:now});
  b.update(fs.doc('invites/'+invite.code),{usedBy:u.uid,usedAt:now});
  b.set(fs.doc('users/'+u.uid),{household:invite.household,onboarded:false});
  try{await b.commit()}
  catch(err){$('gJoinBtn').disabled=false;toast(t('Não deu para te juntar à casa. O convite pode ter expirado: pede um novo.'));return}
  hid=invite.household;me=invite.slot;clearJoin();invite=null;onbRole='partner';onbPending=true;start();
};
$('gJOut').onclick=signOutNow;

/* ---------- nome em falta (casas antigas) ---------- */
$('gNameF').onsubmit=async e=>{
  e.preventDefault();const n=$('gNName').value.trim();if(!n)return;
  try{await fs.doc('households/'+hid).update({['names.'+me]:n})}catch(err){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'));return}
  gate('');
};

/* ---------- arranque ---------- */
// Quem já entrou neste telemóvel vê o logótipo até o Firebase confirmar a sessão.
// Alguns telemóveis dizem primeiro "ninguém entrou" e só depois devolvem a sessão:
// nesse caso esperamos até 3 s antes de mostrar o ecrã de entrada.
const signedHere=()=>{try{return localStorage.getItem('rembit-signed')==='1'}catch(e){return false}};
const forgetHere=()=>{try{localStorage.removeItem('rembit-signed')}catch(e){}};
function signOutNow(){forgetHere();auth.signOut()}
let authKnown=false,nullWait=null;
// Rede de segurança: se o Firebase não responder em 10 s, mostra o ecrã de entrada.
setTimeout(()=>{if(!authKnown)gate('gLogin')},10000);
auth.onAuthStateChanged(u=>{
  clearTimeout(nullWait);
  if(!u&&!authKnown&&signedHere()){nullWait=setTimeout(()=>{forgetHere();onAuth(null)},3000);return}
  onAuth(u);
});
async function onAuth(u){
  authKnown=true;
  if(u)try{localStorage.setItem('rembit-signed','1')}catch(e){}
  unsub.forEach(f=>f());unsub=[];
  if(!u){for(const id of ['gHName','gHHouse','gJName','gNName','gPass'])$(id).value='';$('gHouseBtn').disabled=false;$('gJoinBtn').disabled=false;items=[];events=[];shop=[];money=[];settles=[];HOUSE={members:{}};hid='';db=null;gate('gLogin');return}
  gate('gWait');
  hid='';me='';onbPending=false;onbRole='';
  try{
    const p=await fs.doc('users/'+u.uid).get();
    if(p.exists)onbPending=p.data().onboarded===false;
    if(p.exists&&p.data().household){
      const h=await fs.doc('households/'+p.data().household).get();
      const m=h.exists?(h.data().members||{})[u.uid]:'';
      if(m){hid=h.id;me=m}
    }
  }catch(e){}
  if(hid){if(joinCode){clearJoin();toast(t('Já fazes parte de uma casa, por isso não usámos este convite.'))}start();return}
  if(joinCode){showJoin();return}
  gate('gHouse');
}
function start(){
  gate('');
  const base='households/'+hid+'/';
  db={doc:p=>fs.doc(base+p),collection:c=>fs.collection(base+c)};
  unsub.push(fs.doc('households/'+hid).onSnapshot(s=>{
    HOUSE=s.data()||{members:{}};
    const n=HOUSE.names||{};NAMES.L=n.L||'';NAMES.S=n.S||'';
    TQ=Array.isArray(HOUSE.quick)&&HOUSE.quick.length?HOUSE.quick:DEFAULT_TQ.slice();
    EQ=Array.isArray(HOUSE.equick)&&HOUSE.equick.length?HOUSE.equick:DEFAULT_EQ.slice();
    // os avisos saem no idioma desta pessoa: guarda-o na casa (uma vez por sessão)
    if(!langSaved&&me&&(HOUSE.langs||{})[me]!==LANG){langSaved=true;fs.doc('households/'+hid).update({['langs.'+me]:LANG}).catch(()=>{})}
    renderQuick();renderEQuick();drawAdd();render();houseChanged();
    if(onbPending){onbPending=false;startOnboarding()}
    else if(!NAMES[me]&&$('gate').hidden)gate('gName');
  },()=>{}));
  // cada coleção da casa: guarda a lista, limpa o que é antigo e redesenha
  const listen=(col,set,opt={})=>unsub.push(db.collection(col).onSnapshot(s=>{
    const list=s.docs.map(x=>({id:x.id,...x.data()}));set(list);
    if(opt.old){const cut=Date.now()-opt.days*864e5;for(const x of list)if(opt.old(x)&&opt.old(x)<cut)db.doc(col+'/'+x.id).delete().catch(()=>{})}
    render();if(opt.after)opt.after();
  },opt.err||(()=>{})));
  listen('items',v=>{items=v},{old:x=>x.done&&x.doneAt,days:30,err:()=>{$('sub').textContent=t('Não deu para carregar a lista. Fecha a app e abre outra vez.')}});
  listen('events',v=>{events=v});
  listen('shop',v=>{shop=v},{old:x=>x.bought&&x.boughtAt,days:60,after:()=>{if($('cForm').classList.contains('min'))drawShopAdd()}});
  listen('money',v=>{money=v});
  listen('settles',v=>{settles=v});
  setupPush(false);
}

/* ---------- avisos ---------- */
const pushOK='Notification' in window&&'serviceWorker' in navigator&&firebase.messaging.isSupported();
async function setupPush(ask){
  if(!pushOK){$('bell').hidden=true;return false}
  if(!ask&&Notification.permission!=='granted'){$('bell').hidden=Notification.permission==='denied';return false}
  try{
    if(ask&&(await Notification.requestPermission())!=='granted'){toast(t('Os avisos estão bloqueados neste telemóvel. Para os ligar: Chrome › ⋮ › Definições › Definições de sites › Notificações.'));$('bell').hidden=true;return false}
    const reg=await navigator.serviceWorker.register('firebase-messaging-sw.js');
    const token=await firebase.messaging().getToken({vapidKey:CFG.vapidKey,serviceWorkerRegistration:reg});
    await db.doc('tokens/'+token).set({uid:auth.currentUser.uid,who:me,updatedAt:Date.now()});
    $('bell').hidden=true;markNotif();if(ask)toast(t('Avisos ativados neste telemóvel'));return true;
  }catch(e){if(ask)toast(t('Não deu para ativar os avisos. Tenta outra vez.'));console.error(e);return false}
}
$('bell').onclick=()=>setupPush(true);
if(pushOK)firebase.messaging().onMessage(async m=>{
  const n=m.notification||{};
  try{const reg=await navigator.serviceWorker.getRegistration()||await navigator.serviceWorker.ready;
    await reg.showNotification(n.title||'Rembit',{body:n.body||'',icon:'icons/icon-192.png',badge:'icons/badge-96.png',tag:'casa-'+(n.title||''),renotify:true});
  }catch(e){toast((n.title?n.title+': ':'')+(n.body||''))}
});

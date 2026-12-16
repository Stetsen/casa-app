// Rembit · settings
// Definições: nomes, nome da casa, botões rápidos, convidar o par, terminar sessão.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

const INV_DAYS=7;
const houseRef=()=>fs.doc('households/'+hid);

function openSettings(invite){
  fillSettings();$('settings').hidden=false;
  if(invite&&slotsIn().length<2)openInvite();else{$('stMain').hidden=false;$('stInvite').hidden=true}
}
function closeSettings(){$('settings').hidden=true}
$('gear').onclick=()=>openSettings(false);
$('waitBtn').onclick=()=>openSettings(true);
$('stX').onclick=closeSettings;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settings').hidden)closeSettings()});

function fillSettings(){
  $('stMe').value=NAMES[me]||'';$('stHouse').value=HOUSE.name||'';
  renderQEdit();renderPartner();renderRepeat();renderPn();renderLang();
}
// chamado sempre que a casa muda no Firebase
function houseChanged(){
  $('waitBan').hidden=!hid||slotsIn().length>=2;
  if(!$('settings').hidden){renderQEdit();renderPartner();renderRepeat();renderPn()}
}

/* ---------- nomes ---------- */
$('stNames').onsubmit=async e=>{
  e.preventDefault();const n=$('stMe').value.trim(),h=$('stHouse').value.trim();if(!n)return;
  try{await houseRef().update({['names.'+me]:n,name:h});toast(t('Nomes guardados'))}catch(err){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'))}
};

/* ---------- lembrar de novo (só para mim) ---------- */
const REP=[['0',t('Não')],['60','1h'],['90','1h30'],['120','2h']];
function renderRepeat(){$('stRep').innerHTML=seg('rep',REP,String((HOUSE.repeat||{})[me]||0))}
$('stRep').onclick=async e=>{
  const b=e.target.closest('button[data-v]');if(!b||!me)return;
  const v=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  try{await houseRef().update({['repeat.'+me]:v});toast(t(v?'Vamos lembrar-te de novo ao longo do dia':'Só os avisos habituais'))}
  catch(err){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'));renderRepeat()}
};

/* ---------- avisos do par (só para mim; ligado por defeito) ---------- */
const PN=[['1',t('Avisar-me')],['0',t('Não avisar')]];
function renderPn(){$('stPn').innerHTML=seg('pn',PN,(HOUSE.pnotify||{})[me]===false?'0':'1')}
$('stPn').onclick=async e=>{
  const b=e.target.closest('button[data-v]');if(!b||!me)return;
  const v=b.dataset.v==='1';b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  try{await houseRef().update({['pnotify.'+me]:v});toast(t(v?'Vamos avisar-te do que o teu par fizer':'Já não te avisamos do que o teu par fizer'))}
  catch(err){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'));renderPn()}
};

/* ---------- idioma (deste telemóvel; os avisos seguem-no) ---------- */
function renderLang(){$('stLang').innerHTML=seg('lang',LANGS.map(l=>[l,LANG_NAMES[l]]),LANG)}
$('stLang').onclick=async e=>{
  const b=e.target.closest('button[data-v]');if(!b||b.dataset.v===LANG)return;
  setLang(b.dataset.v);
  try{if(me)await houseRef().update({['langs.'+me]:b.dataset.v})}catch(err){}
  location.reload();
};

/* ---------- botões rápidos (tarefas e eventos) ---------- */
function chips(list,kind){return list.map((q,i)=>`<span>${esc(q)}<button type="button" data-k="${kind}" data-i="${i}" aria-label="${t('Remover {q}',{q:esc(q)})}">×</button></span>`).join('')}
function renderQEdit(){$('stQuick').innerHTML=chips(TQ,'quick');$('stEQuick').innerHTML=chips(EQ,'equick')}
async function saveList(field,list){
  try{await houseRef().update({[field]:list})}catch(err){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'))}
}
for(const id of ['stQuick','stEQuick'])$(id).onclick=e=>{
  const b=e.target.closest('[data-i]');if(!b)return;
  const field=b.dataset.k,list=(field==='quick'?TQ:EQ).slice();
  if(list.length<=1){toast(t('Tens de ficar com pelo menos uma'));return}
  list.splice(+b.dataset.i,1);saveList(field,list);
};
function addQuick(field,input){
  const v=$(input).value.trim();if(!v)return;
  const list=(field==='quick'?TQ:EQ).slice();
  if(list.some(x=>x.toLowerCase()===v.toLowerCase())){toast(t('Essa já existe'));return}
  if(list.length>=20){toast(t('Já tens 20, o máximo'));return}
  list.push(v);$(input).value='';saveList(field,list);
}
$('stQF').onsubmit=e=>{e.preventDefault();addQuick('quick','stQIn')};
$('stEQF').onsubmit=e=>{e.preventDefault();addQuick('equick','stEQIn')};

/* ---------- o teu par ---------- */
function renderPartner(){
  const other=slotsIn().find(x=>x!==me);
  $('stPartner').innerHTML=other
    ?`<h3>${t('O teu par')}</h3><p class="hint">${t('{name} está na casa contigo.',{name:esc(NAMES[other]||t('O teu par'))})}</p>`
    :`<h3>${t('O teu par')}</h3><p class="hint">${t('Ainda não há mais ninguém na casa.')}</p><button type="button" class="b1" id="stInvBtn">${t('Convidar o teu par')}</button>`;
  const b=$('stInvBtn');if(b)b.onclick=openInvite;
}

/* ---------- convite ---------- */
function newCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(24));return [...r].map(x=>a[x%a.length]).join('')}
async function getInvite(){
  const key='casa-inv-'+hid;
  try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&c.exp-Date.now()>864e5)return c}catch(e){}
  const slot=me==='L'?'S':'L',code=newCode(),exp=Date.now()+INV_DAYS*864e5;
  await fs.doc('invites/'+code).set({household:hid,slot,fromName:NAMES[me]||'',householdName:HOUSE.name||'',createdAt:Date.now(),
    expiresAt:firebase.firestore.Timestamp.fromMillis(exp),usedBy:null,usedAt:null});
  const c={code,exp};try{localStorage.setItem(key,JSON.stringify(c))}catch(e){}
  return c;
}
async function openInvite(){
  $('stMain').hidden=true;$('stInvite').hidden=false;
  $('stInvH').textContent=t('A preparar o convite…');$('stMsg').value='';$('stShare').disabled=true;$('stCopy').disabled=true;
  let c;try{c=await getInvite()}catch(e){$('stInvH').textContent=t('Não deu para criar o convite. Tenta outra vez daqui a pouco.');return}
  const link=location.origin+location.pathname+'#join-'+c.code,d=new Date(c.exp);
  $('stMsg').value=t('Criei o nosso Rembit. Assim nenhum de nós tem de lembrar o outro da roupa, do lixo e afins. Entra aqui: {link}',{link});
  $('stInvH').textContent=t('O link funciona até {d} e só uma vez. Podes mudar a mensagem antes de enviar.',{d:d.getDate()+' '+MES[d.getMonth()]});
  $('stShare').disabled=false;$('stCopy').disabled=false;
}
async function copyMsg(){try{await navigator.clipboard.writeText($('stMsg').value);markInviteShared();toast(t('Mensagem copiada'))}catch(e){$('stMsg').select();toast(t('Seleciona e copia a mensagem'))}}
$('stShare').onclick=async()=>{
  const text=$('stMsg').value;
  if(navigator.share){try{await navigator.share({text});markInviteShared();return}catch(e){if(e&&e.name==='AbortError')return}}
  copyMsg();
};
$('stCopy').onclick=copyMsg;
$('stBack').onclick=()=>{$('stInvite').hidden=true;$('stMain').hidden=false;renderPartner()};

/* ---------- terminar sessão ---------- */
$('stOut').onclick=()=>{closeSettings();auth.signOut()};

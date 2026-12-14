// Casa · settings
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
  renderQEdit();renderPartner();
}
// chamado sempre que a casa muda no Firebase
function houseChanged(){
  $('waitBan').hidden=!hid||slotsIn().length>=2;
  if(!$('settings').hidden){renderQEdit();renderPartner()}
}

/* ---------- nomes ---------- */
$('stNames').onsubmit=async e=>{
  e.preventDefault();const n=$('stMe').value.trim(),h=$('stHouse').value.trim();if(!n)return;
  try{await houseRef().update({['names.'+me]:n,name:h});toast('Guardado')}catch(err){toast('Não foi possível guardar')}
};

/* ---------- botões rápidos (tarefas e eventos) ---------- */
function chips(list,kind){return list.map((q,i)=>`<span>${esc(q)}<button type="button" data-k="${kind}" data-i="${i}" aria-label="Remover ${esc(q)}">×</button></span>`).join('')}
function renderQEdit(){$('stQuick').innerHTML=chips(TQ,'quick');$('stEQuick').innerHTML=chips(EQ,'equick')}
async function saveList(field,list){
  try{await houseRef().update({[field]:list})}catch(err){toast('Não foi possível guardar')}
}
for(const id of ['stQuick','stEQuick'])$(id).onclick=e=>{
  const b=e.target.closest('[data-i]');if(!b)return;
  const field=b.dataset.k,list=(field==='quick'?TQ:EQ).slice();
  if(list.length<=1){toast('Deixa pelo menos um botão');return}
  list.splice(+b.dataset.i,1);saveList(field,list);
};
function addQuick(field,input){
  const v=$(input).value.trim();if(!v)return;
  const list=(field==='quick'?TQ:EQ).slice();
  if(list.some(x=>x.toLowerCase()===v.toLowerCase())){toast('Já existe');return}
  if(list.length>=20){toast('Máximo de 20 botões');return}
  list.push(v);$(input).value='';saveList(field,list);
}
$('stQF').onsubmit=e=>{e.preventDefault();addQuick('quick','stQIn')};
$('stEQF').onsubmit=e=>{e.preventDefault();addQuick('equick','stEQIn')};

/* ---------- o teu par ---------- */
function renderPartner(){
  const other=slotsIn().find(x=>x!==me);
  $('stPartner').innerHTML=other
    ?`<h3>O teu par</h3><p class="hint">${esc(NAMES[other]||'O teu par')} está na casa contigo.</p>`
    :`<h3>O teu par</h3><p class="hint">Ainda estás sozinho na casa.</p><button type="button" class="b1" id="stInvBtn">Convidar o teu par</button>`;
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
  $('stInvH').textContent='A preparar o convite…';$('stMsg').value='';$('stShare').disabled=true;$('stCopy').disabled=true;
  let c;try{c=await getInvite()}catch(e){$('stInvH').textContent='Não foi possível criar o convite. Tenta outra vez.';return}
  const link=location.origin+location.pathname+'#join-'+c.code,d=new Date(c.exp);
  $('stMsg').value=`Criei a nossa Casa 🏠 Assim nenhum de nós tem de andar a lembrar o outro da roupa, do lixo e afins. Juntas-te? ${link}`;
  $('stInvH').textContent=`O link é válido até ${d.getDate()} ${MES[d.getMonth()]} e só pode ser usado uma vez. Podes mudar a mensagem antes de enviar.`;
  $('stShare').disabled=false;$('stCopy').disabled=false;
}
async function copyMsg(){try{await navigator.clipboard.writeText($('stMsg').value);markInviteShared();toast('Mensagem copiada')}catch(e){$('stMsg').select();toast('Seleciona e copia a mensagem')}}
$('stShare').onclick=async()=>{
  const text=$('stMsg').value;
  if(navigator.share){try{await navigator.share({text});markInviteShared();return}catch(e){if(e&&e.name==='AbortError')return}}
  copyMsg();
};
$('stCopy').onclick=copyMsg;
$('stBack').onclick=()=>{$('stInvite').hidden=true;$('stMain').hidden=false;renderPartner()};

/* ---------- terminar sessão ---------- */
$('stOut').onclick=()=>{closeSettings();auth.signOut()};

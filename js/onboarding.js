// Rembit · onboarding
// Primeiros passos depois de criar ou entrar numa casa, dicas do primeiro uso e datas para medir o teste.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

const STEPS={initiator:['quick','invite','notif','install'],partner:['notif','install']};
const GROUPS=[
  ['Roupa',['Pôr a roupa a lavar','Estender a roupa','Apanhar a roupa','Lavar os lençóis','Lavar as toalhas']],
  ['Cozinha',['Pôr a loiça a lavar','Arrumar a loiça','Limpar a cozinha']],
  ['Lixo',['Levar o lixo','Levar a reciclagem']],
  ['Animais',['Dar comida aos animais','Passear o cão','Comprar comida para os animais']],
  ['Compras',['Fazer compras','Encher o frigorífico']],
  ['Casa',['Regar as plantas','Aspirar']],
];
let onbSteps=[],onbI=0,onbQuick=[];
const onbKey=()=>'casa-onb-'+(auth.currentUser?auth.currentUser.uid:'');
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
// o service worker ajuda o Chrome a oferecer "Instalar"
if('serviceWorker' in navigator)navigator.serviceWorker.register('firebase-messaging-sw.js').catch(()=>{});

/* ---------- datas para medir o teste (só uma vez cada) ---------- */
function houseSet(field){if(!hid||!auth.currentUser||!(HOUSE.members||{})[auth.currentUser.uid])return;houseRef().update({[field]:Date.now()}).catch(()=>{})}
function markFirst(){if(me&&!(HOUSE.firstAction||{})[me])houseSet('firstAction.'+me)}
function markNotif(){if(me&&!(HOUSE.notifOn||{})[me])houseSet('notifOn.'+me)}
function markInviteShared(){if(!HOUSE.inviteSharedAt)houseSet('inviteSharedAt')}

/* ---------- passos ---------- */
function startOnboarding(){
  const role=onbRole||(me==='L'?'initiator':'partner');
  onbSteps=STEPS[role].filter(s=>!(s==='install'&&standalone()));
  // no iPhone os avisos só existem depois de pôr o Rembit no ecrã inicial
  if(isIOS){const a=onbSteps.indexOf('notif'),b=onbSteps.indexOf('install');if(a>-1&&b>-1){onbSteps[a]='install';onbSteps[b]='notif'}}
  let saved=0;try{saved=+(localStorage.getItem(onbKey())||0)}catch(e){}
  onbI=Math.min(saved,onbSteps.length);
  showStep();
}
function showStep(){
  try{localStorage.setItem(onbKey(),String(onbI))}catch(e){}
  if(onbI>=onbSteps.length){finishOnboarding();return}
  const s=onbSteps[onbI],n=`Passo ${onbI+1} de ${onbSteps.length}`;
  for(const id of ['gQuick','gInvite','gNotif','gInstall']){const st=$(id).querySelector('.step');if(st)st.textContent=n}
  if(s==='quick'){onbQuick=TQ.slice();drawQuickPick();gate('gQuick')}
  if(s==='invite'){gate('gInvite');prepInvite()}
  if(s==='notif'){if(!pushOK||Notification.permission==='granted'){next();return}gate('gNotif')}
  if(s==='install'){drawInstall();gate('gInstall')}
}
const next=()=>{onbI++;showStep()};

// 1. botões rápidos
function drawQuickPick(){
  const all=new Set(GROUPS.flatMap(g=>g[1]));
  const own=onbQuick.filter(q=>!all.has(q));
  const groups=own.length?[...GROUPS,['As tuas',own]]:GROUPS;
  $('oqGroups').innerHTML=groups.map(([g,list])=>`<div class="og"><h3>${esc(g)}</h3><div>${list.map(q=>`<button type="button" data-q="${esc(q)}" aria-pressed="${onbQuick.includes(q)}">${esc(q)}</button>`).join('')}</div></div>`).join('');
}
$('oqGroups').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=b.dataset.q;onbQuick=onbQuick.includes(q)?onbQuick.filter(x=>x!==q):[...onbQuick,q];drawQuickPick()};
$('oqF').onsubmit=e=>{e.preventDefault();const v=$('oqIn').value.trim();if(!v)return;if(!onbQuick.some(x=>x.toLowerCase()===v.toLowerCase())&&onbQuick.length<20)onbQuick.push(v);$('oqIn').value='';drawQuickPick()};
$('oqNext').onclick=async()=>{
  if(!onbQuick.length){toast('Escolhe pelo menos uma tarefa');return}
  try{await houseRef().update({quick:onbQuick.slice(0,20)})}catch(e){toast('Não deu para guardar. Verifica a ligação e tenta outra vez.');return}
  next();
};

// 2. convite
async function prepInvite(){
  $('oiMsg').value='';$('oiH').textContent='A preparar o convite…';$('oiShare').disabled=true;
  let c;try{c=await getInvite()}catch(e){$('oiH').textContent='Não deu para criar o convite. Podes fazê-lo mais tarde nas definições.';return}
  const link=location.origin+location.pathname+'#join-'+c.code,d=new Date(c.exp);
  $('oiMsg').value=`Criei o nosso Rembit. Assim nenhum de nós tem de lembrar o outro da roupa, do lixo e afins. Entra aqui: ${link}`;
  $('oiH').textContent=`O link funciona até ${d.getDate()} ${MES[d.getMonth()]} e só uma vez. Podes mudar a mensagem antes de enviar.`;
  $('oiShare').disabled=false;
}
$('oiShare').onclick=async()=>{
  const text=$('oiMsg').value;
  if(navigator.share){try{await navigator.share({text});markInviteShared();next();return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(text);markInviteShared();toast('Mensagem copiada. Cola-a no WhatsApp.');next()}catch(e){$('oiMsg').select();toast('Seleciona e copia a mensagem')}
};
$('oiLater').onclick=next;

// 3. avisos
$('onYes').onclick=async()=>{$('onYes').disabled=true;await setupPush(true);$('onYes').disabled=false;next()};
$('onNo').onclick=next;

// 4. ecrã inicial
function drawInstall(){
  $('oaInstall').hidden=!installEvt;
  $('oaHow').innerHTML=isIOS
    ?'<li>No Safari, toca em <b>Partilhar</b> (o quadrado com uma seta para cima).</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Toca em <b>Adicionar</b>.</li>'
    :installEvt?'':'<li>No Chrome, toca em <b>⋮</b> no canto superior direito.</li><li>Escolhe <b>Instalar app</b> ou <b>Adicionar ao ecrã principal</b>.</li>';
}
$('oaInstall').onclick=async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;next()};
$('oaNext').onclick=next;

/* ---------- fim e primeiro uso ---------- */
let tipStage='';
function finishOnboarding(){
  try{localStorage.removeItem(onbKey())}catch(e){}
  if(auth.currentUser)fs.doc('users/'+auth.currentUser.uid).update({onboarded:true}).catch(()=>{});
  gate('');setView('tasks');
  if(!NAMES[me]){gate('gName');return}
  if(me==='L'&&!items.length){
    $('tForm').classList.remove('min');tipStage='add';
    showTip('Adiciona a primeira tarefa: escreve-a ou toca numa tarefa rápida.');
  }else{
    tipStage='done';
    showTip('Isto é o que há para fazer cá em casa. Quando fizeres alguma coisa, toca no círculo.');
  }
}
function tipAfterAdd(){if(tipStage==='add'){tipStage='done';setTimeout(()=>showTip('Quando a fizeres, toca no círculo. O teu par vê logo.'),400)}}
function showTip(t){$('tipT').textContent=t;$('tip').hidden=false}
$('tipX').onclick=()=>{$('tip').hidden=true;if(tipStage==='done')tipStage=''};

// dica da Semana, uma vez por telemóvel
$('tbW').addEventListener('click',()=>{
  let seen=true;try{seen=!!localStorage.getItem('casa-tip-week');localStorage.setItem('casa-tip-week','1')}catch(e){}
  if(!seen)showTip('Aqui ficam as coisas com dia certo: ginásio, escritório, jantares. Toca no + para adicionar.');
});

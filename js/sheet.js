// Rembit · sheet
// Painel para editar tarefas e eventos.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- folha ---------- */
function seg(name,opts,val,multi){
  return `<div class="seg${name==='days'?' days':''}${name==='tp'||name==='part'||name==='ep'?' sub':''}" data-n="${name}" role="group">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${multi?val.includes(v):val===v}">${l}</button>`).join('')}</div>`;
}
function drawSheet(){
  const s=sh,isT=s.kind==='task';let c='';
  if(s.kind==='money'){c=moneySheet(s)}
  else if(s.kind==='shop'){c=`<div class="f"><span class="lb">${t('Para quando')}</span>${seg('cw',SHOP_WHEN,s.when)}</div>`}
  else if(isT){
    c+=`<div class="f"><span class="lb">${t('Quando')}</span>${seg('when',WHEN,s.when)}${s.when==='date'?wdSeg('wd',s.date)+(s.date&&s.date>ds(addDays(new Date(),7))?`<p class="hint">${t('Agora: {d}',{d:fmtD(s.date)})}</p>`:''):''}${s.when===''?(()=>{const o=items.find(x=>x.id===s.id);return o&&o.due?'<p class="hint">'+t('Está marcada para {d}. Escolhe outra opção para mudar.',{d:fmtD(o.due)})+'</p>':''})():''}</div>`;
    c+=`<div class="f"><span class="lb">${t('A que altura')} <span class="opt">${t('(opcional)')}</span></span>${seg('part',PARTS_OPT,s.part)}</div>`;
    c+=`<div class="f"><span class="lb">${t('Quem faz')} <span class="opt">${t('(opcional)')}</span></span>${seg('who',whoDots(),s.who)}</div>`;
  }else{
    c+=`<div class="f evf">${evFields(s)}</div>`;
  }
  $('shC').innerHTML=c;
}
function openSheet(s){
  sh=s;const isT=s.kind==='task',isNew=!s.id,isM=s.kind==='money',isS=s.kind==='shop'||isM;
  $('shB').textContent=isM?t('Contas'):isS?t('Compras'):isT?t('Tarefa'):t('Evento');
  $('shT').textContent=isS?t('Editar'):t(isNew?(isT?'Nova tarefa':'Novo evento'):(isT?'Editar tarefa':'Editar evento'));
  $('shL').textContent=t(isT?'O que é preciso fazer?':s.kind==='shop'?'O que falta?':'O quê?');
  $('shI').placeholder=isS?'':t(isT?'Ex.: pôr roupa a lavar':'Ex.: ginásio, escritório');
  $('shI').value=s.title||'';
  $('shS').innerHTML=isNew?(isT?TQ:EQ).map(q=>`<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join(''):'';
  $('shOk').textContent=t(isNew?(isT?'Adicionar tarefa':'Adicionar evento'):'Guardar');
  let sec='';
  if(!isNew&&isT)sec+=`<button type="button" class="del" data-act="del">${t('Apagar tarefa')}</button>`;
  if(isS)sec+=`<button type="button" class="del" data-act="del">${t('Apagar')}</button>`;
  if(!isNew&&!isT&&!isS){
    if(s.rep&&s.dayK){const d=parse(s.dayK);sec+=`<button type="button" data-act="skip">${t('Saltar só {d}',{d:DNL[dow(d)]+' '+d.getDate()})}</button>`}
    if(!s.rep&&s.dayK&&(s.dates||[]).length>1){const d=parse(s.dayK);sec+=`<button type="button" data-act="drop">${t('Apagar só {d}',{d:DNL[dow(d)]+' '+d.getDate()})}</button>`}
    sec+=`<button type="button" class="del" data-act="del">${t(s.rep?'Apagar de todas as semanas':'Apagar evento')}</button>`;
  }
  $('shSec').innerHTML=sec;
  drawSheet();$('scrim').hidden=false;$('sheet').hidden=false;
  if(isNew)setTimeout(()=>$('shI').focus(),50);
}
function closeSheet(){sh=null;$('scrim').hidden=true;$('sheet').hidden=true}
$('scrim').onclick=closeSheet;$('shX').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sh)closeSheet()});
function openTask(id){
  if(!id)return openSheet({kind:'task',title:'',when:'today',part:'',who:''});
  const it=items.find(i=>i.id===id);if(!it)return;
  if(it.auto==='shop'&&!it.done){setView('shop');return}   // a tarefa automática leva às Compras
  openSheet({kind:'task',id,title:it.title,when:whenOf(it),date:it.due&&it.due>ds(addDays(new Date(),1))?it.due:'',part:it.part||'',who:it.owner||''});
}
function openEvent(id,k){
  const x=events.find(v=>v.id===id);if(!x)return;
  openSheet({kind:'event',id,title:x.title,who:x.who||'A',rep:!!x.rep,days:[...(x.days||[])],dates:[...(x.dates||[])],timeOn:!!x.time,time:x.time||'',prev:null,dayK:k});
}
$('shS').onclick=e=>{const b=e.target.closest('[data-q]');if(b){$('shI').value=b.dataset.q;$('shI').focus()}};
$('shC').onclick=e=>{
  if(sh&&sh.kind==='event'){if(evFieldsClick(sh,e))drawSheet();return}
  const b=e.target.closest('[data-v]');if(!b)return;const n=b.closest('[data-n]').dataset.n,v=b.dataset.v;
  if(n==='cw'){sh.when=v}
  else if(n==='wd'){sh.date=nextDow(+v)}
  else if(n==='days'){const i=+v;sh.days=sh.days.includes(i)?sh.days.filter(x=>x!==i):[...sh.days,i];if(!sh.rep&&sh.days.length>1)sh.days=[i]}
  else if(n==='rep'){sh.rep=v==='1';if(!sh.rep&&sh.days.length>1)sh.days=sh.days.slice(-1)}
  else if(sh.kind==='task'&&(n==='part'||n==='who'))sh[n]=sh[n]===v?'':v;   // opcionais: tocar outra vez limpa
  else sh[n]=v;
  drawSheet();
};
$('shC').addEventListener('input',e=>{if(sh&&sh.kind==='money'&&e.target.id==='shAmt')sh.amount=e.target.value});
$('shC').addEventListener('change',e=>{if(sh&&sh.kind==='event'&&evFieldsChange(sh,e))drawSheet()});
$('shSec').onclick=e=>{
  const b=e.target.closest('[data-act]');if(!b||!sh)return;const s=sh,col={task:'items',event:'events',shop:'shop',money:'money'}[s.kind];
  if(b.dataset.act==='del'){
    const get=()=>s.kind==='task'?items:s.kind==='shop'?shop:s.kind==='money'?money:events,old=get().find(x=>x.id===s.id);if(!old)return;
    const{id,...data}=old;
    if(s.kind==='task')items=items.filter(x=>x.id!==s.id);else if(s.kind==='money')money=money.filter(x=>x.id!==s.id);else if(s.kind==='shop'){shop=shop.filter(x=>x.id!==s.id);closeShopTask(false)}else events=events.filter(x=>x.id!==s.id);
    closeSheet();render();db.doc(col+'/'+id).delete().catch(()=>toast(t('Não deu para apagar. Verifica a ligação e tenta outra vez.')));
    toast(t(s.kind==='task'?'Apagada: {t}':'Apagado: {t}',{t:old.title}),()=>{get().push(old);render();db.doc(col+'/'+id).set(data)});
  }else if(b.dataset.act==='drop'){
    const x=events.find(v=>v.id===s.id);if(!x)return;const k=s.dayK,before=[...(x.dates||[])];
    closeSheet();patch('events',x.id,{dates:before.filter(d=>d!==k)});
    toast(t('Não acontece neste dia'),()=>patch('events',x.id,{dates:before}));
  }else if(b.dataset.act==='skip'){
    const x=events.find(v=>v.id===s.id);if(!x)return;const k=s.dayK;
    closeSheet();patch('events',x.id,{skip:[...(x.skip||[]),k]});
    toast(t('Não acontece neste dia'),()=>patch('events',x.id,{skip:(x.skip||[]).filter(d=>d!==k)}));
  }
};
$('shF').onsubmit=e=>{
  e.preventDefault();if(!sh)return;
  const title=$('shI').value.trim();if(!title){$('shI').focus();toast(t('Escreve o que é'));return}
  if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  const s=sh;
  if(s.kind==='money'){const amount=parseEur(s.amount);if(amount<1||amount>1e7){toast(t('Escreve quanto custou'));return}patch('money',s.id,{title,amount,paidBy:s.paidBy,split:s.split})}
  else if(s.kind==='shop'){const was=urgentEmpty();patch('shop',s.id,{title,when:s.when});ensureShopTask(was);closeShopTask(false)}
  else if(s.kind==='task'){
    const ch={title,part:s.part,owner:s.who};
    if(s.when==='date'&&!s.date){toast(t('Escolhe o dia'));return}
    if(s.when){ch.due=s.when==='date'?s.date:dueFor(s.when);ch.w=s.when}
    if(s.id)patch('items',s.id,ch);
    else{const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const doc={title,due:ch.due??null,w:s.when,part:s.part,owner:s.who,done:false,doneAt:0,createdAt:Date.now(),createdBy:me};items.push({id,...doc});markFirst();db.doc('items/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')))}
  }else{
    if(!(s.rep?s.days:s.dates).length){toast(t('Escolhe pelo menos um dia'));return}
    const ch={title,...evDoc(s)};
    if(s.id)patch('events',s.id,ch);
    else{const id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const doc={...ch,skip:[],createdAt:Date.now()};events.push({id,...doc});markFirst();db.doc('events/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')))}
  }
  closeSheet();render();
};

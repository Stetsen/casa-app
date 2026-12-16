// Rembit · tasks
// Separador Tarefas: lista e formulário de adicionar.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- lista ---------- */
function taskMeta(it,t){
  const m=[];
  if(it.done){const a=esc(ago(it.doneAt));m.push(it.doneBy===me?tr('Feita por ti {ago}',{ago:a}):it.doneBy&&NAMES[it.doneBy]?tr('Feita por {name} {ago}',{name:esc(NAMES[it.doneBy]),ago:a}):tr('Feita {ago}',{ago:a}))}
  else{
    if(it.due&&it.due<t){const d=Math.round((parse(t)-parse(it.due))/864e5);m.push(`<span class="late">${d===1?tr('Atrasada desde ontem'):tr('Atrasada há {n} dias',{n:d})}</span>`)}
    if(it.due&&it.due>ds(addDays(new Date(),1)))m.push(it.w==='week'?tr('Até {d}',{d:fmtD(it.due)}):fmtD(it.due));
    if(PL[it.part])m.push(PL[it.part]);
  }
  if(it.owner)m.push(`<span class="tag"><i class="dot ${esc(it.owner)}"></i>${esc(NAMES[it.owner]||tr('Sem nome'))}</span>`);
  return m.join(' · ');
}
function row(it,t){
  return `<li class="it${it.done?' done':''}${!it.done&&it.due&&it.due<t?' overdue':''}"><button class="tick" data-tick="${esc(it.id)}" aria-label="${it.done?tr('Desmarcar'):tr('Marcar como feita')}: ${esc(it.title)}"><span></span></button>
  <button class="open" data-task="${esc(it.id)}"><span class="t">${esc(it.title)}</span>${(()=>{const m=taskMeta(it,t);return m?`<span class="meta">${m}</span>`:''})()}</button></li>`;
}
// tarefas de um grupo separadas por pessoa: tu, o teu par, qualquer um (como no Hoje)
function byPerson(list,t){
  const other=who2().map(o=>o[0]).find(k=>k!==me);
  const groups=[[me,tr('Para ti')]];
  if(other)groups.push([other,tr('Para {name}',{name:NAMES[other]||tr('O teu par')})]);
  groups.push(['',tr('Qualquer um')]);
  const own=k=>i=>(i.owner||'')===k||(k===''&&i.owner&&!groups.some(g=>g[0]===i.owner));
  let h='';
  for(const[k,label]of groups){
    const g=list.filter(own(k));if(!g.length)continue;
    h+=`<p class="hglb pg"><span class="dot ${k||'none'}"></span>${esc(label)}</p><ul class="list">${g.map(i=>row({...i,owner:''},t)).join('')}</ul>`;
  }
  return h;
}
function renderTasks(){
  const t=todayK(),tom=ds(addDays(new Date(),1));
  const open=items.filter(i=>!i.done&&showP(i.owner));
  const sortF=(a,b)=>(a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:(PO[a.part||'']-PO[b.part||''])||a.createdAt-b.createdAt;
  const groups=[[tr('Hoje'),i=>i.due&&i.due<=t,true],[tr('Amanhã'),i=>i.due===tom],[tr('Mais à frente'),i=>i.due&&i.due>tom],[tr('Quando der'),i=>!i.due]];
  const sod=new Date().setHours(0,0,0,0);
  const doneToday=items.filter(i=>i.done&&i.doneAt>=sod&&showP(i.owner)).sort((a,b)=>a.doneAt-b.doneAt);
  let h='',used=new Set();
  let later=0,laterH='';
  for(const[n,f,always]of groups){
    const g=open.filter(i=>!used.has(i.id)&&f(i)).sort(sortF);g.forEach(i=>used.add(i.id));
    if(!always){if(g.length){later+=g.length;laterH+=`<h2>${n}<span>${g.length}</span></h2>${byPerson(g,t)}`}continue}
    const dt=always?doneToday:[];
    if(!g.length&&!dt.length&&!always)continue;
    h+=`<h2>${n}<span>${dt.length?tr('{a} de {b} feitas',{a:dt.length,b:g.length+dt.length}):g.length||''}</span></h2>`;
    h+=g.length||dt.length?byPerson([...g,...dt],t):`<div class="empty">${tr('Tudo em dia. Nada para lembrar.')}</div>`;
  }
  if(later){h+=`<button class="more" id="tgNext" aria-expanded="${showNext}">${showNext?tr('Esconder próximos dias'):tr('Ver próximos dias ({n})',{n:later})}</button>`;if(showNext)h+=laterH}
  const done=items.filter(i=>i.done&&i.doneAt<sod&&i.doneAt>Date.now()-7*864e5&&showP(i.owner)).sort((a,b)=>b.doneAt-a.doneAt);
  if(done.length){
    h+=`<button class="more" id="tgDone" aria-expanded="${showDone}">${tr(showDone?'Esconder feitas nos últimos 7 dias ({n})':'Ver feitas nos últimos 7 dias ({n})',{n:done.length})}</button>`;
    if(showDone)h+=`<ul class="list" style="margin-top:8px">${done.map(i=>row(i,t)).join('')}</ul>`;
  }
  $('list').innerHTML=h;
  const n=items.filter(i=>!i.done&&i.due&&i.due<=t).length,late=items.filter(i=>!i.done&&i.due&&i.due<t&&showP(i.owner)).length;
  $('sub').textContent=n?tr('{n} para hoje',{n})+(late?tr(late>1?' · {n} atrasadas':' · {n} atrasada',{n:late}):''):tr('Tudo em dia');
}
$('list').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='tgDone'){showDone=!showDone;render()}
  else if(b.id==='tgNext'){showNext=!showNext;render()}
  else if(b.dataset.tick)toggleDone(b.dataset.tick);
  else if(b.dataset.task)openTask(b.dataset.task);
};
function toggleDone(id){
  const it=items.find(i=>i.id===id);if(!it)return;
  if(it.done)patch('items',id,{done:false,doneAt:0,doneBy:null});
  else{patch('items',id,{done:true,doneAt:Date.now(),doneBy:me});markFirst();toast(t('Menos uma: {t}',{t:it.title}),()=>patch('items',id,{done:false,doneAt:0,doneBy:null}))}
}


/* ---------- adicionar tarefa ---------- */
let tDay='today',tDate='',tPart='',tWho='';
$('tDay').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.closest('[data-n]').dataset.n==='wd')tDate=nextDow(+b.dataset.v);else{tDay=b.dataset.v;tDate=''}drawAdd()};
$('tPart').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;tPart=tPart===b.dataset.v?'':b.dataset.v;drawAdd()};
$('tWho').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;tWho=tWho===b.dataset.v?'':b.dataset.v;drawAdd()};
function renderQuick(){$('tQuick').innerHTML=TQ.map(q=>`<button type="button" data-q="${esc(q)}" aria-pressed="false">${esc(q)}</button>`).join('');syncQuick()}
function syncQuick(){const v=$('tIn').value.trim();for(const b of $('tQuick').children)b.setAttribute('aria-pressed',b.dataset.q===v)}
$('tQuick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;$('tIn').value=$('tIn').value.trim()===b.dataset.q?'':b.dataset.q;syncQuick()};
$('tIn').oninput=syncQuick;
$('tForm').onsubmit=e=>{e.preventDefault();const title=$('tIn').value.trim();if(!title){toast(t('Escreve ou escolhe o que é preciso fazer'));$('tIn').focus();return}if(addTask(title)){$('tIn').value='';syncQuick();$('tForm').classList.add('min');document.activeElement.blur()}};
function addTask(title){if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  if(tDay==='date'&&!tDate){toast(t('Escolhe o dia'));return}
  const due=tDay==='date'?tDate:dueFor(tDay),w=tDay;
  const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const doc={title,due,w,part:tPart,owner:tWho,done:false,doneAt:0,createdAt:Date.now(),createdBy:me};
  items.push({id,...doc});markFirst();tipAfterAdd();db.doc('items/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));tPart='';tWho='';tDay='today';tDate='';drawAdd();render();toast(due===todayK()?t('Adicionada: {t}',{t:title}):w==='tomorrow'?t('Adicionada para amanhã: {t}',{t:title}):t('Adicionada para {d}: {t}',{d:fmtD(due),t:title}),()=>{items=items.filter(x=>x.id!==id);render();db.doc('items/'+id).delete()});return true}

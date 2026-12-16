// Rembit · week
// Separador Semana: calendário e formulário de adicionar evento.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- semana ---------- */
function evOn(x,i,k){return x.rep?(x.days||[]).includes(i)&&!(x.skip||[]).includes(k):(x.dates||[]).includes(k)}
function renderWeek(){
  const m=monday(weekOff),e=addDays(m,6),t=todayK();
  $('sub').textContent=tr('{a} a {b}',{a:m.getDate()+' '+MES[m.getMonth()],b:e.getDate()+' '+MES[e.getMonth()]});
  $('kick').textContent=weekOff===0?tr('Esta semana'):weekOff===1?tr('Próxima semana'):weekOff===-1?tr('Semana passada'):'Rembit';
  $('wNow').hidden=weekOff===0;
  let h='';
  for(let i=0;i<7;i++){
    const d=addDays(m,i),k=ds(d);
    const evs=events.filter(x=>evOn(x,i,k)&&showP(x.who)).sort((a,b)=>((EPO[a.part]??PO[a.part||''])-(EPO[b.part]??PO[b.part||'']))||a.createdAt-b.createdAt);
    const ts=items.filter(x=>!x.done&&x.due===k&&x.w!=='week'&&showP(x.owner));
    let c=evs.map(x=>`<button class="ev ${esc(x.who)}" data-ev="${esc(x.id)}" data-k="${k}"><b>${esc(x.title)}</b><small>${[x.who!=='A'?esc(NAMES[x.who]||''):'',epl(x.part)].filter(Boolean).join(' · ')}</small></button>`).join('');
    c+=ts.map(x=>`<div class="tk"><button class="tick" data-tick="${esc(x.id)}" aria-label="${tr('Marcar como feita')}: ${esc(x.title)}"><span></span></button><button class="open" data-task="${esc(x.id)}"><b>${esc(x.title)}</b>${PL[x.part]?' · '+PL[x.part]:''}</button></div>`).join('');
    h+=`<div class="day${k===t?' today':''}${k<t?' past':''}"><div class="dn"><small>${DN[i]}</small><b>${d.getDate()}</b></div><div class="dc">${c||'<span class="free">'+tr('Nada marcado')+'</span>'}</div></div>`;
  }
  $('week').innerHTML=h;
}
$('week').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ev)openEvent(b.dataset.ev,b.dataset.k);
  else if(b.dataset.tick)toggleDone(b.dataset.tick);
  else if(b.dataset.task)openTask(b.dataset.task);
};

function render(){
  if(!db)return;
  if(view==='tasks'){$('kick').textContent=(HOUSE.name||'').trim()||'Rembit';renderTasks()}else renderWeek();
}


/* ---------- adicionar evento ---------- */
let eWho='A',eDays=[],eRep=true,ePart='dia';
$('eForm').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const n=b.closest('[data-n]').dataset.n,v=b.dataset.v;
  if(n==='ew')eWho=v;else if(n==='ep')ePart=v;else if(n==='days'){const i=+v;eDays=eDays.includes(i)?eDays.filter(x=>x!==i):[...eDays,i]}drawAdd()};
$('eDaysC').onchange=e=>{if(e.target.id==='eRep'){eRep=e.target.checked;drawAdd()}};
function renderEQuick(){$('eQuick').innerHTML=EQ.map(q=>`<button type="button" data-q="${esc(q)}" aria-pressed="false">${esc(q)}</button>`).join('');syncEQ()}
function syncEQ(){const v=$('eIn').value.trim();for(const b of $('eQuick').children)b.setAttribute('aria-pressed',b.dataset.q===v)}
$('eQuick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;$('eIn').value=$('eIn').value.trim()===b.dataset.q?'':b.dataset.q;syncEQ()};
$('eIn').oninput=syncEQ;
$('eForm').onsubmit=e=>{e.preventDefault();const title=$('eIn').value.trim();if(!title){toast(t('Escreve ou escolhe o que é'));$('eIn').focus();return}if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  if(!eDays.length){toast(t('Escolhe pelo menos um dia'));return}
  const m=monday(weekOff),days=[...eDays].sort((a,b)=>a-b),id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={title,who:eWho,part:ePart,rep:eRep,days:eRep?days:[],dates:eRep?[]:days.map(i=>ds(addDays(m,i))),skip:[],createdAt:Date.now()};
  events.push({id,...doc});markFirst();db.doc('events/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));$('eIn').value='';eDays=[];ePart='dia';syncEQ();$('eForm').classList.add('min');document.activeElement.blur();drawAdd();render();toast(t('Adicionado: {t}',{t:title}),()=>{events=events.filter(x=>x.id!==id);render();db.doc('events/'+id).delete()})};

// Rembit · agenda
// Separador Agenda: eventos da semana e formulário de adicionar evento.
// (O separador chamava-se Semana: os ids no HTML ainda usam "week".)
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- agenda ---------- */
let showPast=false,agendaWeeks=[{w:0},{w:1}];   // semanas à vista (0 = esta)
const resetAgenda=()=>{agendaWeeks=[{w:0},{w:1}];showPast=false};
function evOn(x,i,k){return x.rep?(x.days||[]).includes(i)&&!(x.skip||[]).includes(k):(x.dates||[]).includes(k)}
const hhmm=s=>s?s.replace(/^0(\d)/,'$1'):'';   // 07:00 → 7:00
const REP_I=`<svg class="rp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${t('Todas as semanas')}"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;
function evRow(x,k){
  const tm=x.time?`<span class="tm">${esc(hhmm(x.time))}</span>`:`<span class="tm all">${t('Dia todo')}</span>`;
  return `<button class="ev" data-ev="${esc(x.id)}" data-k="${k}">${tm}<b>${esc(x.title)}</b>${x.rep?REP_I:''}<small><span class="dot ${esc(x.who)}"></span>${esc(NAMES[x.who]||'')}</small></button>`;
}
// Agenda por semanas: esta semana (a partir de hoje) e a próxima.
// "Ver mais" salta para a semana seguinte que tem eventos; as semanas vazias pelo meio ficam numa linha.
const MAXAHEAD=26;   // procura eventos até ~6 meses à frente
const evsOn=d=>{const k=ds(d),i=dow(d);return events.filter(x=>evOn(x,i,k)&&showP(x.who))};
function weekDays(off){const m=monday(off),now=new Date();now.setHours(0,0,0,0);return [...Array(7)].map((_,i)=>addDays(m,i)).filter(d=>off>0||d>=now)}
const weekHas=off=>weekDays(off).some(d=>evsOn(d).length);
function nextWithEvents(after){for(let o=after+1;o<=after+MAXAHEAD;o++)if(weekHas(o))return o;return -1}
function dayRow(d,t0){
  const k=ds(d),i=dow(d),now=new Date();
  const evs=evsOn(d).sort((a,b)=>(a.time||'').localeCompare(b.time||'')||a.createdAt-b.createdAt);
  const mon=d.getMonth()!==now.getMonth()?`<small>${MES[d.getMonth()]}</small>`:'';
  return `<div class="day${k===t0?' today':''}${k<t0?' past':''}${evs.length?'':' free'}"><div class="dn"><small>${DN[i]}</small><b>${d.getDate()}</b>${mon}</div><div class="dc">${evs.map(x=>evRow(x,k)).join('')}</div></div>`;
}
const fD=d=>d.getDate()+' '+MES[d.getMonth()];
function renderWeek(){
  const t0=todayK(),now=new Date();now.setHours(0,0,0,0);
  const last=agendaWeeks.filter(x=>x.w!==undefined).pop().w;
  $('kick').textContent=(HOUSE.name||'').trim()||'Rembit';
  $('sub').textContent=tr('{a} a {b}',{a:fD(now),b:fD(addDays(monday(last),6))});
  let h=`<button class="pastbtn" id="wPast" aria-expanded="${showPast}">${tr(showPast?'Esconder dias anteriores':'Ver dias anteriores')}</button>`;
  if(showPast)h+=`<h3 class="wkt">${tr('Dias anteriores')}</h3>`+[...Array(7)].map((_,i)=>dayRow(addDays(now,i-7),t0)).join('');
  for(const x of agendaWeeks){
    if(x.gap){h+=`<p class="wgap">${tr('Sem eventos de {a} a {b}',{a:fD(monday(x.gap[0])),b:fD(addDays(monday(x.gap[1]),6))})}</p>`;continue}
    const off=x.w,title=off===0?tr('Esta semana'):off===1?tr('Próxima semana'):tr('Semana de {d}',{d:fD(monday(off))});
    h+=`<h3 class="wkt">${title}</h3>`;
    h+=weekHas(off)?weekDays(off).map(d=>dayRow(d,t0)).join(''):`<p class="wnone">${tr(off===0?'Sem eventos esta semana':'Sem eventos nesta semana')}</p>`;
  }
  const nx=nextWithEvents(last);
  h+=nx<0?`<p class="wend">${tr('Nada mais marcado')}</p>`:`<button class="more" id="wMore">${tr('Ver mais')}</button>`;
  $('week').innerHTML=h;
}
$('week').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='wPast'){showPast=!showPast;renderWeek();return}
  if(b.id==='wMore'){
    const last=agendaWeeks.filter(x=>x.w!==undefined).pop().w,nx=nextWithEvents(last);if(nx<0)return;
    if(nx>last+1)agendaWeeks.push({gap:[last+1,nx-1]});
    agendaWeeks.push({w:nx});renderWeek();return}
  if(b.dataset.ev)openEvent(b.dataset.ev,b.dataset.k);
};

function render(){
  if(!db)return;
  if(view==='hub')renderHub();
  else if(view==='tasks'){$('kick').textContent=(HOUSE.name||'').trim()||'Rembit';renderTasks()}else if(view==='shop')renderShop();else if(view==='money')renderMoney();else renderWeek();
}

/* ---------- campos do evento (formulário e painel de editar) ----------
   Estado: {who, rep, dates:['aaaa-mm-dd'], days:[0..6], timeOn, time:'hh:mm', prev}
   Sem repetir: os próximos 7 dias como chips, mais as datas escolhidas em "Outra data".
   Todas as semanas: dias da semana. Ao ligar, cada data passa ao seu dia da semana; ao desligar, voltam as datas. */
const next7=()=>{const n=new Date();return [...Array(7)].map((_,i)=>ds(addDays(n,i)))};
function evFields(s){
  let days;
  if(s.rep){
    days=`<div class="seg days" data-n="ewd" role="group" aria-label="${t('Que dias')}">${DN.map((d,i)=>`<button type="button" data-v="${i}" aria-pressed="${s.days.includes(i)}">${d}</button>`).join('')}</div>`;
  }else{
    const ks=[...new Set([...next7(),...s.dates])].sort();
    days=`<div class="seg days dates" data-n="edt" role="group" aria-label="${t('Que dias')}">${ks.map(k=>{const d=parse(k);const far=!next7().includes(k);return `<button type="button" data-v="${k}" aria-pressed="${s.dates.includes(k)}"${far?' class="far"':''}>${DN[dow(d)]}<small>${d.getDate()}${far?' '+MES[d.getMonth()]:''}</small></button>`}).join('')}</div>`
      +`<div class="seg" style="margin-top:6px"><label class="pick"><span>${t('Outra data')}</span><input type="date" data-other min="${todayK()}" aria-label="${t('Outra data')}"></label></div>`;
  }
  const n=s.rep?s.days.length:s.dates.length;
  return `<p class="lb">${t('Que dias')}</p>${days}`
    +(!s.rep&&n>1?`<p class="hint">${t('{n} dias escolhidos',{n})}</p>`:'')
    +`<label class="chk"><input type="checkbox" data-rep${s.rep?' checked':''}>${t('Todas as semanas')}</label>`
    +`<p class="lb">${t('A que horas')}</p><div class="seg" data-n="etm" role="group">`
    +`<button type="button" data-v="0" aria-pressed="${!s.timeOn}">${t('Dia todo')}</button><button type="button" data-v="1" aria-pressed="${s.timeOn}">${t('Hora certa')}</button>`
    +(s.timeOn?`<input type="time" class="tmi" data-time value="${esc(s.time||'')}" aria-label="${t('Hora')}">`:'')+`</div>`
    +`<p class="lb">${t('Quem')}</p>${seg('ewho',evWhoOpts(),s.who)}`;
}
function setRep(s,on){
  if(on===s.rep)return;
  if(on){s.prev=s.dates.slice();s.days=[...new Set(s.dates.map(k=>dow(parse(k))))].sort((a,b)=>a-b);if(!s.days.length)s.days=[dow(new Date())]}
  else{const n=next7();s.dates=s.prev&&s.prev.length?s.prev:s.days.map(i=>n.find(k=>dow(parse(k))===i));s.prev=null}
  s.rep=on;
}
// devolve true se tratou do clique
function evFieldsClick(s,e){
  const b=e.target.closest('button[data-v]');if(!b)return false;
  const g=b.closest('[data-n]');if(!g)return false;const n=g.dataset.n,v=b.dataset.v;
  if(n==='ewd'){const i=+v;s.days=s.days.includes(i)?s.days.filter(x=>x!==i):[...s.days,i].sort((a,b)=>a-b)}
  else if(n==='edt'){s.dates=s.dates.includes(v)?s.dates.filter(x=>x!==v):[...s.dates,v].sort()}
  else if(n==='etm'){s.timeOn=v==='1';if(s.timeOn&&!s.time)s.time='20:00'}
  else if(n==='ewho')s.who=v;
  else return false;
  return true;
}
function evFieldsChange(s,e){
  const el=e.target;
  if(el.matches('[data-rep]')){setRep(s,el.checked);return true}
  if(el.matches('[data-other]')&&el.value){if(!s.dates.includes(el.value))s.dates=[...s.dates,el.value].sort();return true}
  if(el.matches('[data-time]')){s.time=el.value;return false}   // sem redesenhar, para não perder o foco
  return false;
}
// o último evento com este nome, para preencher como da última vez
function lastLike(title){
  const k=title.trim().toLowerCase();
  return events.filter(x=>x.title.trim().toLowerCase()===k).sort((a,b)=>b.createdAt-a.createdAt)[0]||null;
}
function fillFromLast(s,x){
  s.who=evWhoOpts().some(o=>o[0]===x.who)?x.who:s.who;
  s.timeOn=!!x.time;s.time=x.time||'';
  if(x.rep){s.rep=true;s.prev=null;s.days=[...(x.days||[])]}
}
function lastText(x){
  const parts=[esc(NAMES[x.who]||'')];
  if(x.rep&&(x.days||[]).length)parts.push(x.days.map(i=>LANG==='en'?DN[i]:DN[i].toLowerCase()).join(', '));
  parts.push(x.time?hhmm(x.time):t('Dia todo'));
  return t('Como da última vez: {s}',{s:parts.filter(Boolean).join(' · ')});
}
function evDoc(s){
  return {who:s.who,part:'dia',time:s.timeOn&&s.time?s.time:'',rep:s.rep,days:s.rep?[...s.days].sort((a,b)=>a-b):[],dates:s.rep?[]:[...s.dates].sort()};
}

/* ---------- adicionar evento ---------- */
const newEf=()=>({who:'',rep:false,dates:[todayK()],days:[],timeOn:false,time:'',prev:null});
let ef=newEf(),efHint='';
function drawEForm(){
  const o=evWhoOpts();   // por defeito: quem está a adicionar
  if(!o.some(x=>x[0]===ef.who))ef.who=o.some(x=>x[0]===me)?me:(o[0]||[''])[0];
  $('eFields').innerHTML=evFields(ef);
  $('eHint').textContent=efHint;$('eHint').hidden=!efHint;
}
$('eFields').onclick=e=>{if(evFieldsClick(ef,e))drawEForm()};
$('eFields').onchange=e=>{if(evFieldsChange(ef,e))drawEForm()};
function renderEQuick(){$('eQuick').innerHTML=EQ.map(q=>`<button type="button" data-q="${esc(q)}" aria-pressed="false">${esc(q)}</button>`).join('');syncEQ()}
function syncEQ(){const v=$('eIn').value.trim();for(const b of $('eQuick').children)b.setAttribute('aria-pressed',b.dataset.q===v)}
$('eQuick').onclick=e=>{
  const b=e.target.closest('[data-q]');if(!b)return;
  if($('eIn').value.trim()===b.dataset.q){$('eIn').value='';efHint=''}
  else{$('eIn').value=b.dataset.q;const x=lastLike(b.dataset.q);if(x){fillFromLast(ef,x);efHint=lastText(x)}else efHint=''}
  syncEQ();drawEForm();
};
$('eIn').oninput=()=>{syncEQ();if(efHint){efHint='';drawEForm()}};
function resetEForm(){ef=newEf();efHint='';drawEForm()}
$('eForm').onsubmit=e=>{e.preventDefault();const title=$('eIn').value.trim();if(!title){toast(t('Escreve ou escolhe o que é'));$('eIn').focus();return}if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  if(!(ef.rep?ef.days:ef.dates).length){toast(t('Escolhe pelo menos um dia'));return}
  const id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={title,...evDoc(ef),skip:[],createdAt:Date.now()};
  events.push({id,...doc});markFirst();db.doc('events/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));
  $('eIn').value='';resetEForm();syncEQ();$('eForm').classList.add('min');document.activeElement.blur();render();
  toast(t('Adicionado: {t}',{t:title}),()=>{events=events.filter(x=>x.id!==id);render();db.doc('events/'+id).delete()});
};

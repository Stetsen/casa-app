// Rembit · util
// Ajudas partilhadas: datas, texto seguro, constantes, estado, guardar alterações, mensagem Desfazer.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

const $=s=>document.getElementById(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const DN=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const DNL=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const NAMES={L:'',S:'',A:'Os dois'};   // nomes vêm da casa (Firebase)
const WHEN=[['today','Hoje'],['tomorrow','Amanhã'],['date','Outro dia'],['any','Quando der']];
const PARTS=[['','Qualquer altura'],['manha','Manhã'],['almoco','Almoço'],['fim','Fim do trabalho'],['noite','Noite']];
const PL={manha:'De manhã',almoco:'Ao almoço',fim:'Fim do trabalho',noite:'À noite'};
const PO={manha:1,almoco:2,fim:3,noite:4,'':9};
const DEFAULT_TQ=['Pôr a roupa a lavar','Estender a roupa','Pôr a loiça a lavar','Arrumar a loiça','Levar o lixo','Lavar os lençóis'];
const DEFAULT_EQ=['Ginásio','Escritório'];
let TQ=DEFAULT_TQ.slice(),EQ=DEFAULT_EQ.slice();   // a casa pode personalizar
let HOUSE={members:{}};
const slotsIn=()=>['L','S'].filter(x=>Object.values(HOUSE.members||{}).includes(x));
const who2=()=>slotsIn().map(x=>[x,esc(NAMES[x]||'Sem nome')]);
const taskWhoOpts=()=>[['','Qualquer um'],...who2()];
const evWhoOpts=()=>{const m=who2();return m.length>1?[['A','Os dois'],...m]:m};
const EPARTS=[['dia','Dia todo'],['manha','Manhã'],['tarde','Tarde'],['noite','Noite']];
const EPL={dia:'Dia todo',manha:'Manhã',tarde:'Tarde',noite:'Noite'},EPO={dia:0,manha:1,tarde:2,noite:3};
const epl=p=>EPL[p]||PL[p]||'';

let showNext=false,view='tasks',filter='all',weekOff=0,items=[],events=[],db=null,showDone=false,sh=null,undoFn=null,toastTimer;
const todayK=()=>ds(new Date());
const monday=off=>{const t=new Date();t.setHours(0,0,0,0);return addDays(t,-((t.getDay()+6)%7)+7*off)};
const dow=d=>(d.getDay()+6)%7;
function dueFor(w){const t=new Date();if(w==='today')return ds(t);if(w==='tomorrow')return ds(addDays(t,1));if(w==='week')return ds(addDays(t,6-dow(t)));return null}
function whenOf(it){const t=todayK();if(!it.due)return'any';if(it.due===t)return'today';if(it.due===ds(addDays(new Date(),1)))return'tomorrow';if(it.due>t)return'date';return''}
function nextDow(i){const t=new Date(),d=(i-dow(t)+7)%7||7;return ds(addDays(t,d))}
function wdSeg(n,date){return `<div class="seg days" data-n="${n}" role="group" aria-label="Dia da semana" style="margin-top:8px">${DN.map((d,i)=>{const k=nextDow(i);return `<button type="button" data-v="${i}" aria-pressed="${date===k}">${d}<small>${parse(k).getDate()}</small></button>`}).join('')}</div>`}
function pick(id,val,on){return `<label class="pick" aria-pressed="${on}"><span>${on&&val?fmtD(val):'Outro dia'}</span><input type="date" id="${id}" min="${todayK()}" value="${esc(val||'')}" aria-label="Escolher outro dia"></label>`}
function daySeg(n,opts,val,id,date){return `<div class="seg" data-n="${n}" role="group">${opts.map(([v,l])=>v==='date'?pick(id,date,val==='date'):`<button type="button" data-v="${v}" aria-pressed="${val===v}">${l}</button>`).join('')}</div>`}
const fmtD=k=>{const d=parse(k);return DN[dow(d)]+' '+d.getDate()+' '+MES[d.getMonth()]};
function ago(ms){const m=Math.round((Date.now()-ms)/60000);if(m<1)return'agora mesmo';if(m<60)return'há '+m+' min';const h=Math.round(m/60);if(h<24)return'há '+h+'h';const d=Math.round(h/24);return d===1?'ontem':'há '+d+' dias'}
const showP=()=>true;

/* ---------- dados ---------- */
function patch(col,id,ch){
  const list=col==='items'?items:events,it=list.find(i=>i.id===id);if(!it)return;
  Object.assign(it,ch);render();
  db.doc(col+'/'+id).update(ch).catch(()=>toast('Não deu para guardar. Verifica a ligação e tenta outra vez.'));
}
function toast(t,undo){
  $('toastT').textContent=t;undoFn=undo||null;$('undo').hidden=!undo;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},4500);
}
$('undo').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('toast').hidden=true};

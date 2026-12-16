// Rembit · util
// Ajudas partilhadas: datas, texto seguro, constantes, estado, guardar alterações, mensagem Desfazer.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

const $=s=>document.getElementById(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const DN=DATES.DN,DNL=DATES.DNL,MES=DATES.MES;   // por idioma (i18n.js)
const NAMES={L:'',S:'',A:t('Os dois')};   // nomes vêm da casa (Firebase)
const WHEN=[['today',t('Hoje')],['tomorrow',t('Amanhã')],['date',t('Outro dia')],['any',t('Quando der')]];
const PARTS=[['',t('Qualquer altura')],['manha',t('Manhã')],['almoco',t('Almoço')],['fim',t('Fim do trabalho')],['noite',t('Noite')]];
const PARTS_OPT=PARTS.filter(p=>p[0]);   // altura opcional: nada escolhido = qualquer altura
const whoDots=()=>who2().map(([k,n])=>[k,`<span class="dot ${k}"></span>${n}`]);   // quem faz opcional: nada escolhido = qualquer um
const PL={manha:t('De manhã'),almoco:t('Ao almoço'),fim:t('Fim do trabalho'),noite:t('À noite')};
const PO={manha:1,almoco:2,fim:3,noite:4,'':9};
const DEFAULT_TQ=['Pôr a roupa a lavar','Estender a roupa','Pôr a loiça a lavar','Arrumar a loiça','Levar o lixo','Lavar os lençóis'].map(x=>t(x));
const DEFAULT_EQ=['Ginásio','Escritório','Jantar fora'].map(x=>t(x));
let TQ=DEFAULT_TQ.slice(),EQ=DEFAULT_EQ.slice();   // a casa pode personalizar
let HOUSE={members:{}};
const slotsIn=()=>['L','S'].filter(x=>Object.values(HOUSE.members||{}).includes(x));
const who2=()=>slotsIn().map(x=>[x,esc(NAMES[x]||t('Sem nome'))]);
// tarefas separadas por pessoa: tu, o teu par (withPartner) e qualquer um.
// Uma tarefa de alguém que já não está na casa conta como "qualquer um".
function personGroups(list,withPartner){
  const known=k=>who2().some(o=>o[0]===k),other=who2().map(o=>o[0]).find(k=>k!==me);
  const g=[[me,t('Para ti')]];
  if(withPartner&&other)g.push([other,t('Para {name}',{name:NAMES[other]||t('O teu par')})]);
  g.push(['',t('Qualquer um')]);
  return g.map(([k,label])=>[k,label,list.filter(i=>k?i.owner===k:!i.owner||!known(i.owner))]);
}
const evWhoOpts=()=>{const m=who2();return m.length>1?[['A',t('Os dois')],...m]:m};

let showNext=false,view='hub',items=[],events=[],db=null,showDone=false,sh=null,undoFn=null,toastTimer;
const todayK=()=>ds(new Date());
const monday=off=>{const d=new Date();d.setHours(0,0,0,0);return addDays(d,-((d.getDay()+6)%7)+7*off)};
const dow=d=>(d.getDay()+6)%7;
function dueFor(w){const d=new Date();if(w==='today')return ds(d);if(w==='tomorrow')return ds(addDays(d,1));if(w==='week')return ds(addDays(d,6-dow(d)));return null}
function whenOf(it){const t0=todayK();if(!it.due)return'any';if(it.due===t0)return'today';if(it.due===ds(addDays(new Date(),1)))return'tomorrow';if(it.due>t0)return'date';return''}
function nextDow(i){const now=new Date(),d=(i-dow(now)+7)%7||7;return ds(addDays(now,d))}
function wdSeg(n,date){return `<div class="seg days" data-n="${n}" role="group" aria-label="${t('Dia da semana')}" style="margin-top:8px">${DN.map((d,i)=>{const k=nextDow(i);return `<button type="button" data-v="${i}" aria-pressed="${date===k}">${d}<small>${parse(k).getDate()}</small></button>`}).join('')}</div>`}
const fmtD=k=>{const d=parse(k);return DN[dow(d)]+' '+d.getDate()+' '+MES[d.getMonth()]};
function ago(ms){const m=Math.round((Date.now()-ms)/60000);if(m<1)return t('agora mesmo');if(m<60)return t('há {n} min',{n:m});const h=Math.round(m/60);if(h<24)return t('há {n}h',{n:h});const d=Math.round(h/24);return d===1?t('ontem'):t('há {n} dias',{n:d})}

/* ---------- dados ---------- */
function patch(col,id,ch){
  const list=col==='items'?items:col==='shop'?shop:col==='money'?money:events,it=list.find(i=>i.id===id);if(!it)return;
  Object.assign(it,ch);render();
  db.doc(col+'/'+id).update(ch).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));
}
function toast(msg,undo){
  $('toastT').textContent=msg;undoFn=undo||null;$('undo').hidden=!undo;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},4500);
}
$('undo').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('toast').hidden=true};

// Rembit · hoje
// Separador Hoje: o dia num ecrã. Eventos de hoje, tarefas de hoje por pessoa e o que faz falta com urgência.
// Só mostra e atalha: tudo se edita nos módulos (Tarefas, Agenda, Compras).
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

function renderHub(){
  const t0=todayK(),now=new Date(),sodT=new Date().setHours(0,0,0,0);
  $('kick').textContent=(HOUSE.name||'').trim()||'Rembit';
  const dn=DNL[dow(now)];
  $('sub').textContent=dn.charAt(0).toUpperCase()+dn.slice(1)+', '+now.getDate()+' '+MES[now.getMonth()];

  // hoje há…
  const evs=evsOn(now).sort((a,b)=>(a.time||'').localeCompare(b.time||'')||a.createdAt-b.createdAt);
  let h=`<section class="hcard" aria-labelledby="hEv"><div class="hhead"><h2 id="hEv">${t('Hoje há…')}</h2><button class="hplus" data-go="week" aria-label="${t('Novo evento')}">+</button></div>`;
  h+=evs.length?`<div class="hev">${evs.map(x=>evRow(x,t0)).join('')}</div>`:`<p class="hnone">${t('Nada marcado para hoje.')}</p>`;
  h+='</section>';

  // tarefas de hoje e atrasadas: só as tuas e as de qualquer um (as do teu par estão no separador Tarefas)
  const MAXT=5;
  const open=items.filter(i=>!i.done&&i.due&&i.due<=t0);
  const doneT=items.filter(i=>i.done&&i.doneAt>=sodT&&i.due&&i.due<=t0);
  const sortF=(a,b)=>(a.due<b.due?-1:a.due>b.due?1:0)||(PO[a.part||'']-PO[b.part||''])||a.createdAt-b.createdAt;
  const mine=i=>i.owner===me,any=i=>!i.owner||!who2().some(o=>o[0]===i.owner);
  const oMe=open.filter(mine).sort(sortF),oAny=open.filter(any).sort(sortF);
  const dMe=doneT.filter(mine).sort((a,b)=>a.doneAt-b.doneAt),dAny=doneT.filter(any).sort((a,b)=>a.doneAt-b.doneAt);
  // no máximo 5: primeiro as por fazer (as atrasadas vêm primeiro), depois as feitas hoje se houver espaço
  // se as tuas enchem tudo, guarda pelo menos um lugar para "qualquer um"
  let nAny=oAny.length?Math.min(oAny.length,Math.max(1,MAXT-oMe.length)):0;
  const nMe=Math.min(oMe.length,MAXT-nAny);nAny=Math.min(oAny.length,MAXT-nMe);
  const shown=new Set([...oMe.slice(0,nMe),...oAny.slice(0,nAny)]);
  for(const x of [...dMe,...dAny])if(shown.size<MAXT)shown.add(x);
  const sum=[];
  if(oMe.length)sum.push(t('{n} para ti',{n:oMe.length}));
  if(oAny.length)sum.push(t('{n} de qualquer um',{n:oAny.length}));
  let g='';
  for(const[k,label,list]of [[me,t('Para ti'),[...oMe,...dMe]],['',t('Qualquer um'),[...oAny,...dAny]]]){
    const l=list.filter(x=>shown.has(x));if(!l.length)continue;
    g+=`<div class="hgrp"><p class="hglb"><span class="dot ${k||'none'}"></span>${esc(label)}</p><ul class="list hlist">${l.map(i=>row({...i,owner:''},t0)).join('')}</ul></div>`;
  }
  const all=items.filter(i=>!i.done).length;
  h+=`<section class="hcard" aria-labelledby="hTk"><div class="hhead"><h2 id="hTk">${t('Tarefas')}</h2><button class="hplus" data-go="tasks" aria-label="${t('Nova tarefa')}">+</button></div>`;
  h+=sum.length?`<p class="hsum">${sum.join(' · ')}</p>`:'';
  h+=g||`<p class="hnone">${t('Tudo em dia.')}</p>`;
  h+=`<button class="hlink" data-view="tasks">${t('Ver todas as tarefas ({n})',{n:all})} ›</button></section>`;

  // faz falta e paga o que deves, lado a lado
  const MAXP=3;
  const next=shop.filter(x=>!x.bought&&x.when==='next').sort((a,b)=>a.createdAt-b.createdAt);
  const week=shop.filter(x=>!x.bought&&(x.when||'week')==='week').length;
  const extra=next.length-MAXP;
  // a linha leva às Compras: urgentes que não cabem primeiro; a compra da semana só se não houver mais urgentes
  const line=extra>0?t(week?'+{n} na próxima saída e outros':'+{n} na próxima saída',{n:extra})
    :week?t(next.length?'+{n} na compra da semana':'{n} na compra da semana',{n:week}):'';
  let f=`<section class="hcard hsmall" aria-labelledby="hSh"><h2 id="hSh">${t('Faz falta')}</h2>`;
  f+=next.length?`<div class="hpills">${next.slice(0,MAXP).map(x=>`<button class="hpill" data-buy="${esc(x.id)}" aria-label="${t('Comprado')}: ${esc(x.title)}"><span class="sq"></span><span class="pt">${esc(x.title)}</span></button>`).join('')}</div>`:`<p class="hnone">${t('Nada urgente.')}</p>`;
  if(line)f+=`<button class="hlink sm" data-view="shop">${esc(line)} ›</button>`;
  f+=`<button class="hadd" data-go="shop">${t('+ Adicionar')}</button></section>`;
  let m='';
  if(partner()){
    const b=balance(),o=partner();
    const top=Math.abs(b)<1?t('Contas em dia'):b>0?t('{name} deve-te',{name:esc(nm(o))}):t('Deves a {name}',{name:esc(nm(o))});
    m=`<section class="hcard hsmall" aria-labelledby="hMo"><h2 id="hMo">${t('Paga o que deves')}</h2><p class="hbt">${Math.abs(b)>=1?`<span class="dot ${b>0?o:me}"></span>`:''}${top}</p>${Math.abs(b)>=1?`<p class="hbv">${eur(Math.abs(b))}</p>`:''}<button class="hadd" data-go="money">${t('+ Despesa')}</button></section>`;
  }
  h+=`<div class="hgrid${m?'':' one'}">${f}${m}</div>`;
  $('hub').innerHTML=h;
}
$('hub').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tick)toggleDone(b.dataset.tick);
  else if(b.dataset.task)openTask(b.dataset.task);
  else if(b.dataset.ev)openEvent(b.dataset.ev,b.dataset.k);
  else if(b.dataset.buy)toggleBought(b.dataset.buy);
  else if(b.dataset.view)setView(b.dataset.view);
  else if(b.dataset.go==='money'){setView('money');openMForm()}
  else if(b.dataset.go){   // abre o módulo com o formulário de adicionar aberto
    const f={tasks:'tForm',week:'eForm',shop:'cForm'}[b.dataset.go];
    setView(b.dataset.go);$(f).classList.remove('min');$(f).querySelector('.top input').focus();
  }
};

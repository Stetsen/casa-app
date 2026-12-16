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

  // tarefas de hoje e atrasadas, por pessoa: tu, o teu par, qualquer um
  const open=items.filter(i=>!i.done&&i.due&&i.due<=t0);
  const doneT=items.filter(i=>i.done&&i.doneAt>=sodT&&i.due&&i.due<=t0);
  const other=who2().map(o=>o[0]).find(k=>k!==me);
  const sortF=(a,b)=>(a.due<b.due?-1:a.due>b.due?1:0)||(PO[a.part||'']-PO[b.part||''])||a.createdAt-b.createdAt;
  const groups=[[me,t('Para ti')]];
  if(other)groups.push([other,t('Para {name}',{name:NAMES[other]||t('O teu par')})]);
  groups.push(['',t('Qualquer um')]);
  const own=k=>i=>(i.owner||'')===k||(k===''&&i.owner&&!groups.some(g=>g[0]===i.owner));
  const sum=[];
  let g='';
  for(const[k,label]of groups){
    const o=open.filter(own(k)).sort(sortF),d=doneT.filter(own(k)).sort((a,b)=>a.doneAt-b.doneAt);
    if(o.length)sum.push(k===me?t('{n} para ti',{n:o.length}):k?t('{n} para {name}',{n:o.length,name:NAMES[k]||t('O teu par')}):t('{n} de qualquer um',{n:o.length}));
    if(!o.length&&!d.length)continue;
    g+=`<div class="hgrp"><p class="hglb"><span class="dot ${k||'none'}"></span>${esc(label)}</p><ul class="list hlist">${[...o,...d].map(i=>row({...i,owner:''},t0)).join('')}</ul></div>`;
  }
  const all=items.filter(i=>!i.done).length;
  h+=`<section class="hcard" aria-labelledby="hTk"><div class="hhead"><h2 id="hTk">${t('Tarefas')}</h2><button class="hplus" data-go="tasks" aria-label="${t('Nova tarefa')}">+</button></div>`;
  h+=sum.length?`<p class="hsum">${sum.join(' · ')}</p>`:'';
  h+=g||`<p class="hnone">${t('Tudo em dia.')}</p>`;
  h+=`<button class="hlink" data-view="tasks">${t('Ver todas as tarefas ({n})',{n:all})}</button></section>`;

  // faz falta: só o urgente, a um toque
  const next=shop.filter(x=>!x.bought&&x.when==='next').sort((a,b)=>a.createdAt-b.createdAt);
  const week=shop.filter(x=>!x.bought&&(x.when||'week')==='week').length;
  h+=`<section class="hcard" aria-labelledby="hSh"><div class="hhead"><h2 id="hSh">${t('Faz falta')}</h2></div>`;
  if(next.length)h+=`<p class="hglb">${t('Na próxima saída')}</p><div class="hpills">${next.map(x=>`<button class="hpill" data-buy="${esc(x.id)}" aria-label="${t('Comprado')}: ${esc(x.title)}"><span></span>${esc(x.title)}</button>`).join('')}</div>`;
  else h+=`<p class="hnone">${t('Nada urgente.')}</p>`;
  if(week)h+=`<p class="hsum">${t(next.length?'e mais {n} na compra da semana':'{n} na compra da semana',{n:week})}</p>`;
  h+=`<button class="hadd" data-go="shop">${t('+ Adicionar')}</button></section>`;

  // paga o que deves: só o saldo, a um toque de nova despesa
  if(partner()){
    const b=balance();
    h+=`<section class="hcard" aria-labelledby="hMo"><div class="hhead"><h2 id="hMo">${t('Paga o que deves')}</h2></div><p class="mbig sm">${Math.abs(b)>=1?`<span class="dot ${b>0?partner():me}"></span>`:''}${esc(balanceText(b))}</p><button class="hadd" data-go="money">${t('+ Despesa')}</button></section>`;
  }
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

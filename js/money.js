// Rembit · contas
// Separador Contas: despesas partilhadas e saldo entre os dois ("quem deve a quem").
// Valores em cêntimos. O saldo calcula-se aqui, a partir das despesas e pagamentos em aberto (settleId vazio).
// "Acertar contas" com o valor todo fecha o período: despesas e pagamentos em aberto ficam com o id desse acerto.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

let money=[],settles=[],showOld=false,mPaid='',mSplit='half',mSettle=null;
const LOCALE={pt:'pt-PT',es:'es-ES',en:'en-IE'}[LANG];
const eur=c=>new Intl.NumberFormat(LOCALE,{style:'currency',currency:'EUR'}).format(Math.round(c)/100);
function parseEur(s){const v=parseFloat(String(s||'').replace(/[€\s]/g,'').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return isFinite(v)?Math.round(v*100):0}
const partner=()=>who2().map(o=>o[0]).find(k=>k!==me)||'';
const nm=k=>NAMES[k]||t('O teu par');

// saldo: positivo = o outro deve-me; negativo = eu devo ao outro
function share(x){const a=x.amount||0;return x.split==='all'?a:a/2}   // quanto o outro deve desta despesa
function balance(){
  let b=0;
  for(const x of money)if(!x.settleId)b+=x.paidBy===me?share(x):-share(x);
  for(const p of settles)if(!p.settleId&&!p.full)b+=p.from===me?p.amount:-p.amount;   // quem paga reduz a dívida
  return Math.round(b*100)/100;
}
function balanceText(b){
  const o=partner();
  if(Math.abs(b)<1)return t('Contas em dia');
  return b>0?t('{name} deve-te {v}',{name:nm(o),v:eur(b)}):t('Deves {v} a {name}',{name:nm(o),v:eur(-b)});
}
const lastFull=()=>settles.filter(p=>p.full).sort((a,b)=>b.createdAt-a.createdAt)[0]||null;
function dayLabel(ms){
  const d=new Date(ms),k=ds(d);
  if(k===todayK())return t('Hoje');
  if(k===ds(addDays(new Date(),-1)))return t('Ontem');
  return DN[dow(d)]+' '+d.getDate()+' '+MES[d.getMonth()];
}
function splitText(x){return x.split==='all'?t('{name} deve tudo',{name:nm(x.paidBy===me?partner():me)}):t('a meias')}
function moneyRow(x,locked){
  return `<button class="mrow" ${locked?'disabled':`data-m="${esc(x.id)}"`}><span class="dot ${esc(x.paidBy)}"></span><span class="mt"><b>${esc(x.title)}</b><small>${t('Pagou {name}',{name:esc(nm(x.paidBy))})} · ${esc(splitText(x))}</small></span><span class="ma">${eur(x.amount)}</span></button>`;
}
function payRow(p){
  return `<div class="mrow pay"><span class="dot ${esc(p.from)}"></span><span class="mt"><b>${t('Pagamento')}</b><small>${t('{a} pagou a {b}',{a:esc(nm(p.from)),b:esc(nm(p.to))})}</small></span><span class="ma">${eur(p.amount)}</span></div>`;
}
function byDay(list,locked){
  const rows=[...list].sort((a,b)=>b.createdAt-a.createdAt);let h='',last='';
  for(const x of rows){const l=dayLabel(x.createdAt);if(l!==last){h+=`<p class="mday">${esc(l)}</p>`;last=l}h+=x.from?payRow(x):moneyRow(x,locked)}
  return h;
}

function renderMoney(){
  $('kick').textContent=(HOUSE.name||'').trim()||'Rembit';
  const lf=lastFull(),o=partner();
  $('sub').textContent=lf?t('Desde o último acerto, {d}',{d:fD(new Date(lf.createdAt))}):t('Ainda sem acertos');
  if(!o){$('mForm').hidden=true;$('money').innerHTML=`<div class="empty" style="margin-top:16px">${t('Convida o teu par para dividirem as contas.')}</div>`;return}
  if(mSettle){renderSettle();return}
  const b=balance();
  let h=`<section class="hcard mbal"><p class="hsum" style="margin:0">${t('Saldo')}</p><p class="mbig">${Math.abs(b)>=1?`<span class="dot ${b>0?o:me}"></span>`:''}${esc(balanceText(b))}</p>
    <div class="mbtns"><button class="cta" id="mAdd">${t('+ Despesa')}</button><button class="mset" id="mSet"${Math.abs(b)<1?' disabled':''}>${t('Acertar contas')}</button></div></section>`;
  const open=[...money.filter(x=>!x.settleId),...settles.filter(p=>!p.settleId&&!p.full)];
  if(open.length){
    const tot=money.filter(x=>!x.settleId).reduce((s,x)=>s+x.amount,0);
    h+=`<section class="hcard mlist">${byDay(open,false)}<div class="mtot"><span>${lf?t('Total desde {d}',{d:fD(new Date(lf.createdAt))}):t('Total')}</span><b>${eur(tot)}</b></div></section>`;
  }else h+=`<div class="empty">${t('Sem despesas por acertar.')}</div>`;
  const old=settles.filter(p=>p.full).sort((a,b)=>b.createdAt-a.createdAt);
  if(old.length){
    h+=`<button class="more" id="mOld" aria-expanded="${showOld}">${t(showOld?'Esconder acertos anteriores':'Ver acertos anteriores ({n})',{n:old.length})}</button>`;
    if(showOld)for(const s of old){
      const items=[...money.filter(x=>x.settleId===s.id),...settles.filter(p=>p.settleId===s.id&&p.id!==s.id)];
      h+=`<details class="hcard mold"><summary><b>${t('{a} pagou {v} a {b}',{a:esc(nm(s.from)),b:esc(nm(s.to)),v:eur(s.amount)})}</b><small>${fD(new Date(s.createdAt))} · ${t('{n} despesas',{n:items.filter(x=>!x.from).length})}</small></summary>${byDay(items,true)}</details>`;
    }
  }
  $('money').innerHTML=h;
}
$('money').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='mAdd')openMForm();
  else if(b.id==='mSet'){const v=balance();mSettle={full:true,other:'',debtor:v>0?partner():me};renderMoney()}
  else if(b.id==='mOld'){showOld=!showOld;renderMoney()}
  else if(b.dataset.m)openMoney(b.dataset.m);
  else if(b.dataset.sv){mSettle.full=b.dataset.sv==='all';renderSettle()}
  else if(b.id==='sCancel'){mSettle=null;renderMoney()}
  else if(b.id==='sOk')doSettle();
};
$('money').oninput=e=>{if(e.target.id==='sOther')mSettle.other=e.target.value};

/* ---------- acertar contas ---------- */
function explain(){
  const o=partner(),open=money.filter(x=>!x.settleId);
  const half=open.filter(x=>x.split!=='all'),paid=k=>half.filter(x=>x.paidBy===k).reduce((s,x)=>s+x.amount,0);
  const lines=[];
  if(half.length){const a=paid(me),c=paid(o),d=Math.abs(a-c)/2;
    lines.push(t('Nas despesas a meias, {a} pagou {x} e {b} pagou {y}.',{a:esc(nm(me)),x:eur(a),b:esc(nm(o)),y:eur(c)}));
    if(d>=1)lines.push(t('{name} deve metade da diferença: {v}.',{name:esc(nm(a>c?o:me)),v:eur(d)}));}
  for(const k of [o,me]){const v=open.filter(x=>x.split==='all'&&x.paidBy!==k).reduce((s,x)=>s+x.amount,0);if(v)lines.push(t('{name} deve tudo em {v} de despesas.',{name:esc(nm(k)),v:eur(v)}))}
  for(const p of settles.filter(p=>!p.settleId&&!p.full))lines.push(t('{a} já pagou {v}.',{a:esc(nm(p.from)),v:eur(p.amount)}));
  return lines.join('<br>');
}
function renderSettle(){
  const b=balance(),o=partner(),debt=Math.abs(b),from=b>0?o:me,to=b>0?me:o;
  const title=from===me?t('Pagas {v} a {name}',{v:eur(debt),name:esc(nm(o))}):t('{name} paga-te {v}',{v:eur(debt),name:esc(nm(o))});
  $('money').innerHTML=`<section class="hcard msettle"><p class="mbig"><span class="dot ${from}"></span>${title}</p>
    <p class="lb">${t('Quanto foi pago')}</p><div class="seg" role="group"><button type="button" data-sv="all" aria-pressed="${mSettle.full}">${t('Tudo, {v}',{v:eur(debt)})}</button><button type="button" data-sv="part" aria-pressed="${!mSettle.full}">${t('Outro valor')}</button>
    ${mSettle.full?'':`<input id="sOther" class="tmi" inputmode="decimal" placeholder="0,00" value="${esc(mSettle.other)}" aria-label="${t('Outro valor')}">`}</div>
    <p class="hint">${t(mSettle.full?'As despesas até hoje passam para "Acertos anteriores" e o saldo volta a zero.':'O resto fica em dívida.')}</p>
    <button class="cta" id="sOk">${t('Registar pagamento')}</button><button class="close" id="sCancel">${t('Cancelar')}</button></section>
    <section class="hcard"><p class="hglb">${t('Como se chega a {v}',{v:eur(debt)})}</p><p class="mexp">${explain()}</p></section>`;
  $('money').dataset.from=from;$('money').dataset.to=to;
}
async function doSettle(){
  if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  const b=balance(),debt=Math.round(Math.abs(b)),from=b>0?partner():me,to=b>0?me:partner();
  const amount=mSettle.full?debt:parseEur(mSettle.other);
  if(!mSettle.full&&(amount<1||amount>=debt)){toast(t(amount>=debt?'Para pagar tudo, escolhe "Tudo".':'Escreve quanto foi pago'));return}
  const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={from,to,amount,full:mSettle.full,createdAt:Date.now(),createdBy:me,settleId:mSettle.full?id:''};
  const closed=mSettle.full?[...money.filter(x=>!x.settleId).map(x=>['money',x]),...settles.filter(p=>!p.settleId).map(p=>['settles',p])]:[];
  settles.push({id,...doc});for(const[,x]of closed)x.settleId=id;
  mSettle=null;markFirst();render();
  try{const bt=fs.batch();bt.set(db.doc('settles/'+id),doc);for(const[c,x]of closed)bt.update(db.doc(c+'/'+x.id),{settleId:id});await bt.commit()}
  catch(e){toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.'));return}
  toast(t('Pagamento registado'),async()=>{
    settles=settles.filter(p=>p.id!==id);for(const[,x]of closed)x.settleId='';render();
    const bt=fs.batch();for(const[c,x]of closed)bt.update(db.doc(c+'/'+x.id),{settleId:''});bt.delete(db.doc('settles/'+id));bt.commit().catch(()=>{});
  });
}

/* ---------- nova despesa ---------- */
function drawMForm(){
  const o=partner();if(!o)return;
  if(mPaid!==me&&mPaid!==o)mPaid=me;
  $('mPaid').innerHTML=seg('mp',whoDots(),mPaid);
  $('mSplit').innerHTML=seg('ms',[['half',t('A meias')],['all',t('{name} deve tudo',{name:esc(nm(mPaid===me?o:me))})]],mSplit);
  const c=parseEur($('mAmt').value),owe=mSplit==='all'?c:c/2;
  $('mHint').innerHTML=c>0?(mPaid===me?t('{name} fica a dever-te <b>{v}</b> desta despesa.',{name:esc(nm(o)),v:eur(owe)}):t('Ficas a dever <b>{v}</b> a {name} desta despesa.',{name:esc(nm(o)),v:eur(owe)})):'';
  $('mHint').hidden=!(c>0);
}
function openMForm(){mPaid=me;mSplit='half';$('mIn').value='';$('mAmt').value='';$('mForm').hidden=false;drawMForm();$('mIn').focus();window.scrollTo(0,0)}
function closeMForm(){$('mForm').hidden=true;document.activeElement.blur()}
$('mPaid').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;mPaid=b.dataset.v;drawMForm()};
$('mSplit').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;mSplit=b.dataset.v;drawMForm()};
$('mAmt').oninput=drawMForm;
$('mClose').onclick=closeMForm;
$('mForm').onsubmit=e=>{
  e.preventDefault();const title=$('mIn').value.trim(),amount=parseEur($('mAmt').value);
  if(!title){toast(t('Escreve o que foi'));$('mIn').focus();return}
  if(amount<1||amount>1e7){toast(t('Escreve quanto custou'));$('mAmt').focus();return}
  if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={title,amount,paidBy:mPaid,split:mSplit,createdAt:Date.now(),createdBy:me,settleId:''};
  money.push({id,...doc});markFirst();db.doc('money/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));
  closeMForm();render();
  toast(t('Adicionado: {t}',{t:title}),()=>{money=money.filter(x=>x.id!==id);render();db.doc('money/'+id).delete()});
};

/* ---------- editar (painel) ---------- */
function openMoney(id){
  const x=money.find(v=>v.id===id);if(!x||x.settleId)return;
  openSheet({kind:'money',id,title:x.title,amount:(x.amount/100).toFixed(2).replace('.',LANG==='en'?'.':','),paidBy:x.paidBy,split:x.split});
}
function moneySheet(s){
  const o=partner();
  return `<div class="f"><span class="lb">${t('Quanto')}</span><input id="shAmt" inputmode="decimal" value="${esc(s.amount)}" aria-label="${t('Quanto')}"></div>`
    +`<div class="f"><span class="lb">${t('Quem pagou')}</span>${seg('paidBy',whoDots(),s.paidBy)}</div>`
    +`<div class="f"><span class="lb">${t('Como dividir')}</span>${seg('split',[['half',t('A meias')],['all',t('{name} deve tudo',{name:esc(nm(s.paidBy===me?o:me))})]],s.split)}</div>`;
}

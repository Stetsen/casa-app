// Rembit · compras
// Separador Compras: lista partilhada em duas secções ("Na próxima saída" e "Compra da semana").
// Quem está na loja toca no círculo quando põe a coisa no cesto. O que foi comprado esconde-se e sai da lista à meia-noite.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

let shop=[],showBought=false,cWhen='week',cHint='';
const SHOP_WHEN=[['week',t('Compra da semana')],['next',t('Na próxima saída')]];
const DEFAULT_SQ=['Leite','Pão','Ovos','Papel higiénico','Detergente','Fruta'].map(x=>t(x));
const norm=s=>String(s||'').trim().toLowerCase();
const base=s=>String(s||'').trim().replace(/\s*x\s*\d+$/i,'');   // "Leite x2" conta como Leite
const sod=()=>new Date().setHours(0,0,0,0);

// "Costumas comprar": o mais comprado nos últimos 60 dias, completado com as sugestões iniciais
function shopQuick(){
  const cut=Date.now()-60*864e5,count={},label={};
  for(const x of shop)if(x.bought&&x.boughtAt>cut){const k=norm(base(x.title));count[k]=(count[k]||0)+1;label[k]=label[k]||base(x.title)}
  const top=Object.keys(count).sort((a,b)=>count[b]-count[a]).map(k=>label[k]);
  for(const d of DEFAULT_SQ)if(!top.some(x=>norm(x)===norm(d)))top.push(d);
  return top.slice(0,8);
}
// secção onde esta coisa foi da última vez
function lastShop(title){const k=norm(title);return shop.filter(x=>norm(x.title)===k).sort((a,b)=>b.createdAt-a.createdAt)[0]||null}

function shopRow(x){
  const by=x.bought?`<small>${x.boughtBy===me?t('Comprado por ti'):x.boughtBy&&NAMES[x.boughtBy]?t('Comprado por {name}',{name:esc(NAMES[x.boughtBy])}):t('Comprado')}</small>`:'';
  return `<li class="it sh${x.bought?' done':''}"><button class="tick" data-buy="${esc(x.id)}" aria-label="${x.bought?t('Desmarcar'):t('Comprado')}: ${esc(x.title)}"><span></span></button><button class="open" data-shop="${esc(x.id)}"><span class="t">${esc(x.title)}</span></button>${by}</li>`;
}
function renderShop(){
  const open=shop.filter(x=>!x.bought).sort((a,b)=>a.createdAt-b.createdAt);
  const today=shop.filter(x=>x.bought&&x.boughtAt>=sod()).sort((a,b)=>a.boughtAt-b.boughtAt);
  let h='';
  if(!open.length)h+=`<div class="empty" style="margin-top:16px">${t('Não falta nada.')}</div>`;
  for(const[w,label]of [['next',t('Na próxima saída')],['week',t('Compra da semana')]]){
    const g=open.filter(x=>(x.when||'week')===w);if(!g.length)continue;
    h+=`<h2>${label}<span>${g.length}</span></h2><ul class="list">${g.map(shopRow).join('')}</ul>`;
  }
  if(today.length){
    h+=`<button class="more" id="tgBought" aria-expanded="${showBought}">${t(showBought?'Esconder comprados hoje ({n})':'Ver comprados hoje ({n})',{n:today.length})}</button>`;
    if(showBought)h+=`<ul class="list" style="margin-top:8px">${today.map(shopRow).join('')}</ul><p class="hint">${t('Saem da lista à meia-noite.')}</p>`;
  }
  $('shop').innerHTML=h;
  $('kick').textContent=(HOUSE.name||'').trim()||'Rembit';
  $('sub').textContent=open.length?t('{n} por comprar',{n:open.length}):t('Tudo comprado');
}
$('shop').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='tgBought'){showBought=!showBought;renderShop()}
  else if(b.dataset.buy)toggleBought(b.dataset.buy);
  else if(b.dataset.shop)openShop(b.dataset.shop);
};
function toggleBought(id){
  const x=shop.find(i=>i.id===id);if(!x)return;
  const unbuy=()=>{const was=urgentEmpty();patch('shop',id,{bought:false,boughtAt:0,boughtBy:null});ensureShopTask(was)};
  if(x.bought)unbuy();
  else{patch('shop',id,{bought:true,boughtAt:Date.now(),boughtBy:me});closeShopTask(true);markFirst();toast(t('Comprado: {t}',{t:x.title}),unbuy)}
}

/* ---------- tarefa automática "Comprar o que faz falta" ----------
   Quando "Na próxima saída" passa de vazio a ter alguma coisa, cria uma tarefa para hoje, para qualquer um.
   Fecha-se sozinha quando se compra o último urgente (feita por quem comprou); se os urgentes forem apagados
   ou passarem para a compra da semana, a tarefa é apagada. Só há uma em aberto de cada vez. */
const urgentEmpty=()=>!shop.some(x=>!x.bought&&x.when==='next');
const openShopTask=()=>items.find(i=>i.auto==='shop'&&!i.done);
function ensureShopTask(wasEmpty){
  if(!wasEmpty||urgentEmpty()||openShopTask()||!db)return;
  const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={title:t('Comprar o que faz falta'),due:todayK(),w:'today',part:'',owner:'',done:false,doneAt:0,createdAt:Date.now(),createdBy:me,auto:'shop'};
  items.push({id,...doc});db.doc('items/'+id).set(doc).catch(()=>{});render();
}
function closeShopTask(bought){
  if(!urgentEmpty())return;
  const x=openShopTask();if(!x)return;
  if(bought)patch('items',x.id,{done:true,doneAt:Date.now(),doneBy:me});
  else{items=items.filter(i=>i.id!==x.id);db.doc('items/'+x.id).delete().catch(()=>{});render()}
}

/* ---------- adicionar ---------- */
function drawShopAdd(){
  $('cQuick').innerHTML=shopQuick().map(q=>`<button type="button" data-q="${esc(q)}" aria-pressed="${norm(q)===norm($('cIn').value)}">${esc(q)}</button>`).join('');
  $('cWhen').innerHTML=seg('cw',SHOP_WHEN,cWhen);
  $('cHint').textContent=cHint;$('cHint').hidden=!cHint;
}
function pickShop(title){
  const x=title.trim()?lastShop(title):null;
  if(x){cWhen=x.when||'week';cHint=t('Como da última vez: {s}',{s:x.when==='next'?t('na próxima saída'):t('na compra da semana')})}
  else cHint='';
}
$('cQuick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;
  if(norm($('cIn').value)===norm(b.dataset.q)){$('cIn').value='';cHint=''}else{$('cIn').value=b.dataset.q;pickShop(b.dataset.q)}
  drawShopAdd()};
$('cWhen').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;cWhen=b.dataset.v;cHint='';drawShopAdd()};
$('cIn').oninput=()=>{for(const b of $('cQuick').children)b.setAttribute('aria-pressed',norm(b.dataset.q)===norm($('cIn').value));if(cHint){cHint='';drawShopAdd()}};
function resetShopAdd(){cWhen='week';cHint='';drawShopAdd()}
$('cForm').onsubmit=e=>{
  e.preventDefault();const title=$('cIn').value.trim();
  if(!title){toast(t('Escreve ou escolhe o que falta'));$('cIn').focus();return}
  if(!db){toast(t('Ainda a ligar… tenta daqui a uns segundos.'));return}
  const dup=shop.find(x=>!x.bought&&norm(x.title)===norm(title));
  if(dup){toast(t(dup.when==='next'?'{t} já está na lista, na próxima saída.':'{t} já está na lista, na compra da semana.',{t:dup.title}));return}
  const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const doc={title,when:cWhen,bought:false,boughtAt:0,boughtBy:null,createdAt:Date.now(),createdBy:me};
  const was=urgentEmpty();
  shop.push({id,...doc});ensureShopTask(was);markFirst();db.doc('shop/'+id).set(doc).catch(()=>toast(t('Não deu para guardar. Verifica a ligação e tenta outra vez.')));
  $('cIn').value='';resetShopAdd();$('cForm').classList.add('min');document.activeElement.blur();render();
  toast(t('Adicionado: {t}',{t:title}),()=>{shop=shop.filter(x=>x.id!==id);closeShopTask(false);render();db.doc('shop/'+id).delete()});
};

/* ---------- editar (painel) ---------- */
function openShop(id){
  const x=shop.find(v=>v.id===id);if(!x)return;
  openSheet({kind:'shop',id,title:x.title,when:x.when||'week'});
}

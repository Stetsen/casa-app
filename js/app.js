// Rembit · app
// Navegação entre separadores e arranque.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- navegação ---------- */
function setView(v){
  view=v;document.body.classList.toggle('wk',v==='week');
  for(const[id,k]of [['tbH','hub'],['tbT','tasks'],['tbW','week'],['tbC','shop'],['tbM','money']]){if(v===k)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current')}
  $('vHub').hidden=v!=='hub';$('vTasks').hidden=v!=='tasks';$('vWeek').hidden=v!=='week';$('vShop').hidden=v!=='shop';$('vMoney').hidden=v!=='money';$('wnav').hidden=true;
  if(v==='week')resetAgenda();
  syncTop();
  $('h1').textContent=v==='hub'?t('Hoje'):v==='tasks'?t('Tarefas'):v==='shop'?t('Compras'):v==='money'?t('Contas'):t('Agenda');
  if(v==='money'){mSettle=null;showOld=false;$('mForm').hidden=true}
  if(v==='shop')showBought=false;
  render();window.scrollTo(0,0);
}
// botão para voltar ao início da Agenda, depois de descer um ecrã
function syncTop(){$('toTop').hidden=!(view==='week'&&window.scrollY>window.innerHeight*.8)}
window.addEventListener('scroll',syncTop,{passive:true});
$('toTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
$('tbH').onclick=()=>setView('hub');$('tbM').onclick=()=>setView('money');$('tbT').onclick=()=>setView('tasks');$('tbC').onclick=()=>setView('shop');$('tbW').onclick=()=>setView('week');
$('wPrev').onclick=()=>{weekOff--;drawAdd();render()};$('wNext').onclick=()=>{weekOff++;drawAdd();render()};$('wNow').onclick=()=>{weekOff=0;drawAdd();render()};

/* ---------- formulários de adicionar ---------- */
function drawAdd(){
  $('tDay').innerHTML=seg('td',WHEN.slice(0,3),tDay)+(tDay==='date'?wdSeg('wd',tDate):'');
  $('tPart').innerHTML=seg('tp',PARTS_OPT,tPart);
  if(tWho&&!who2().some(o=>o[0]===tWho))tWho='';
  $('tWho').innerHTML=seg('tw',whoDots(),tWho);
  // aviso ao par: só se a tarefa é para o outro e ele não desligou os avisos
  const warn=tWho&&tWho!==me&&(HOUSE.pnotify||{})[tWho]!==false;
  $('tWhoHint').textContent=warn?t('{name} recebe um aviso.',{name:NAMES[tWho]||t('O teu par')}):'';$('tWhoHint').hidden=!warn;
  drawEForm();
}

renderQuick();renderEQuick();drawAdd();
drawShopAdd();
for(const f of [$('tForm'),$('eForm'),$('cForm')]){
  f.addEventListener('focusin',e=>{if(e.target.matches('.top input'))f.classList.remove('min')});
  f.addEventListener('click',e=>{if(e.target.closest('[data-open]')){f.classList.remove('min');f.querySelector('.top input').focus()}else if(e.target.closest('[data-close]')){f.classList.add('min');f.querySelector('.top input').value='';syncQuick();syncEQ();if(f.id==='eForm')resetEForm();if(f.id==='cForm')resetShopAdd();document.activeElement.blur()}});
}

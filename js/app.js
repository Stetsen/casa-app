// Rembit · app
// Navegação entre separadores e arranque.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- navegação ---------- */
// Um separador = uma linha: botão, secção, título, como desenhar e o que limpar ao entrar.
// Para um módulo novo, junta aqui uma linha (e o botão e a secção no index.html).
const VIEWS={
  hub:  {tab:'tbH',sec:'vHub',  title:'Hoje',   draw:()=>renderHub()},
  tasks:{tab:'tbT',sec:'vTasks',title:'Tarefas',draw:()=>{$('kick').textContent=(HOUSE.name||'').trim()||'Rembit';renderTasks()}},
  week: {tab:'tbW',sec:'vWeek', title:'Agenda', draw:()=>renderWeek(),   enter:()=>resetAgenda()},
  shop: {tab:'tbC',sec:'vShop', title:'Compras',draw:()=>renderShop(),   enter:()=>{showBought=false}},
  money:{tab:'tbM',sec:'vMoney',title:'Contas', draw:()=>renderMoney(),  enter:()=>{mSettle=null;showOld=false;$('mForm').hidden=true}},
};
// desenha o separador aberto (chamado sempre que os dados mudam)
function render(){if(db)VIEWS[view].draw()}
function setView(v){
  view=v;document.body.classList.toggle('wk',v==='week');
  for(const[k,x]of Object.entries(VIEWS)){
    $(x.sec).hidden=k!==v;
    if(k===v)$(x.tab).setAttribute('aria-current','page');else $(x.tab).removeAttribute('aria-current');
  }
  $('h1').textContent=t(VIEWS[v].title);
  if(VIEWS[v].enter)VIEWS[v].enter();
  syncTop();render();window.scrollTo(0,0);
}
for(const[k,x]of Object.entries(VIEWS))$(x.tab).onclick=()=>setView(k);
// botão para voltar ao início da Agenda, depois de descer um ecrã
function syncTop(){$('toTop').hidden=!(view==='week'&&window.scrollY>window.innerHeight*.8)}
window.addEventListener('scroll',syncTop,{passive:true});
$('toTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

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

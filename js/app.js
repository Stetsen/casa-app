// Rembit · app
// Navegação entre separadores e arranque.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- navegação ---------- */
function setView(v){
  view=v;document.body.classList.toggle('wk',v==='week');
  $('tbT').toggleAttribute('aria-current',v==='tasks');$('tbW').toggleAttribute('aria-current',v==='week');
  if(v==='tasks')$('tbT').setAttribute('aria-current','page');else $('tbW').setAttribute('aria-current','page');
  $('vTasks').hidden=v!=='tasks';$('vWeek').hidden=v!=='week';$('wnav').hidden=true;
  if(v==='week')resetAgenda();
  syncTop();
  $('h1').textContent=v==='tasks'?t('Tarefas'):t('Agenda');
  render();window.scrollTo(0,0);
}
// botão para voltar ao início da Agenda, depois de descer um ecrã
function syncTop(){$('toTop').hidden=!(view==='week'&&window.scrollY>window.innerHeight*.8)}
window.addEventListener('scroll',syncTop,{passive:true});
$('toTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
$('tbT').onclick=()=>setView('tasks');$('tbW').onclick=()=>setView('week');
$('wPrev').onclick=()=>{weekOff--;drawAdd();render()};$('wNext').onclick=()=>{weekOff++;drawAdd();render()};$('wNow').onclick=()=>{weekOff=0;drawAdd();render()};

/* ---------- formulários de adicionar ---------- */
function drawAdd(){
  $('tDay').innerHTML=seg('td',WHEN.slice(0,3),tDay)+(tDay==='date'?wdSeg('wd',tDate):'');
  $('tPart').innerHTML=seg('tp',PARTS,tPart);
  drawEForm();
}

renderQuick();renderEQuick();drawAdd();
for(const f of [$('tForm'),$('eForm')]){
  f.addEventListener('focusin',e=>{if(e.target.matches('.top input'))f.classList.remove('min')});
  f.addEventListener('click',e=>{if(e.target.closest('[data-open]')){f.classList.remove('min');f.querySelector('.top input').focus()}else if(e.target.closest('[data-close]')){f.classList.add('min');f.querySelector('.top input').value='';syncQuick();syncEQ();if(f.id==='eForm')resetEForm();document.activeElement.blur()}});
}

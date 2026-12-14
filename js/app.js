// Rembit · app
// Navegação entre separadores e arranque.
// Carregado como script normal: partilha variáveis com os outros ficheiros, pela ordem em index.html.

/* ---------- navegação ---------- */
function setView(v){
  view=v;document.body.classList.toggle('wk',v==='week');
  $('tbT').toggleAttribute('aria-current',v==='tasks');$('tbW').toggleAttribute('aria-current',v==='week');
  if(v==='tasks')$('tbT').setAttribute('aria-current','page');else $('tbW').setAttribute('aria-current','page');
  $('vTasks').hidden=v!=='tasks';$('vWeek').hidden=v!=='week';$('wnav').hidden=v!=='week';
  $('h1').textContent=v==='tasks'?'Tarefas':'Semana';
  render();window.scrollTo(0,0);
}
$('tbT').onclick=()=>setView('tasks');$('tbW').onclick=()=>setView('week');
$('wPrev').onclick=()=>{weekOff--;drawAdd();render()};$('wNext').onclick=()=>{weekOff++;drawAdd();render()};$('wNow').onclick=()=>{weekOff=0;drawAdd();render()};

/* ---------- formulários de adicionar ---------- */
function drawAdd(){
  $('tDay').innerHTML=seg('td',[['today','Hoje'],['tomorrow','Amanhã'],['date','Outro dia']],tDay)+(tDay==='date'?wdSeg('wd',tDate):'');
  $('tPart').innerHTML=seg('tp',PARTS,tPart);
  const m=monday(weekOff);
  const eo=evWhoOpts();if(eo.length&&!eo.some(o=>o[0]===eWho))eWho=eo[0][0];
  $('eWhoC').innerHTML=seg('ew',eo,eWho);
  $('eDaysC').innerHTML=seg('days',DN.map((d,i)=>[String(i),eRep?d:`${d}<small>${addDays(m,i).getDate()}</small>`]),eDays.map(String),true)+`<label class="chk"><input type="checkbox" id="eRep"${eRep?' checked':''}>Repetir todas as semanas</label>`;
  $('ePartC').innerHTML=seg('ep',EPARTS,ePart);
}

renderQuick();renderEQuick();drawAdd();
for(const f of [$('tForm'),$('eForm')]){
  f.addEventListener('focusin',e=>{if(e.target.matches('.top input'))f.classList.remove('min')});
  f.addEventListener('click',e=>{if(e.target.closest('[data-open]')){f.classList.remove('min');f.querySelector('.top input').focus()}else if(e.target.closest('[data-close]')){f.classList.add('min');f.querySelector('.top input').value='';syncQuick();syncEQ();document.activeElement.blur()}});
}

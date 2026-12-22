
(function initSearch() {
 const search=document.getElementById('daily-search'), request=document.getElementById('request-form');
 if(!search||!request)return;
 const from=search.elements.from, to=search.elements.to, button=search.querySelector('button');
 const result=document.getElementById('daily-search-result');
 const mode=document.body.classList.contains('daily-home')?'daily':'organization';
 const cards=[...document.querySelectorAll('#cards .card')].map(card=>({card,id:card.id.split('-').pop()})).filter(x=>/^\d+$/.test(x.id));
 if(!cards.length){const root=document.querySelector('#cards');if(root){const observer=new MutationObserver(()=>{if(root.querySelector('.card')){observer.disconnect();initSearch()}});observer.observe(root,{childList:true})}return;}
 const badges=cards.map(({card})=>{
  const p=document.createElement('p');p.className='daily-date-status';p.hidden=true;
  card.querySelector('.card-body').prepend(p);return p;
 });
 const day=86400000;
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Minsk',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 from.min=today;
 let controller=null;
 const minTo=()=>{const t=Date.parse((from.value||today)+'T00:00:00Z');to.min=new Date(t+day).toISOString().slice(0,10)};
 let lastResults=null;
 function renderMatches(){
  if(!lastResults)return;
  const visible=lastResults.filter((_,i)=>!cards[i].card.hidden);
  if(!visible.length){result.textContent='По выбранным фильтрам ничего не найдено.';document.getElementById('daily-catalog-result').textContent='';return}
  const free=visible.filter(s=>s==='no_conflict').length, unknown=visible.filter(s=>s==='unknown').length;
  result.textContent=free?'Свободно по календарю: '+free+(unknown?' · Наличие уточняется: '+unknown:'')+'.':unknown?'Свободных по календарю не найдено. Для '+unknown+' квартир наличие уточняется.':'На эти даты квартиры заняты. Попробуйте другие даты.';
  document.getElementById('daily-catalog-result').textContent=result.textContent;
 }
 document.addEventListener('catalog-filters-change',renderMatches);
 const clear=()=>{
  lastResults=null;
  controller?.abort();controller=null;button.disabled=false;
  to.setCustomValidity('');minTo();result.textContent='';
  document.getElementById('daily-catalog-result').textContent='';
  cards.forEach(({card},i)=>{delete card.dataset.dailyOccupied;badges[i].hidden=true});
 };
 for(const el of [from,to])el.addEventListener('input',clear);
 function selectDates(start,end) {
  request.elements.arrival.value=start;request.elements.departure.value=end;
  for(const name of ['arrival','departure'])request.elements[name].dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelectorAll('.catalog-mode-buttons a').forEach(link=>{const target=new URL(link.href);target.searchParams.set('from',start);target.searchParams.set('to',end);link.href=target.pathname+target.search;});
  document.querySelectorAll('#cards a[href^="/apartments/"]').forEach(link=>{
   const u=new URL(link.href);u.searchParams.set('mode',mode);
   u.searchParams.set('from',start);u.searchParams.set('to',end);
   link.href=u.pathname+u.search+u.hash;
  });
 }
 async function run(scroll) {
  clear();
  const start=from.value,end=to.value;
  if(start&&end&&end<=start){to.setCustomValidity('Дата выезда должна быть позже даты заезда.');search.reportValidity();return}
  if(!search.reportValidity())return;
  const nights=(Date.parse(end)-Date.parse(start))/day;
  if(nights>90){to.setCustomValidity('Выберите не больше 90 ночей.');search.reportValidity();return}
  selectDates(start,end);
  const u=new URL(location.href);u.searchParams.set('from',start);u.searchParams.set('to',end);
  try{history.replaceState(null,'',u)}catch{}
  const attempt=new AbortController();controller=attempt;button.disabled=true;
  const timer=setTimeout(()=>attempt.abort(),8000);
  result.textContent='Проверяем квартиры на выбранные даты…';
  if(scroll)document.getElementById('apartments').scrollIntoView({block:'start'});
  const results=await Promise.all(cards.map(async ({id})=>{
   try{
    const query=new URLSearchParams({apartment:id,arrival:start,departure:end});
    const response=await fetch('/api/availability?'+query,{cache:'no-store',signal:attempt.signal});
    if(!response.ok)return 'unknown';
    const {status}=await response.json();return status==='no_conflict'||status==='occupied'?status:'unknown';
   }catch{return 'unknown'}
  }));
  clearTimeout(timer);
  if(controller!==attempt)return;
  controller=null;button.disabled=false;
  cards.forEach(({card},i)=>{
   const state=results[i], badge=badges[i];
   if(state==='occupied'){card.dataset.dailyOccupied='1';badge.hidden=true;return}
   badge.hidden=false;
   badge.textContent=state==='no_conflict'?'По календарю свободно':'Наличие уточняется';
  });
  lastResults=results;renderMatches();
 }
 search.addEventListener('submit',event=>{event.preventDefault();run(true)});
 const params=new URLSearchParams(location.search);
 for(const [name,input] of [['from',from],['to',to]]){
  const v=params.get(name);
  if(/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&v>=today)input.value=v;
 }
 minTo();
 if(from.value&&to.value)run(false);
})();

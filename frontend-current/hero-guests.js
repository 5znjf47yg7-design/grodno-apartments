(()=>{
 const search=document.querySelector('#daily-search'), request=document.querySelector('#request-form');
 if(!search||!request)return;
 {const heading=document.querySelector('.hero-copy h1 span');if(heading&&heading.textContent.trim()==='Квартиры в Гродно')heading.textContent='Квартиры и дома в Гродно'}
 const button=search.querySelector('button[type=submit]');if(!button)return;
 function createField(name,title,max){const label=document.createElement('label');label.className='hero-number-field';label.textContent=title;const field=document.createElement('input');field.type='number';field.name=name;field.min='1';field.max=String(max);field.step='1';field.inputMode='numeric';field.autocomplete='off';label.append(field);button.before(label);return field}
 const guests=createField('guests','Укажите количество гостей',30),beds=createField('beds','Количество кроватей',30);
 const modeLinks=()=>document.querySelectorAll('.catalog-mode-buttons a');
 let active=null;
 const value=field=>Number.isInteger(field.valueAsNumber)&&field.valueAsNumber>=1&&field.valueAsNumber<=30?String(field.valueAsNumber):'';
 function remember(){for(const link of modeLinks()){const u=new URL(link.href);for(const field of [guests,beds]){const n=value(field);if(n)u.searchParams.set(field.name,n);else u.searchParams.delete(field.name)}link.href=u.pathname+u.search+u.hash}}
 function applyFilters(){
   if(!active)return;
   for(const name of ['guests','beds']){
     const select=document.querySelector('#catalog-filters select[name='+name+']');if(!select||select.options.length<2)continue;
     const n=active[name];if(n&&![...select.options].some(o=>o.value===n))select.add(new Option((name==='guests'?'Гостей':'Кроватей')+' · от '+n,n));
     if(select.value!==n){select.value=n;select.dispatchEvent(new Event('change',{bubbles:true}))}
   }
 }
 function transfer(){
   const n=value(guests),target=request.elements.guests;
   if(n&&target&&target.value!==n){target.value=n;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}))}
   active={guests:n,beds:value(beds)};applyFilters();remember()
 }
 for(const name of ['guests','beds']){const filter=document.querySelector('#catalog-filters select[name='+name+']');if(filter)new MutationObserver(applyFilters).observe(filter,{childList:true})}
 for(const field of [guests,beds])field.addEventListener('input',()=>{field.setCustomValidity('');remember()});
 search.addEventListener('submit',event=>{
   if(!value(guests)){event.preventDefault();event.stopImmediatePropagation();guests.setCustomValidity('Укажите количество гостей от 1 до 30');guests.reportValidity();return}
   transfer();const u=new URL(location.href);for(const field of [guests,beds]){const n=value(field);if(n)u.searchParams.set(field.name,n);else u.searchParams.delete(field.name)}try{history.replaceState(null,'',u)}catch{}
 },true);
 const params=new URLSearchParams(location.search);
 for(const field of [guests,beds]){const initial=params.get(field.name);if(/^\d+$/.test(initial||'')&&Number(initial)>=1&&Number(initial)<=30)field.value=initial}
 if(value(guests)||value(beds))transfer()
})();
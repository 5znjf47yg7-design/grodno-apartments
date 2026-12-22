(() => {
  const cases={Гродно:'Гродно',Брест:'Бресте',Витебск:'Витебске',Гомель:'Гомеле',Минск:'Минске',Могилёв:'Могилёве'};
  const unique=xs=>[...new Set(xs.filter(Boolean))];
  const replace=(select,items,current)=>{
    select.replaceChildren(...items.map(([value,label])=>new Option(label,value)));
    if(items.some(([value])=>value===current))select.value=current;
  };
  window.mountCatalogFilters=(items,{cities=[],districts=[],home='Гродно'}={})=>{
    const bar=document.querySelector('#catalog-filters');
    if(!bar)return;
    const controls=Object.fromEntries([...bar.querySelectorAll('select')].map(x=>[x.name,x]));
    const {city,type,guests,beds,district}=controls;
    const status=bar.querySelector('[role=status]');
    const intro=document.querySelector('#apartments .catalog-intro');
    const title=document.querySelector('.catalog-title span');
    const knownCities=unique([home,...cities,...items.map(x=>x.city),...Object.keys(cases)]);
    const housing=f=>['дом','house'].includes(String(f.propertyType||f.kind||f.type||'').trim().toLowerCase())?'house':'apartment';
    const limits=(select,field,label,minOptions)=>{
      const upper=Math.min(50,Math.max(minOptions,...items.map(f=>Number(f[field])||0)));
      replace(select,[['',label],...Array.from({length:upper},(_,i)=>[String(i+1),label+' · от '+(i+1)])],'');
    };
    replace(city,knownCities.map(x=>[x,x]),home);
    limits(guests,'guests','Гостей',6);
    limits(beds,'beds','Кроватей',3);
    const refreshDistrict=()=>{
      const values=unique([...(city.value==='Гродно'?districts:[]),...items.filter(f=>f.city===city.value).map(f=>f.district)]).filter(x=>x!=='За городом');if(city.value==='Гродно'||items.some(f=>f.city===city.value&&f.district==='За городом'))values.push('За городом');
      replace(district,[['','Расположение'],...values.map(x=>[x,x])],'');
    };
    const refresh=()=>{
      let count=0;
      for(const f of items){
        const show=f.city===city.value&&(!type.value||housing(f)===type.value)&&(!guests.value||Number(f.guests)>=Number(guests.value))&&(!beds.value||Number(f.beds)>=Number(beds.value))&&(!district.value||f.district===district.value);
        f.card.hidden=!show;
        if(show)count++;
      }
      if(title)title.textContent=Object.hasOwn(cases,city.value)?'в '+cases[city.value]:'· '+city.value;
      if(intro)intro.hidden=!count;
      status.textContent=count?'':type.value==='house'&&!items.some(f=>f.city===city.value&&housing(f)==='house')?'В этом городе пока нет домов.':'По выбранным фильтрам ничего не найдено.';
      document.dispatchEvent(new Event('catalog-filters-change'));
    };
    city.addEventListener('change',()=>{refreshDistrict();refresh()});
    for(const select of [type,guests,beds,district])select.addEventListener('change',refresh);
    refreshDistrict();refresh();bar.hidden=false;
  };
})();

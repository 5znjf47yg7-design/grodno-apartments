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
    limits(guests,'guests','Кол. гостей',6);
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
    // Keep select values and change events as the single source of truth.
    // Present a styled, keyboard-operable listbox above the scrolling row.
    const triggers=new Map();
    const popup=document.createElement('div');
    popup.id='catalog-filter-popup';popup.className='catalog-filter-popup';popup.setAttribute('role','listbox');popup.hidden=true;
    document.body.append(popup);
    let active=null;
    const labelOf=select=>select.getAttribute('aria-label')||select.name;
    const sync=()=>{
      for(const [select,button] of triggers){
        const label=select.selectedOptions[0]?.textContent||labelOf(select);
        button.firstElementChild.textContent=label;
        button.setAttribute('aria-label',labelOf(select)+': '+label);
      }
    };
    const close=(returnFocus=false)=>{
      if(!active)return;
      const button=triggers.get(active);active=null;popup.hidden=true;
      button.setAttribute('aria-expanded','false');
      if(returnFocus)button.focus({preventScroll:true});
    };
    const position=()=>{
      if(!active)return;
      const r=triggers.get(active).getBoundingClientRect();
      popup.style.minWidth=Math.min(window.innerWidth-16,Math.max(r.width,132))+'px';
      popup.style.maxWidth=Math.max(0,window.innerWidth-16)+'px';
      popup.style.maxHeight='min(260px, 55vh)';
      const w=popup.offsetWidth,h=popup.offsetHeight;
      popup.style.left=Math.max(8,Math.min(r.left,window.innerWidth-w-8))+'px';
      popup.style.top=Math.round(r.bottom+h+12>window.innerHeight&&r.top>h+8?r.top-h-6:r.bottom+6)+'px';
    };
    const open=select=>{
      if(active===select){close(true);return;}
      close();active=select;const button=triggers.get(select);
      popup.setAttribute('aria-label',labelOf(select));popup.replaceChildren();
      for(const option of select.options){
        const item=document.createElement('button');item.type='button';item.setAttribute('role','option');
        item.setAttribute('aria-selected',String(option.selected));item.textContent=option.textContent;item.disabled=option.disabled;
        item.addEventListener('click',()=>{
          select.value=option.value;close(true);
          select.dispatchEvent(new Event('change',{bubbles:true}));
          sync();
        });
        popup.append(item);
      }
      button.setAttribute('aria-expanded','true');popup.hidden=false;position();
      (popup.querySelector('[aria-selected="true"]:not(:disabled)')||popup.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    };
    for(const select of Object.values(controls)){
      const button=document.createElement('button');
      button.type='button';button.className='catalog-filter-trigger';button.setAttribute('role','combobox');
      button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-controls',popup.id);button.setAttribute('aria-expanded','false');
      const text=document.createElement('span');const arrow=document.createElement('span');arrow.className='catalog-filter-arrow';arrow.setAttribute('aria-hidden','true');
      button.append(text,arrow);select.after(button);triggers.set(select,button);select.hidden=true;
      button.addEventListener('click',()=>open(select));
      button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(select)}else if(e.key==='Escape')close(true)});
      new MutationObserver(sync).observe(select,{childList:true,subtree:true});
    }
    bar.addEventListener('change',sync);sync();
    popup.addEventListener('keydown',e=>{
      const options=[...popup.querySelectorAll('button:not(:disabled)')],i=options.indexOf(document.activeElement);
      if(e.key==='Escape'){e.preventDefault();close(true)}
      else if(e.key==='Tab'){close(true)}
      else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?options.length-1:e.key==='ArrowDown'?Math.min(options.length-1,i+1):Math.max(0,i-1);options[n]?.focus()}
    });
    document.addEventListener('pointerdown',e=>{if(active&&!popup.contains(e.target)&&![...triggers.values()].some(b=>b.contains(e.target)))close()});
    document.addEventListener('scroll',e=>{if(active&&!popup.contains(e.target))close()},true);
    window.addEventListener('resize',()=>{if(active)position()});

  };
})();

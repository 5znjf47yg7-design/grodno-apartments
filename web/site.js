'use strict';
const cards=document.querySelector('#cards'), form=document.querySelector('#request-form'), gallery=document.querySelector('#gallery');
const districts=['Центр','Вишневец','Девятовка','Форты','Автовокзал','Фолюш'];
const mapAddresses={
 1:'https://yandex.by/maps/10274/grodno/house/ZkoYfgRnQUQGQFtpfXp5eXRlZg%3D%3D/',
 2:'https://yandex.by/maps/10274/grodno/house/ZkoYfgNoS0IAQFtpfXp1d35lbQ%3D%3D/',
 3:'https://yandex.by/maps/10274/grodno/house/ZkoYfgdlSE0DQFtpfXp5eHRiZQ%3D%3D/',
};
const flats=[{id:1,district:'Центр'},{id:2,district:'Вишневец'},{id:3,district:'Форты'}].map(({id:n,district})=>({id:n,district,city:'Гродно',title:'Квартира 0'+n,images:[]}));
for(const f of flats){
 const el=document.createElement('article');el.className='card';el.innerHTML='<div class="visual"><a class="cover" href="/apartments/03/" aria-label="Открыть квартиру 03"><span><b>0'+f.id+'</b>Место для фото</span></a><input type="file" id="photo-'+f.id+'" class="upload" accept="image/*" multiple><label for="photo-'+f.id+'" class="file-button">Примерить</label></div><div class="card-body"><h3><a href="/apartments/0'+f.id+'/">'+f.title+'</a></h3><p class="small">Адрес и район будут добавлены</p><div class="stats"><span>Гостей: —</span><span>Кроватей: —</span><span>Комнат: —</span><span>Площадь: — м²</span></div><div class="actions"><button type="button" class="button secondary gallery-button">Фото</button><span class="rate"><strong>от 40 BYN</strong> / чел. / сутки</span><button type="button" class="button select-flat">Выбрать</button></div></div>';
 f.card=el; cards.append(el);
 if(f.id===1){
  f.captions=['Гостиная с телевизором','Гостиная · диван у окна','Гостиная · зона отдыха','Спальня · двуспальная кровать','Спальня · шкаф','Коридор · вид на гостиную и кухню','Кухня · общий вид','Кухня · обеденная зона','Кухня · посудомоечная машина','Кухня · варочная панель','Ванная · ванна и душ','Ванная · раковина','Туалет'];
  f.images=f.captions.map((_,i)=>'apt01/'+(i+1)+'.webp');
  f.address='ул. 17 Сентября, д. 37 (Центр города)';
  f.label=f.address;
  form.elements.flat.options[f.id].textContent=f.label;
  el.id='apartment-01'; el.style.scrollMarginTop='100px'; el.querySelector('.stats').innerHTML='<span>Гостей: 4</span><span>Кроватей: 2</span><span>Комнат: 2</span><span>Площадь: 46 м²</span>';
  el.querySelector('.visual').innerHTML='<a class="cover" href="/apartments/01/" aria-label="Открыть квартиру 01"><img src="apt01/1.webp" alt="Гостиная с телевизором и горчичным креслом"></a>';

  el.querySelector('.gallery-button').textContent='13 фото';
 }
 if(f.id===2){
  f.captions=['Гостиная с телевизором и двумя диванами','Гостиная · вид от окна','Гостиная · зона отдыха','Спальня · общий вид','Спальня · шкаф и кровать','Коридор с картинами','Коридор · вход в гостиную','Кухня · общий вид','Кухня · рабочая зона','Кухня · обеденный стол','Кухня · посуда и посудомоечная машина','Ванная комната','Туалет'];
  f.images=f.captions.map((_,i)=>'apt02/'+(i+1)+'.webp');
  f.address='ул. Кабяка, д. 10/4 (район Тринити)';
  f.label=f.address;
  form.elements.flat.options[f.id].textContent=f.label;
  el.id='apartment-02'; el.style.scrollMarginTop='100px'; el.querySelector('.stats').innerHTML='<span>Гостей: 6</span><span>Кроватей: 3</span><span>Комнат: 2</span><span>Площадь: 56 м²</span>';
  el.querySelector('.visual').innerHTML='<a class="cover" href="/apartments/02/" aria-label="Открыть квартиру 02"><img src="apt02/1.webp" alt="Гостиная с телевизором и двумя диванами"></a>';

  el.querySelector('.gallery-button').textContent='13 фото';
 }
 if(f.id===3){
  f.captions=["Гостиная с телевизором", "Гостиная · вид от окна", "Спальня · кровать и шкаф", "Спальня · рабочий стол у окна", "Спальня · общий вид", "Кухня · обеденная зона", "Кухня · вид на холодильник", "Ванная комната", "Туалет"];
  f.images=f.captions.map((_,i)=>'apt03/'+(i+1)+'.webp');
  f.address='ул. Калиновского, д. 50 (район Пышки)';
  f.label=f.address;
  form.elements.flat.options[f.id].textContent=f.label;
  el.id='apartment-03'; el.style.scrollMarginTop='100px'; el.querySelector('.stats').innerHTML='<span>Гостей: 5</span><span>Кроватей: 3</span><span>Комнат: 2</span><span>Площадь: 56 м²</span>';
  el.querySelector('.visual').innerHTML='<a class="cover" href="/apartments/03/" aria-label="Открыть квартиру 03"><img src="apt03/1.webp" alt="Гостиная с телевизором"></a>';

  el.querySelector('.gallery-button').textContent='9 фото';
 }
  const addressLink=document.createElement('a');
  addressLink.className='card-map-link';
  addressLink.href=mapAddresses[f.id];
  addressLink.target='_blank';
  addressLink.rel='noopener noreferrer';
  addressLink.title='Открыть в Яндекс Картах';
  addressLink.textContent=f.address;
  el.querySelector('.small').replaceChildren(addressLink);
  const appliances = document.createElement('div');
  appliances.className = 'card-appliances';
  appliances.setAttribute('role','group');
  appliances.setAttribute('aria-label','Правила проживания и бытовая техника');
  for (const [icon,label] of [
    ['no-smoking', 'Запрещено курение'],
    ['no-pets', 'Запрещено заселение с животными'],
    ['tv', f.id===3 ? 'Телевизор' : 'Телевизор с Яндекс ТВ'],
    ['ac', 'Кондиционер'],
    ['washer', 'Стиральная машина'],
    ['dishwasher', 'Посудомоечная машина'],
    ['iron', 'Утюг'],
    ['board', 'Гладильная доска'],
    ['kettle', 'Электрический чайник'],
    ['microwave', 'Микроволновая печь'],
    ['oven', 'Духовой шкаф'],
  ]) {
    if(f.id===3 && (icon==='ac' || icon==='dishwasher')) continue;
    appliances.insertAdjacentHTML('beforeend', `<span class="card-icon" tabindex="0" role="img" aria-label="${label}"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="/amenities.svg?v=98#${icon}"></use></svg><span class="card-icon-label" aria-hidden="true">${label}</span></span>`);
  }
  el.querySelector('.card-body').prepend(appliances);
 f.input=el.querySelector('input');f.visual=el.querySelector('.visual');f.input?.addEventListener('change',()=>loadPhotos(f));
 el.querySelector('.gallery-button').addEventListener('click',()=>{selected=f;position=0;renderGallery();gallery.showModal()});
 el.querySelector('.select-flat')?.addEventListener('click',()=>{form.elements.flat.value=f.label||f.title;renderNightPrice();scheduleAvailability();location.hash='request';form.elements.arrival.focus({preventScroll:true})});
}
let selected,position=0;
function loadPhotos(f){
 const files=[...f.input.files].filter(x=>x.type.startsWith('image/')).slice(0,12);
 if(!files.length)return;
 f.images.forEach(URL.revokeObjectURL);f.images=files.map(x=>URL.createObjectURL(x));
 f.visual.querySelector('img')?.remove();const image=document.createElement('img');image.src=f.images[0];image.alt='Фото для предпросмотра: '+f.title;f.visual.querySelector('.cover').prepend(image);f.visual.querySelector('span').hidden=true;
 if(f.id===1){const hero=document.querySelector('#hero-image');hero.src=f.images[0];hero.alt='Фото первой квартиры для предпросмотра';document.querySelector('#hero-caption').textContent='Локальный предпросмотр фото';}
 if(gallery.open&&selected===f){position=0;renderGallery()}
}
function renderGallery(){
 document.querySelector('#gallery-title').textContent=selected.address||selected.title;
 const region=document.querySelector('#gallery-body');region.replaceChildren();
 document.querySelector('#add-gallery').hidden=!selected.input;
 gallery.querySelector('p.small').hidden=!selected.input;
 if(selected.images.length){const img=document.createElement('img');img.src=selected.images[position];img.alt='Фото '+(position+1)+' из '+selected.images.length;region.append(img);
 if(selected.captions){
  const cap=document.createElement('p');cap.setAttribute('aria-live','polite');
  img.alt=selected.captions[position];cap.textContent=(position+1)+' / '+selected.images.length+' · '+img.alt;region.append(cap)
 }}else{const p=document.createElement('div');p.className='empty-gallery';p.textContent='Фото ещё не добавлены. Можно примерить свои изображения.';region.append(p)}
 document.querySelector('#prev').hidden=document.querySelector('#next').hidden=selected.images.length<2;
}
gallery.querySelector('.close').onclick=()=>gallery.close();
document.querySelector('#add-gallery').onclick=()=>selected.input.click();
document.querySelector('#prev').onclick=()=>{position=(position+selected.images.length-1)%selected.images.length;renderGallery()};
document.querySelector('#next').onclick=()=>{position=(position+1)%selected.images.length;renderGallery()};
const arrival=form.elements.arrival,departure=form.elements.departure;
const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());arrival.min=today.toISOString().slice(0,10);
function validateDates(){const start=arrival.value;departure.setCustomValidity(start&&departure.value&&departure.value<=start?'Выезд должен быть позже заезда.':'')}
function syncDates(){
 const d=new Date(arrival.value+'T12:00Z');
 if(!Number.isNaN(+d)){d.setUTCDate(d.getUTCDate()+1);departure.min=d.toISOString().slice(0,10)}else{departure.removeAttribute('min')}
 validateDates();
 renderNightPrice();
}
arrival.addEventListener('input',syncDates);arrival.addEventListener('change',syncDates);
departure.addEventListener('input',syncDates);departure.addEventListener('change',syncDates);
const ratesPerGuest = {1:90, 2:50, 3:45, 4:40, 5:40, 6:40};
const maxByFlat = {1:4, 2:6, 3:5};
const guestHint = 'Укажите от одного до шести гостей';
function stayNights(start, end) {
 if(!start||!end) return 0;
 const nights=(Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000;
 return Number.isInteger(nights)&&nights>0?nights:0;
}
function nightWord(n) {
 if(n%100>=11&&n%100<=14) return 'ночей';
 return n%10===1?'ночь':n%10>=2&&n%10<=4?'ночи':'ночей';
}
function quoteNight(flatId, guests, start, end) {
 if(!Number.isInteger(guests)||guests<1||guests>6) return {line:'',notice:guestHint};
 if(maxByFlat[flatId] && guests > maxByFlat[flatId]) return {line:'',notice:'До '+maxByFlat[flatId]+' гостей. Выберите другую квартиру.',invalid:true};
 if(flatId && !maxByFlat[flatId]) return {line:'По запросу',notice:'Уточним стоимость для выбранной квартиры'};
 const nights=stayNights(start,end);
 const base=ratesPerGuest[guests];
 const shortRate=Math.ceil(base*13/50)*5;
 const rate=nights<15?shortRate:base;
 const price=guests*rate;
 if(nights){
  const stayTotal=price*nights;
  return {line:rate+' BYN × '+guests+' чел. × '+nights+' '+nightWord(nights)+' = '+stayTotal+' BYN', total:price+' BYN',price,nights,stayTotal};
 }
 if(start&&end) return {line:'',notice:'Дата выезда должна быть позже даты заезда.'};
 return {line:'За человека за ночь · 1–14 ночей — '+shortRate+' BYN · от 15 ночей — '+base+' BYN'};
}
function renderNightPrice() {
 const flat=flats.find(f=>(f.label||f.title)===form.elements.flat.value);
 const quote=quoteNight(flat?.id, form.elements.guests.valueAsNumber, arrival.value, departure.value);
 document.querySelector('#night-formula').textContent=quote.line;
 document.querySelector('#guest-hint').textContent=quote.notice||guestHint;
 form.elements.guests.setCustomValidity(quote.invalid?quote.notice:'');
 return quote;
}
form.elements.guests.addEventListener('input',renderNightPrice);
form.elements.flat.addEventListener('change',renderNightPrice);
form.addEventListener('submit',e=>{e.preventDefault();validateDates();const quote=renderNightPrice();if(!form.reportValidity())return;const f=new FormData(form);const date=(v)=>v.split('-').reverse().join('.');document.querySelector('#summary').value='Запрос на размещение сотрудников\nЗаезд: '+date(f.get('arrival'))+' · выезд: '+date(f.get('departure'))+'\nГостей: '+f.get('guests')+'\nКвартира: '+(f.get('flat')||'подберите вариант')+(quote.nights?'\nНочей: '+quote.nights+'\nИтого за проживание: '+quote.stayTotal+' BYN':'\nЦена: по запросу')+'\nКомпания: '+(f.get('company')||'не указана')+'\nТелефон: '+f.get('contact')+'\nE-mail: '+f.get('email');document.querySelector('#request-result').hidden=false;document.querySelector('#copy-status').textContent='Запрос подготовлен, но не отправлен.'});
document.querySelector('#copy').onclick=async()=>{const area=document.querySelector('#summary'),info=document.querySelector('#copy-status');try{await navigator.clipboard.writeText(area.value);info.textContent='Текст скопирован.'}catch{area.select();info.textContent='Текст выделен. Скопируйте его с клавиатуры.'}};

function openLinkedGallery(){
 const card=location.hash==='#gallery-03'?document.querySelector('#apartment-03'):location.hash==='#gallery-02'?document.querySelector('#apartment-02'):location.hash==='#gallery-01'?cards.firstElementChild:null;
 if(card&&!gallery.open){card.scrollIntoView();card.querySelector('.gallery-button').click()}
}
gallery.addEventListener('close',()=>{
 if(location.hash==='#gallery-01')history.replaceState(null,'','#apartments');
 if(location.hash==='#gallery-03')history.replaceState(null,'','#apartment-03');
 if(location.hash==='#gallery-02')history.replaceState(null,'','#apartment-02');
});
window.addEventListener('hashchange',openLinkedGallery);
openLinkedGallery();

const requestedFlat = flats.find(f => '0'+f.id === new URLSearchParams(location.search).get('flat'));
if(requestedFlat && location.hash==='#request'){
 form.elements.flat.value=requestedFlat.label||requestedFlat.title;
 history.replaceState(null,'','/#request');
}
renderNightPrice();

const availabilityNote = document.querySelector('#availability-note');
let availabilityTimer, availabilityRequest, previousRange;
function scheduleAvailability(){
 const other=flats.find(f=>(f.label||f.title)===form.elements.flat.value);
 const start=arrival.value,end=departure.value;
 const valid=other&&stayNights(start,end)>0&&!arrival.validity.rangeUnderflow&&!departure.validity.rangeUnderflow;
 const range=valid?[other.id,start,end].join('|'):'';
 if(range===previousRange)return;
 previousRange=range;
 clearTimeout(availabilityTimer);
 availabilityRequest?.abort();
 availabilityNote.hidden=true;
 if(!valid)return;
 availabilityNote.hidden=false;
 if(other.id!==1 && other.id!==2){
  availabilityNote.dataset.state='unknown';
  availabilityNote.textContent='Доступность этой квартиры проверим вручную.';
  return;
 }
 availabilityNote.dataset.state='loading';
 availabilityNote.textContent='Проверяем даты по календарю Суточно.ру…';
 availabilityTimer=setTimeout(async()=>{
  const controller=new AbortController();
  availabilityRequest=controller;
  const qs=new URLSearchParams({apartment:String(other.id).padStart(2,'0'),arrival:start,departure:end});
  try {
   const r=await fetch('/api/availability?'+qs,{signal:controller.signal,cache:'no-store'});
   const info=await r.json();
   if(controller.signal.aborted||previousRange!==range)return;
   if(r.ok&&info.status==='occupied'){
    availabilityNote.dataset.state='occupied';
    availabilityNote.textContent='Часть выбранных ночей занята по календарю Суточно.ру. Выберите другие даты или квартиру.';
   }else if(r.ok&&info.status==='no_conflict'){
    availabilityNote.dataset.state='clear';
    availabilityNote.textContent='На выбранные ночи в календаре Суточно.ру нет брони. Доступность подтвердим отдельно.';
   }else{
    availabilityNote.dataset.state='unknown';
    availabilityNote.textContent='Не удалось проверить календарь. Доступность подтвердим отдельно.';
   }
  } catch {
   if(controller.signal.aborted||previousRange!==range)return;
   availabilityNote.dataset.state='unknown';
   availabilityNote.textContent='Не удалось проверить календарь. Доступность подтвердим отдельно.';
  }
 },280);
}
for (const el of [arrival,departure,form.elements.flat]){
 el.addEventListener('input',scheduleAvailability);
 el.addEventListener('change',scheduleAvailability);
}
scheduleAvailability();

function setupLocationFilters(){
 const box=document.querySelector('.location-filter');
 if(!box)return;
 const cityPicker=box.querySelector('#city-picker');
 const districtPicker=box.querySelector('#district-picker');
 const status=box.querySelector('[role=status]');
 const intro=document.querySelector('#apartments .intro');
 const titleCity=document.querySelector('.catalog-title span');
 const cityForms={'Гродно':'Гродно','Брест':'Бресте','Витебск':'Витебске','Гомель':'Гомеле','Минск':'Минске','Могилёв':'Могилёве'};
 const home='Гродно';
 let city=home, district='';
 function update(picker,title,value){
  picker.querySelector('summary').textContent=value ? title+' · '+value : title;
  for(const item of picker.querySelector('.district-options').children)
   item.setAttribute('aria-pressed',String(item.value===value));
  picker.open=false;
 }
 function render(){
  let count=0;
  for(const f of flats){
   f.card.hidden=f.city!==city || Boolean(district && f.district!==district);
   if(!f.card.hidden)count++;
  }
  titleCity.textContent='в '+cityForms[city];
  update(cityPicker,'Города',city);
  update(districtPicker,'Расположение',district);
  districtPicker.hidden=city!==home;
  intro.hidden=!count;
  status.textContent=count?'':district?'В этом районе пока нет квартир. Выберите другой район или «Все районы».':'В этом городе пока нет квартир. Выберите Гродно, чтобы посмотреть доступные варианты.';
 }
 function populate(picker,values,select){
  const label=picker.querySelector('summary');
  const menu=picker.querySelector('.district-options');
  for(const value of values){
   const item=document.createElement('button');
   item.type='button';item.value=value;item.textContent=value||'Все районы';
   item.addEventListener('click',()=>{select(value);render();label.focus({preventScroll:true})});
   menu.append(item);
  }
  document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false});
  picker.addEventListener('keydown',e=>{if(e.key==='Escape'){picker.open=false;label.focus()}});
 }
 populate(cityPicker,Object.keys(cityForms),value=>{
  if(city!==value)district='';
  city=value;
 });
 populate(districtPicker,['',...districts],value=>{district=value});
 render();box.hidden=false;
}
setupLocationFilters();

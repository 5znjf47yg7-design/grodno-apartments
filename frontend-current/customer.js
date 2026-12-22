import {cost} from '/price.mjs'
'use strict';
const cards=document.querySelector('#cards'), form=document.querySelector('#request-form'), gallery=document.querySelector('#gallery');
const daily=document.body.classList.contains('daily-home');
const submitButton=form.querySelector('button[type=submit]');
submitButton.disabled=true;
const districts=['Центр','Вишневец','Девятовка','Форты','Автовокзал','Фолюш'];
const mapAddresses={
 1:'https://yandex.by/maps/10274/grodno/house/ZkoYfgRnQUQGQFtpfXp5eXRlZg%3D%3D/',
 2:'https://yandex.by/maps/10274/grodno/house/ZkoYfgNoS0IAQFtpfXp1d35lbQ%3D%3D/',
 3:'https://yandex.by/maps/10274/grodno/house/ZkoYfgdlSE0DQFtpfXp5eHRiZQ%3D%3D/',
};
const data=await (await fetch('/api/catalog',{cache:'no-store'})).json(),flats=data.flats;
if(!Array.isArray(flats))throw new Error('Каталог недоступен');
const nav=document.createElement('nav');nav.className='shell catalog-modes'
for(const item of data.menu){const a=document.createElement('a');a.textContent=item.name;a.href=item.href;a.className='button secondary';nav.append(a)}
if(data.menu.length)document.querySelector('header').after(nav)
form.elements.flat.length=1;form.elements.flat.required=true;form.elements.guests.max=30
const originalBeds={1:{rooms:2,beds:2,places:'2+2'},2:{rooms:2,beds:3,places:'2+2+2'},3:{rooms:2,beds:3,places:'2+2+1'}};
for(const f of flats){
 const approved=originalBeds[f.id];
 const places=f.sleepingPlaces||(approved&&f.beds===approved.beds?approved.places:'');
 f.title=f.rooms>0?f.rooms+'-х комнатная квартира':'Квартира '+String(f.id).padStart(2,'0')
 const el=document.createElement('article');el.className='card';el.innerHTML='<div class="visual"><a class="cover" href="/apartments/03/" aria-label="Открыть квартиру 03"><span><b>0'+f.id+'</b>Место для фото</span></a><input type="file" id="photo-'+f.id+'" class="upload" accept="image/*" multiple><label for="photo-'+f.id+'" class="file-button">Примерить</label></div><div class="card-body"><h3><a href="/apartments/0'+f.id+'/">'+f.title+'</a></h3><p class="small">Адрес и район будут добавлены</p><div class="stats"><span>Гостей: —</span><span>Кроватей: —</span><span>Комнат: —</span><span>Площадь: — м²</span></div><div class="actions"><button type="button" class="button secondary gallery-button">Фото</button><span class="rate"><strong>от 40 BYN</strong> / чел. / сутки</span><button type="button" class="button select-flat">Выбрать</button></div></div>';
 f.card=el; cards.append(el);

 const num=String(f.id).padStart(2,'0')
 f.address=f.name+' · '+(f.neighborhood?f.neighborhood+' / ':'')+f.district;f.label=f.city+' · '+f.name
 form.elements.flat.add(new Option(f.label,f.label))
 el.id='apartment-'+num
 el.querySelector('.visual').innerHTML='<a class="cover"><img></a>'
 for(const link of el.querySelectorAll('a'))link.href='/apartments/'+num+'/'+(daily?'?mode=daily':'')
 el.querySelector('img').src=f.images[0];el.querySelector('img').alt=f.name
 el.querySelector('.gallery-button').textContent=f.images.length+' фото'
 f.min=Math.min(...f.prices,...f.periods.flatMap(p=>p.prices))
 el.querySelector('.rate strong').textContent='от '+f.min+' BYN'
 el.querySelector('.stats').innerHTML='<span>Гостей: '+f.guests+'</span><span>Кроватей: '+f.beds+'</span><span>'+(places?'Спальных мест: '+places:'Комнат: '+f.rooms)+'</span>'+(f.area?'<span>Площадь: '+f.area+' м²</span>':'')
  const addressLink=document.createElement('a');
  addressLink.className='card-map-link';
  addressLink.href=(!f.edited&&mapAddresses[f.id])||'https://yandex.by/maps/?text='+encodeURIComponent(f.label);
  addressLink.target='_blank';
  addressLink.rel='noopener noreferrer';
  addressLink.title='Открыть в Яндекс Картах';
  addressLink.textContent=f.address;
  el.querySelector('.small').replaceChildren(addressLink);
  const appliances = document.createElement('div');
  appliances.className = 'card-appliances';
  appliances.setAttribute('role','group');
  appliances.setAttribute('aria-label','Правила проживания и бытовая техника');
  const compact = [
    ['no-smoking','Запрещено курение'],
    ['no-pets','Запрещено заселение с животными'],
  ];
  if(f.id!==3) compact.push(
    ['tv', f.amenities.includes('Телевизор с Яндекс ТВ')?'Телевизор с Яндекс ТВ':'Телевизор'],
    ['ac','Кондиционер'],
    ['dishwasher','Посудомоечная машина'],
  );
  for (const [icon,label] of compact) {
    if(!f.amenities.includes(label)&&!(approved&&icon.startsWith('no-')))continue;
    appliances.insertAdjacentHTML('beforeend', `<span class="card-icon" tabindex="0" role="img" aria-label="${label}"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="/amenities.svg?v=98#${icon}"></use></svg><span class="card-icon-label" aria-hidden="true">${label}</span></span>`);
  }
  const displayNumber=document.createElement('span');
  displayNumber.className='catalog-flat-number';
  displayNumber.textContent='№ '+String(f.id).padStart(4,'0');
  appliances.append(displayNumber);
  el.querySelector('.card-body').prepend(appliances);
 f.input=el.querySelector('input');f.visual=el.querySelector('.visual');f.input?.addEventListener('change',()=>loadPhotos(f));
 el.querySelector('.gallery-button').addEventListener('click',()=>{selected=f;position=0;renderGallery();gallery.showModal()});
 el.querySelector('.select-flat')?.addEventListener('click',()=>{form.elements.flat.value=f.label||f.title;form.elements.flat.dispatchEvent(new Event('change',{bubbles:true}));location.hash='request';const field=[form.elements.arrival,form.elements.departure,form.elements.guests].find(x=>!x.value||!x.validity.valid)||form.elements.contact;field.focus({preventScroll:true})});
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
const guestHint = 'Укажите количество гостей';
function stayNights(start, end) {
 if(!start||!end) return 0;
 const nights=(Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000;
 return Number.isInteger(nights)&&nights>0?nights:0;
}
function nightWord(n) {
 if(n%100>=11&&n%100<=14) return 'ночей';
 return n%10===1?'ночь':n%10>=2&&n%10<=4?'ночи':'ночей';
}
function quoteNight(id,n,a,b){
 const f=flats.find(f=>f.id===id)
 if(!f)return {line:'Выберите квартиру'}
 if(n>f.guests)return {line:'',notice:'Максимум гостей — '+f.guests,invalid:true}
 const amount=cost(f,n,a,b)
 return {line:amount?stayNights(a,b)+' '+nightWord(stayNights(a,b))+' · '+(amount/100).toFixed(2)+' BYN':'Укажите даты и число гостей',amount}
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

const submit=form.querySelector('button[type=submit]'),result=document.querySelector('#request-result')
result.replaceChildren()
const status=document.createElement('p'),refresh=document.createElement('button')
refresh.type='button';refresh.className='button secondary';refresh.textContent='Проверить статус'
result.append(status,refresh)
const consent=document.createElement('p');consent.className='intro';consent.textContent='Нажимая кнопку, вы передаёте свой телефон владельцу выбранного объекта для согласования и бронирования.';submit.before(consent)
const actionRow=document.createElement('div');actionRow.className='request-actions';submit.before(actionRow);actionRow.append(submit);
const telegram=document.createElement('a');telegram.className='button telegram-open';telegram.textContent='Telegram-бот';telegram.setAttribute('aria-disabled','true');telegram.tabIndex=-1;telegram.target='_blank';telegram.rel='noopener noreferrer';actionRow.append(telegram);
const telegramTip=document.createElement('p');telegramTip.className='intro telegram-tip';telegramTip.textContent='После отправки заявки откройте бота и нажмите «Запустить», чтобы получать уведомления.';actionRow.after(telegramTip);
function setTelegram(url){if(typeof url==='string'&&/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}(?:\?start=web_[a-f0-9]{48})?$/.test(url)){telegram.href=url;telegram.removeAttribute('aria-disabled');telegram.removeAttribute('tabindex')}}
fetch('/api/telegram-info',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(r=>{if(!telegram.href.includes('?start='))setTelegram(r.url)}).catch(()=>{});
form.elements.contact.maxLength=32;form.elements.contact.minLength=8;
submit.disabled=false;
const post=async(path,p)=>{const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});return r.json()}
let code
refresh.onclick=async()=>{try{const r=await post('status',{code});status.textContent=({yes:'Бронь подтверждена',no:'Владелец отказал',wait:'Ожидаем решения владельца',cancel:'Бронь отменена',expired:'Срок заявки истёк'})[r.state]||'Уточните статус по телефону'}catch{status.textContent='Ошибка связи'}}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submit.disabled)return;validateDates();if(!form.reportValidity())return
 const p=Object.fromEntries(new FormData(form)),flat=flats.find(f=>f.label===p.flat)
 if(!flat)return;
 submit.disabled=true;result.hidden=false;refresh.hidden=true;status.textContent='Отправляем заявку…'
 try{
 const r=await post('request',{...p,audience:daily?'daily':'organization',flat:flat.id,guests:+p.guests,a:p.arrival,b:p.departure,amount:renderNightPrice().amount})
 if(r.error){status.textContent=r.error;return}
 code=r.code;refresh.hidden=false;setTelegram(r.telegram_url);if(r.telegram_url)telegramTip.textContent='Откройте Telegram-бота и нажмите «Запустить», чтобы получать статус этой заявки.'
 status.textContent='Заявка № '+r.id+(r.sent?' отправлена владельцу.':' сохранена, доставка пока не подтверждена. Свяжитесь с нами по телефону.')+' Бронь требует подтверждения.'
 }catch{status.textContent='Нет связи. Уточните получение заявки по телефону.'}finally{submit.disabled=false}
})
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

const requestedFlat = flats.find(f => f.id === Number(new URLSearchParams(location.search).get('flat')));
if(requestedFlat && location.hash==='#request'){
 form.elements.flat.value=requestedFlat.label||requestedFlat.title;
 form.elements.flat.dispatchEvent(new Event('change',{bubbles:true}));
 const u=new URL(location.href);u.searchParams.delete('flat');history.replaceState(null,'',u.pathname+u.search+u.hash);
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
    availabilityNote.textContent='Часть выбранных ночей занята. Выберите другие даты или квартиру.';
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

window.mountCatalogFilters(flats,{cities:data.cities,districts,home:requestedFlat?.city||'Гродно'});


(()=>{if(document.body.classList.contains('daily-home'))return;
const form=document.querySelector('#request-form'), price=document.querySelector('#night-formula');
if(!form||!price)return;
const guestLabel=form.querySelector('.guest-field');if(guestLabel){const textNode=Array.from(guestLabel.childNodes).find(node=>node.nodeType===3&&node.textContent.trim()==='Гостей');if(textNode)textNode.textContent='Укажите количество гостей';}
const guestHint=form.querySelector('#guest-hint');if(guestHint){const syncHint=()=>{guestHint.toggleAttribute('data-redundant-guest-prompt',/^Укажите (?:количество гостей|от одного до шести гостей)[.!]?$/u.test(guestHint.textContent.trim()))};new MutationObserver(syncHint).observe(guestHint,{childList:true,subtree:true,characterData:true});syncHint()}
const guests=form.elements.guests, flat=form.elements.flat, arrival=form.elements.arrival, departure=form.elements.departure;
const preview=document.createElement('output');preview.id='guest-rate-preview';preview.className='night-price';preview.hidden=true;preview.setAttribute('aria-live','polite');price.after(preview);
let flats=null,calculate=null;
const money=x=>Number(x.toFixed(2)).toLocaleString('ru-RU',{maximumFractionDigits:2});
const format=values=>{const low=Math.min(...values),high=Math.max(...values);return low===high?money(low):money(low)+'–'+money(high)};
const key=f=>f.city+' · '+f.name;
function roomName(n){return ({1:'однокомнатная квартира',2:'двухкомнатная квартира',3:'трёхкомнатная квартира',4:'четырёхкомнатная квартира',5:'пятикомнатная квартира'})[n]||n+'-комнатная квартира'}
function decorateOptions(){if(!flats)return;for(const option of flat.options){const f=flats.find(f=>key(f)===option.value);if(!f)continue;const label=key(f)+' ('+roomName(f.rooms)+', № '+String(f.id).padStart(3,'0')+')';if(option.textContent!==label)option.textContent=label}}
function hide(){preview.hidden=true;delete form.dataset.guestRatePreview;delete form.dataset.guestRateCalculation}
function show(lines,calculated){preview.replaceChildren();if(calculated){const line=document.createElement('span');line.className='calculation-line';line.append(lines[0]+' '+lines[1].replace(' / ночь','')+' ');const total=document.createElement('strong');total.textContent=lines[2];line.append(total);const note=document.createElement('span');note.className='calculation-note';note.textContent=lines[3];preview.append(line,note)}else{for(const line of lines){const part=document.createElement('span');part.textContent=line;preview.append(part)}}preview.hidden=false;form.dataset.guestRatePreview='1';if(calculated)form.dataset.guestRateCalculation='1';else delete form.dataset.guestRateCalculation}
function plural(n,a,b,c){return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c}
function render(){
 decorateOptions();
 const n=guests.valueAsNumber, valid=Number.isInteger(n)&&n>0;
 if(!valid)form.dataset.guestCountEmpty='1';else delete form.dataset.guestCountEmpty;
 if(!valid||!flats){hide();return}
 const rateUnit=n===1?' BYN':' BYN/чел.';
 const eligible=flats.filter(f=>Number(f.guests)>=n&&(!flat.value||key(f)===flat.value));
 const bases=eligible.map(f=>Number(f.prices?.[n-1])).filter(x=>Number.isFinite(x)&&x>0);
 if(!bases.length){hide();return}
 const nights=(Date.parse(departure.value)-Date.parse(arrival.value))/86400000;
 if(Number.isInteger(nights)&&nights>0&&nights<=366&&calculate){
   const amounts=eligible.map(f=>calculate(f,n,arrival.value,departure.value)/100).filter(x=>Number.isFinite(x)&&x>0);
   if(amounts.length){
     const per=amounts.map(x=>x/n/nights);
     const exact=per.every(x=>Math.abs(x*100-Math.round(x*100))<1e-6);
     const factor=n+' '+plural(n,'гость','гостя','гостей')+' × '+nights+' '+plural(nights,'ночь','ночи','ночей');
     const uniform=eligible.every(f=>{const daily=Array.from({length:nights},(_,i)=>{const day=new Date(Date.parse(arrival.value)+i*86400000).toISOString().slice(0,10);const p=f.periods.find(x=>x.from<=day&&day<=x.to);const base=(p?.prices||f.prices)[n-1];return nights<15?Math.ceil(Math.round(base*100)*13/5000)*5:base});return daily.every(x=>x===daily[0])});
     const lines=[factor,uniform&&exact?'× '+format(per)+rateUnit+' / ночь':'Тарифы по выбранным датам', '= '+format(amounts)+' BYN',flat.value?'Стоимость проживания':'Предварительно, до выбора квартиры'];
     show(lines,true);return;
   }
 }
 const shorts=bases.map(x=>Math.ceil(Math.round(x*100)*13/5000)*5);
 show([n===1?'За ночь':'За человека за ночь','1–14 ночей — '+format(shorts)+rateUnit,'От 15 ночей — '+format(bases)+rateUnit,'Точная цена — после выбора квартиры и дат.'],false);
}
for(const field of [guests,flat,arrival,departure])for(const event of ['input','change'])field.addEventListener(event,render);
new MutationObserver(decorateOptions).observe(flat,{childList:true,subtree:true});
Promise.all([fetch('/api/catalog',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()),import('/price.mjs')]).then(([data,mod])=>{flats=Array.isArray(data.flats)?data.flats:[];calculate=mod.cost;render()}).catch(()=>{});
render();
})();

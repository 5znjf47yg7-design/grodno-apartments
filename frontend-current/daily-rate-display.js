(()=>{
 if(!document.body.classList.contains('daily-home'))return;
 const form=document.querySelector('#request-form'),price=form?.querySelector('#night-formula'),hint=form?.querySelector('#guest-hint');if(!form||!price)return;
 const guests=form.elements.guests,flat=form.elements.flat,guestLabel=form.querySelector('.guest-field');
 const labelText=guestLabel&&[...guestLabel.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()==='Гостей');if(labelText)labelText.textContent='Укажите количество гостей';
 const output=document.createElement('output');output.id='guest-rate-preview';output.className='night-price';output.hidden=true;output.setAttribute('aria-live','polite');price.after(output);
 const span=(text,cls)=>{const e=document.createElement('span');e.textContent=text;if(cls)e.className=cls;return e};
 const guestWord=n=>n===1?'гость':n>=2&&n<=4?'гостя':'гостей';
 function render(){
  const n=guests.valueAsNumber,raw=price.textContent.trim(),valid=Number.isInteger(n)&&n>=1&&n<=6,unit=n===1?' BYN':' BYN/чел.';
  form.toggleAttribute('data-guest-count-empty',!valid);if(hint)hint.toggleAttribute('data-redundant-guest-prompt',(valid||!guests.value)&&/^Укажите (?:количество гостей|от одного до шести гостей)[.!]?$/u.test(hint.textContent.trim()));
  const rate=raw.match(/^За человека за ночь · (1–14 ночей — )([\d.,]+) BYN · (от 15 ночей — )([\d.,]+) BYN$/u);
  const calc=raw.match(/^([\d.,]+) BYN × (\d+) чел\. × (\d+) (ночь|ночи|ночей) = ([\d.,]+) BYN$/u);
  output.replaceChildren();if(rate&&valid){output.append(span(n===1?'За ночь':'За человека за ночь'),span(rate[1]+rate[2]+unit),span('От 15 ночей — '+rate[4]+unit),span('Точная цена — после выбора квартиры и дат.'));}
  else if(calc&&valid){const line=span(n+' '+guestWord(n)+' × '+calc[3]+' '+calc[4]+' × '+calc[1]+unit+' ','calculation-line');const total=document.createElement('strong');total.textContent='= '+calc[5]+' BYN';line.append(total);output.append(line,span(flat.value?'Стоимость проживания':'Предварительно, до выбора квартиры','calculation-note'));}
  const shown=valid&&!!(rate||calc);output.hidden=!shown;form.toggleAttribute('data-guest-rate-preview',shown);form.toggleAttribute('data-guest-rate-calculation',shown&&!!calc);
 }
 const observer=new MutationObserver(render);observer.observe(price,{childList:true,characterData:true,subtree:true});if(hint)observer.observe(hint,{childList:true,characterData:true,subtree:true});render();
})();

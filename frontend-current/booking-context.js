(()=>{
 const search=document.querySelector('#daily-search'), request=document.querySelector('#request-form'), cards=document.querySelector('#cards');
 const params=new URLSearchParams(location.search);
 const mode=params.get('mode')==='daily'?'daily':'organization';
 const keys=['from','to','guests','beds'];
 const date=s=>/^20\d\d-\d\d-\d\d$/.test(s||'')&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s?s:'';
 const count=s=>/^\d+$/.test(s||'')&&+s>=1&&+s<=30?String(+s):'';
 const clean=(k,s)=>k==='from'||k==='to'?date(s):count(s);
 function context(){
  const o={};
  for(const key of keys){
   const v=search?search.elements[key]?.value:params.get(key);
   const valid=clean(key,v);if(valid)o[key]=valid
  }
  return o
 }
 function update(link,values){const u=new URL(link.href,location.href);u.searchParams.set('mode',mode);for(const key of keys){if(values[key])u.searchParams.set(key,values[key]);else u.searchParams.delete(key)}const target=u.pathname+u.search+u.hash;if(link.getAttribute('href')!==target)link.setAttribute('href',target)}
 if(search&&request&&cards){
  // The fragment can be resolved before async cards/images and date results change the layout.
  // Keep the intended booking section aligned until those changes settle, but release scrolling
  // immediately on the visitor's own pointer, keyboard, touch or wheel input.
  const booking=document.querySelector('#request');
  let stopPrevious=()=>{};
  function alignBooking(){
   if(!booking)return;
   stopPrevious();
   let done=false,raf=0,timer=0;
   const events=['wheel','touchstart','pointerdown','keydown'];
   const stop=()=>{done=true;cancelAnimationFrame(raf);clearTimeout(timer);observer.disconnect();for(const e of events)window.removeEventListener(e,manual,true);window.removeEventListener('load',queue)};
   const manual=e=>{if(e.isTrusted)stop()};
   function queue(){
    if(done)return;cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(done||location.hash!=='#request')return;
     const header=document.querySelector('header'),position=header?getComputedStyle(header).position:'static';
     const offset=(header&&['fixed','sticky'].includes(position)?header.getBoundingClientRect().height:0)+14;
     const delta=booking.getBoundingClientRect().top-offset;
     if(Math.abs(delta)>3)window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:'instant'});
    }));
   }
   const observer=new ResizeObserver(queue);
   // Observe all sections above the request, including the asynchronously filled catalog.
   for(const el of document.querySelectorAll('header, .hero, #apartments, #benefits, #steps'))observer.observe(el);
   for(const e of events)window.addEventListener(e,manual,{capture:true,passive:true});
   window.addEventListener('load',queue,{once:true});document.fonts?.ready.then(queue).catch(()=>{});
   timer=setTimeout(()=>{queue();setTimeout(stop,80)},12000);stopPrevious=stop;
   queue();
  }
  if(location.hash==='#request'&&params.has('flat'))alignBooking();
  const sync=()=>{const values=context();for(const link of cards.querySelectorAll('a[href^="/apartments/"]'))update(link,values)};
  // A visitor can enter dates and guests without submitting the top search first.
  search.addEventListener('input',sync);search.addEventListener('change',sync);search.addEventListener('submit',sync,true);
  new MutationObserver(sync).observe(cards,{childList:true,subtree:true});sync();
  cards.addEventListener('click',event=>{
   if(!event.target.closest('.select-flat'))return;
   alignBooking();
   const values=context();
   for(const [key,name] of [['from','arrival'],['to','departure'],['guests','guests']]){
    if(!values[key])continue;
    const field=request.elements[name];if(field.value===values[key])continue;
    field.value=values[key];field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));
   }
  },true);
  return
 }
 const id=location.pathname.match(/^\/apartments\/(\d+)\/?$/)?.[1];
 if(!id)return;
 const values=context();
 for(const link of document.querySelectorAll('a[href]')){
  let u;try{u=new URL(link.href,location.href)}catch{continue}
  if(u.origin!==location.origin||u.pathname!=='/')continue;
  if(u.hash==='#request'){
   u.searchParams.set('flat',String(Number(id)));link.href=u.pathname+u.search+u.hash;update(link,values);
  }else if(u.hash==='#apartments'||u.hash==='')update(link,values)
 }
})();

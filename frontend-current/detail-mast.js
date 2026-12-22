(()=>{
 const mast=document.querySelector('header .mast'),brand=mast?.querySelector('.brand');
 if(!brand||!/^\/apartments\/\d+\/?$/.test(location.pathname))return;
 const daily=new URLSearchParams(location.search).get('mode')==='daily';
 const top=document.createElement('span'),sub=document.createElement('span');
 top.className='detail-mast-main';top.textContent='Апартаменты, квартиры и дома';
 sub.className='detail-mast-sub';sub.textContent=daily?'Для посуточной аренды в Гродно':'Для юридических лиц и индивидуальных предпринимателей в Гродно';
 brand.replaceChildren(top,sub);mast.classList.add('detail-mast-centered');mast.classList.toggle('detail-mast-daily',daily);
})();

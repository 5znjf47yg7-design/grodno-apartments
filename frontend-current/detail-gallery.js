const modal=document.querySelector('dialog'), images=[...document.querySelectorAll('.overview .shot img, .photo-strip img')];
const [closePhoto,previous,next]=modal.querySelectorAll('button');
let current=0;
function show(index){
 current=(index+images.length)%images.length;
 const source=images[current], view=modal.querySelector('img');
 view.src=source.src;
 view.alt=source.alt;
 modal.querySelector('#caption').textContent=source.alt;
 modal.querySelector('#count').textContent=(current+1)+' / '+images.length;
 if(!modal.open)modal.showModal();
}
document.querySelectorAll('.shot').forEach((button,i)=>button.onclick=()=>show(i));
closePhoto.onclick=()=>modal.close();
previous.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
modal.onkeydown=e=>{
 if(e.key==='ArrowRight')next.click();
 if(e.key==='ArrowLeft')previous.click();
};

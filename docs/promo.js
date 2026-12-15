/* ---------- popup on first open: help spread the app ---------- */
/* Shown once after the update. «وقت تاني» unlocks after a 5 second countdown; a tap outside only
   closes it once that countdown is over. Either way, closing stores the flag so it never returns. */
let promoTimer=null, promoReady=false;
function promoSeen(){try{return localStorage.promoGod1==='1'}catch(e){return true}}
function promoClose(){
 try{localStorage.promoGod1='1'}catch(e){}
 if(promoTimer){clearInterval(promoTimer);promoTimer=null}
 const o=$('#promo');
 if(o){o.classList.remove('on');setTimeout(()=>{try{o.remove()}catch(e){}},240)}
}
function promoShow(){
 if($('#promo'))return;
 promoReady=false;
 const o=document.createElement('div');
 o.id='promo';o.className='promo';
 o.innerHTML='<div class="promoc">'+
  '<div class="promot">التطبيق ده لوجه الله</div>'+
  '<div class="promob">دليل صلاتك مجاني بالكامل وبدون إعلانات، وعملناه لوجه الله. لو نفعك، ساعدنا إنه يوصل لناس أكتر: شير اللينك مع اللي تعرفه، وتفاعل مع صفحة التطبيق على فيسبوك، لايك وتعليق ومشاركة، لأن ده اللي بيخلي الصفحة توصل لناس جديدة والتطبيق ينتشر.</div>'+
  '<button class="promop" id="promofb">صفحة التطبيق على فيسبوك</button>'+
  '<button class="promos" id="promolater" disabled>وقت تاني (٥)</button>'+
  '</div>';
 document.body.appendChild(o);
 requestAnimationFrame(()=>o.classList.add('on'));
 o.addEventListener('click',e=>{if(e.target===o&&promoReady)promoClose()});
 const b=$('#promofb');if(b)b.onclick=()=>{try{openFB()}catch(e){log('promo fb '+e)}promoClose()};
 const s=$('#promolater');
 if(s){
  let left=5;
  s.onclick=()=>{if(left>0)return;promoClose()};
  if(promoTimer){clearInterval(promoTimer);promoTimer=null}
  promoTimer=setInterval(()=>{
   left--;
   if(left>0){s.textContent='وقت تاني ('+ar(left)+')'}
   else{clearInterval(promoTimer);promoTimer=null;s.textContent='وقت تاني';s.disabled=false;promoReady=true}
  },1000);
 }
}
/* Waits for the first-run tour to finish so two overlays never stack. Gives up quietly for this launch. */
function promoMaybeShow(){
 try{
  if(promoSeen())return;
  let tries=0;
  const t=setInterval(()=>{
   tries++;
   const tour=document.getElementById('turov');
   if(tour&&tries<100)return;
   clearInterval(t);
   if(!tour)promoShow();
  },600);
 }catch(e){}
}

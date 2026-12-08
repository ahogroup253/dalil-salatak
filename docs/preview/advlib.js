/* ---------- نصائح للشباب: الشاشة ---------- */
const ADV_CACHE={bukhari:null,muslim:null};
function advLoad(){
 const need=[];
 ADVICE.forEach(c=>{if(c.k==='h'&&!ADV_CACHE[c.r[0]])need.push(c.r[0])});
 return Promise.all(need.filter((v,i,a)=>a.indexOf(v)===i).map(k=>
  fetch('hadith/'+k+'.json').then(r=>r.json()).then(d=>{ADV_CACHE[k]=d;if(k==='bukhari')window.HADITH_BUKHARI=d;else window.HADITH_MUSLIM=d}).catch(e=>{log('adv load '+k+' '+e)})
 ));
}
function renderAdvice(){
 const el=$('#tab-adv');if(!el)return;
 el.innerHTML='<div class="bar"><button class="back" data-go="more">‹ المزيد</button></div><h2>نصائح للشباب</h2>'+
  '<div class="date">نصيحة عملية ومعاها مصدرها من القرآن أو الصحيحين</div>'+
  '<div id="advlist"><div class="loc">بيتحمّل…</div></div>'+
  '<div class="loc" style="line-height:1.9;margin-top:14px">كل نص شرعي هنا منقول حرفياً من مصادر التطبيق: القرآن من ملف المصحف، والأحاديث من صحيح البخاري وصحيح مسلم بالرقم اللي في الملف. سطر «خطوة عملية» كلامي أنا ومش حكم شرعي.</div>';
 wireBack('tab-adv');
 advLoad().then(()=>{
  const l=$('#advlist');if(!l)return;
  l.innerHTML=ADVICE.map(c=>{
   const tx=advText(c);
   return '<div class="advc" data-aid="'+c.id+'"><div class="advt">'+imgEsc(c.t)+'</div>'+
    '<div class="advq">'+imgEsc(tx)+'</div>'+
    '<div class="advs">'+imgEsc(advSrc(c))+'</div>'+
    '<div class="advi"><b>خطوة عملية:</b> '+imgEsc(c.idea)+'</div>'+
    '<button class="conf advsh" data-aid="'+c.id+'">مشاركة كصورة</button></div>';
  }).join('');
  $$('#advlist .advsh').forEach(b=>b.onclick=()=>openAdvCard(b.dataset.aid));
 }).catch(e=>{const l=$('#advlist');if(l)l.innerHTML='<div class="loc">تعذر تحميل النصائح ('+e+')</div>'});
}
function openAdvCard(id){
 const c=ADVICE.find(x=>x.id===id);if(!c)return;
 const tx=advText(c),src=advSrc(c);
 let o=$('#advcard');if(o)o.remove();
 o=document.createElement('div');o.id='advcard';o.className='modal open';document.body.appendChild(o);
 const paint=()=>{
  let url='';try{url=cardURL({text:tx+'\n\n'+c.idea,src:src,bg:IMG.bg,size:IMG.size})}catch(e){}
  o.innerHTML='<div class="mc ayc"><div class="aych">'+imgEsc(c.t)+'</div>'+
   (url?'<img id="adimg" src="'+url+'" alt="">':'<div class="loc">تعذر رسم الصورة</div>')+
   '<div class="iclb">الخلفية</div><div class="chips icchips">'+CARD_BGS.map(b=>'<button class="chip '+(IMG.bg===b.id?'on':'')+'" data-ibg="'+b.id+'">'+b.n+'</button>').join('')+'</div>'+
   '<div class="iclb">المقاس</div><div class="chips icchips">'+CARD_SIZES.map(s=>'<button class="chip '+(IMG.size===s.id?'on':'')+'" data-isz="'+s.id+'">'+s.n+'</button>').join('')+'</div>'+
   '<div class="aycb"><button class="conf" id="advshare">مشاركة</button>'+
   '<a class="pickb" id="advdl" download="dalil-salatak.png" href="'+url+'">حفظ في الجهاز</a>'+
   '<button class="pickb" id="advx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div></div>';
  $$('#advcard .chip').forEach(b=>b.onclick=()=>{if(b.dataset.ibg){IMG.bg=b.dataset.ibg;IMG.bgTouched=1}if(b.dataset.isz)IMG.size=b.dataset.isz;paint()});
  $('#advx').onclick=()=>o.remove();
  $('#advshare').onclick=async()=>{await cardShareFlow(url,'dalil-salatak.png',()=>o.remove())};
 };
 paint();
}

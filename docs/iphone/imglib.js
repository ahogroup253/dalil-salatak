/* ---------- مكتبة الصور: الشاشة والمحرر وبلوك الصفحة الرئيسية ---------- */

/* ---------- مشاركة/حفظ الصورة: مسار واحد للتطبيق وللمتصفح ---------- */
function cardBlob(url){
 try{
  const s=String(url||'');
  if(s.indexOf('data:')!==0)return null;
  const comma=s.indexOf(',');
  const meta=s.slice(5,comma),b64=s.slice(comma+1);
  const mime=(meta.split(';')[0])||'image/png';
  const bin=atob(b64),n=bin.length,arr=new Uint8Array(n);
  for(let i=0;i<n;i++)arr[i]=bin.charCodeAt(i);
  return new Blob([arr],{type:mime});
 }catch(e){return null}
}
function cardSaveToDevice(url,name){
 try{
  if(window.DalilNative&&DalilNative.saveImage){
   const r=String(DalilNative.saveImage(url));
   if(r==='ok'){try{window.__lastDownload=name||'dalil-salatak.png'}catch(e){}return true}
   return false;
  }
  const a=document.createElement('a');a.href=url;a.download=name||'dalil-salatak.png';
  document.body.appendChild(a);a.click();a.remove();
  try{window.__lastDownload=name||'dalil-salatak.png'}catch(e){}
  return true;
 }catch(e){return false}
}
/* every «حفظ في الجهاز» link goes through the native MediaStore save on the app,
   because a data: URL download does nothing inside the WebView */
document.addEventListener('click',function(e){
 try{
  const a=e.target&&e.target.closest?e.target.closest('a[download]'):null;
  if(!a)return;
  if(!(window.DalilNative&&DalilNative.saveImage))return;
  e.preventDefault();
  const r=String(DalilNative.saveImage(a.getAttribute('href')||''));
  if(r==='ok')updMsg('اتحفظت في الاستوديو · ألبوم DalilSalatak');
  else updMsg('مقدرناش نحفظ الصورة ('+r+') — جرّب زرار «مشاركة»');
 }catch(err){}
},true);
async function cardShareFlow(url,name,onDone){
 name=name||'dalil-salatak.png';
 try{
  if(window.DalilNative&&DalilNative.shareImage){
   const r=String(DalilNative.shareImage(url));
   if(r.startsWith('error')){if(cardSaveToDevice(url,name))updMsg('اتنزلت في التنزيلات');else updMsg('تعذر فتح المشاركة: '+r);return}
   if(onDone)onDone();
   return;
  }
  let file=null;
  try{
   let blob=cardBlob(url);
   if(!blob&&url&&url.indexOf('data:')!==0)blob=await (await fetch(url)).blob();
   if(blob)file=new File([blob],name,{type:blob.type||'image/png'});
  }catch(e){file=null}
  if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:'دليل صلاتك'});if(onDone)onDone();return}
   catch(e){
    if(e&&e.name==='AbortError'){updMsg('المشاركة اتلغت');return}
   }
  }
  if(cardSaveToDevice(url,name))updMsg('اتنزلت في التنزيلات');
  else updMsg('مقدرناش نحفظ الصورة، جرّب زرار «حفظ في الجهاز»');
 }catch(e){log('share '+e);if(cardSaveToDevice(url,name))updMsg('اتنزلت في التنزيلات')}
}

let IMG={cat:'ayah',bg:'navy',size:'post'};
function imgEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function imgCatName(c){return c==='zikr'?'ذكر':c==='dua'?'دعاء':'آية'}
const IMG_CACHE={};
function imgThumb(c,bg,scale){
 const key=c.id+'|'+bg+'|'+scale;
 if(IMG_CACHE[key])return IMG_CACHE[key];
 let url='';
 try{url=cardCanvas({text:c.text,src:c.src,bg:bg,size:'post',scale:scale}).toDataURL('image/jpeg',0.88)}catch(e){url=''}
 const ks=Object.keys(IMG_CACHE);
 if(ks.length>60)delete IMG_CACHE[ks[0]];
 IMG_CACHE[key]=url;return url;
}
function imgFill(root){
 const host=root||document;
 let els=[].slice.call(host.querySelectorAll('img[data-src-iid]')).filter(e=>!e.dataset.done);
 const dbg=(document.documentElement.dataset.theme==='day')?'ivory':'navy';
 const one=e=>{
  if(e.dataset.done)return;e.dataset.done='1';
  const c=imgById(e.getAttribute('data-src-iid'));if(!c)return;
  const bg=e.getAttribute('data-bg')||dbg;
  const small=e.hasAttribute('data-small');
  e.src=imgThumb(c,bg,small?0.5:0.8);
 };
 /* اللي على الشاشة الأول، والباقي وراه على دفعات */
 const vis=e=>{try{const r=e.getBoundingClientRect();return r.top<innerHeight+400}catch(err){return true}};
 const near=els.filter(vis),rest=els.filter(e=>!vis(e));
 els=near.concat(rest);
 let i=0;
 const step=()=>{
  const t0=Date.now();
  while(i<els.length&&Date.now()-t0<60)one(els[i++]);
  if(i<els.length)setTimeout(step,16);
 };
 step();
}

/* ---------- قسم الخلفيات ---------- */
let WALL=null;
function wallLoad(){
 if(WALL)return Promise.resolve(WALL);
 return fetch('wall/wallpapers.json').then(r=>r.json()).then(d=>{WALL=d;return d}).catch(e=>{WALL=[];return []});
}
function wallHTML(list){
 const credit=w=>{let a=String(w.author||'').replace(/\s+/g,' ').trim();a=a.split('(')[0].trim()||a;a=a.replace(/\s+from\s+.*$/i,'').replace(/^attributed to\s+/i,'').trim()||a;if(a.length>28){const c=a.slice(0,28);const k=c.lastIndexOf(' ');a=k>8?c.slice(0,k):c}return imgEsc(a)+'<br>'+imgEsc(w.license)};
 return '<div class="wgrid">'+list.map(w=>'<button class="wgt" data-wid="'+w.id+'"><img src="'+w.file+'" alt=""><span>'+credit(w)+'</span></button>').join('')+'</div>'+
 '<div class="loc" style="line-height:1.9;margin-top:14px">الصور من ويكيميديا كومنز، كل صورة معاها اسم مصورها وترخيصها ورابط صفحتها الأصلية. الصور مرخّصة للاستخدام بإعادة النشر مع ذكر المصدر، والصور دي مصغّرة ١٠٨٠×١٩٢٠ عشان حجم التطبيق.</div>';
}
function openWall(id){
 const list=WALL||[],w=list.find(x=>x.id===id);if(!w)return;
 let o=$('#wallcard');if(o)o.remove();
 o=document.createElement('div');o.id='wallcard';o.className='modal open';document.body.appendChild(o);
 const paint=()=>{
  o.innerHTML='<div class="mc ayc"><div class="aych">خلفية للشاشة</div>'+
   '<img src="'+w.file+'" alt="">'+
   '<div class="wcred">'+imgEsc(w.author)+' · '+imgEsc(w.license)+'<br><span>'+imgEsc(w.source)+'</span></div>'+
   '<div class="aycb"><button class="conf" id="wshare">مشاركة</button>'+
   '<a class="pickb" id="wdl" download="dalil-salatak-wallpaper.jpg" href="'+w.file+'">حفظ كخلفية للشاشة</a>'+
   '<button class="pickb" id="wtext" style="width:100%;background:none;margin-top:8px">اكتب عليها آية أو دعاء</button>'+
   '<button class="pickb" id="wx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div></div>';
  $('#wx').onclick=()=>o.remove();
  $('#wshare').onclick=async()=>{await cardShareFlow(w.file,'dalil-salatak-wallpaper.jpg',null)};
  $('#wtext').onclick=()=>pickTextForWall(w);
 };
 paint();
}
function pickTextForWall(w){
 let o=$('#wallpick');if(o)o.remove();
 o=document.createElement('div');o.id='wallpick';o.className='modal open';document.body.appendChild(o);
 const cards=imgAll().filter(c=>c.cat==='ayah').slice(0,48);
 o.innerHTML='<div class="mc ayc"><div class="aych">اختار آية تكتبها على الصورة</div>'+
  '<div class="wpick">'+cards.map(c=>'<button class="wpk" data-tid="'+c.id+'">'+imgEsc(c.src)+'</button>').join('')+'</div>'+
  '<button class="pickb" id="wpx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div>';
 $('#wpx').onclick=()=>o.remove();
 $$('#wallpick .wpk').forEach(b=>b.onclick=()=>{
  const c=imgById(b.dataset.tid);o.remove();
  openWallText(w,c);
 });
}
function openWallText(w,c){
 let o=$('#walltext');if(o)o.remove();
 o=document.createElement('div');o.id='walltext';o.className='modal open';document.body.appendChild(o);
 o.innerHTML='<div class="mc ayc"><div class="aych">اكتب عليها</div><div class="loc">بيرسم…</div></div>';
 cardPhoto({photo:w.file,text:c.text,src:c.src,size:'story'}).then(url=>{
  o.innerHTML='<div class="mc ayc"><div class="aych">'+imgEsc(c.src)+'</div>'+
   (url?'<img src="'+url+'" alt="">':'<div class="loc">تعذر رسم الصورة</div>')+
   '<div class="aycb"><button class="conf" id="wt share">مشاركة</button>'.replace('wt share','wtshare')+
   '<a class="pickb" id="wtdl" download="dalil-salatak.png" href="'+url+'">حفظ في الجهاز</a>'+
   '<button class="pickb" id="wtx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div></div>';
  $('#wtx').onclick=()=>o.remove();
  $('#wtshare').onclick=async()=>{await cardShareFlow(url,'dalil-salatak.png',()=>o.remove())};
 });
}

function renderImgLib(){
 const el=$('#tab-img');if(!el)return;
 const cats=[['ayah','آيات'],['zikr','أذكار'],['dua','أدعية'],['wall','خلفيات']];
 const list=IMG.cat==='wall'?[]:imgCat(IMG.cat);
 el.innerHTML='<div class="bar"><button class="back" data-go="more">‹ المزيد</button></div><h2>مكتبة الصور</h2>'+
  '<div class="date">آيات وأذكار وأدعية جاهزة للمشاركة</div>'+
  '<div class="chips">'+cats.map(c=>'<button class="chip '+(IMG.cat===c[0]?'on':'')+'" data-ic="'+c[0]+'">'+c[1]+'</button>').join('')+'</div>'+
  (IMG.cat==='wall'?'<div id="wallbox"><div class="loc">بيتحمّل…</div></div>':'<div class="imgrid">'+list.map(c=>'<button class="igt" data-iid="'+c.id+'"><img data-src-iid="'+c.id+'" alt=""><span>'+imgEsc(c.label||imgCatName(c.cat))+'</span></button>').join('')+'</div>')+
  '<div class="loc" style="line-height:1.9;margin-top:14px">الصور بتترسم جوه التطبيق من النصوص اللي فيه، مفيش صور مسحوبة من الإنترنت. تدوس على أي صورة تكبّرها وتغيّر خلفيتها ومقاسها وتشاركها.</div>';
 wireBack('tab-img');
 $$('#tab-img .chip').forEach(b=>b.onclick=()=>{IMG.cat=b.dataset.ic;renderImgLib();el.scrollTop=0});
 $$('#tab-img .igt').forEach(b=>b.onclick=()=>openImgCard(b.dataset.iid));
 if(IMG.cat==='wall'){
  wallLoad().then(list=>{
   const box=$('#wallbox');if(!box)return;
   box.innerHTML=list.length?wallHTML(list):'<div class="loc">الخلفيات مش متاحة دلوقتي</div>';
   $$('#wallbox .wgt').forEach(b=>b.onclick=()=>openWall(b.dataset.wid));
  });
 }else imgFill(el);
}
function openImgCard(id){
 const c=imgById(id);if(!c)return;
 if(!IMG.bgTouched){IMG.bg=(themeResolved()==='day')?'ivory':'navy'}
 imgTouch(id);
 let o=$('#imgcard');if(o)o.remove();
 o=document.createElement('div');o.id='imgcard';o.className='modal open';
 document.body.appendChild(o);
 const paint=()=>{
  let url='';try{url=cardURL({text:c.text,src:c.src,bg:IMG.bg,size:IMG.size})}catch(e){}
  o.innerHTML='<div class="mc ayc"><div class="aych">صورة جاهزة للمشاركة</div>'+
   (url?'<img id="icimg" src="'+url+'" alt="">':'<div class="loc">تعذر رسم الصورة</div>')+
   '<div class="iclb">الخلفية</div><div class="chips icchips">'+CARD_BGS.map(b=>'<button class="chip '+(IMG.bg===b.id?'on':'')+'" data-ibg="'+b.id+'">'+b.n+'</button>').join('')+'</div>'+
   '<div class="iclb">المقاس</div><div class="chips icchips">'+CARD_SIZES.map(s=>'<button class="chip '+(IMG.size===s.id?'on':'')+'" data-isz="'+s.id+'">'+s.n+'</button>').join('')+'</div>'+
   '<div class="aycb"><button class="conf" id="icshare">مشاركة</button>'+
   '<a class="pickb" id="icdl" download="dalil-salatak.png" href="'+url+'">حفظ في الجهاز</a>'+
   '<button class="pickb" id="icx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div></div>';
  $$('#imgcard .chip').forEach(b=>b.onclick=()=>{if(b.dataset.ibg){IMG.bg=b.dataset.ibg;IMG.bgTouched=1}if(b.dataset.isz)IMG.size=b.dataset.isz;paint()});
  $('#icx').onclick=()=>o.remove();
  $('#icshare').onclick=async()=>{
   await cardShareFlow(url,'dalil-salatak.png',()=>o.remove());
  };
 };
 paint();
}
function imgHomeHTML(){
 let rec=[];try{rec=imgRecent()}catch(e){return ''}
 if(!rec.length)return '';
 const th=rec.slice(0,5).map(c=>'<button class="pith" data-iid="'+c.id+'"><img data-src-iid="'+c.id+'" data-small alt=""><span>'+imgEsc(c.label||imgCatName(c.cat))+'</span></button>').join('');
 return '<div class="pimgb"><div class="pimgbh"><div class="mt">مكتبة الصور</div><button class="pimgl" id="homeimg">المكتبة ›</button></div><div class="pimgrow">'+th+'</div></div>';
}
function imgWireHome(){
 try{
  $$('#tab-prayer .pith').forEach(b=>b.onclick=()=>openImgCard(b.dataset.iid));
  const l=$('#homeimg');if(l)l.onclick=()=>goTab('img');
  imgFill($('#tab-prayer'));
 }catch(e){log('img home '+e)}
}

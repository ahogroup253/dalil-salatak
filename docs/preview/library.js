/* ---------- المكتبة الإسلامية ---------- */
const LIB_BOOKS=[
 {id:'nawawi40',t:'الأربعون النووية',a:'الإمام يحيى بن شرف النووي (ت 676هـ)',d:'أحاديث في أصول الدين، ومعها زيادات الحافظ ابن رجب',src:'نسخة «الأربعين النووية مع زيادات ابن رجب» المحققة (تحقيق الشربيني بن فايق الشربيني) — مشروع OpenITI'},
 {id:'qisas',t:'قصص الأنبياء',a:'الحافظ ابن كثير (ت 774هـ)',d:'قصص الأنبياء عليهم السلام',src:'كتاب «قصص الأنبياء» لابن كثير، طبعة محققة — مشروع OpenITI'},
 {id:'sira',t:'السيرة النبوية',a:'الحافظ ابن كثير (ت 774هـ)',d:'فصول من سيرة النبي ﷺ ومغازيه',src:'«فصول من السيرة النبوية» لابن كثير — مشروع OpenITI'},
 {id:'cumda',t:'عمدة الفقه',a:'موفق الدين ابن قدامة المقدسي (ت 620هـ)',d:'فقه مبسّط في العبادات والمعاملات',src:'كتاب «عمدة الفقه» لابن قدامة — مشروع OpenITI'}
];
let LIB={book:null,ch:-1,cache:{}};
function libLoad(id){
 if(LIB.cache[id])return Promise.resolve(LIB.cache[id]);
 return fetch('library/'+id+'.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(d=>{LIB.cache[id]=d;return d});
}
function renderLibrary(){
 const el=$('#tab-lib');if(!el)return;
 if(LIB.book&&LIB.ch>=0)return libChapter(el);
 if(LIB.book)return libChapters(el);
 const cards=LIB_BOOKS.map(b=>`<button class="libcard" data-b="${b.id}"><b>${b.t}</b><small>${b.a}</small><span>${b.d}</span></button>`).join('');
 el.innerHTML=`<h2>المكتبة</h2><div class="date">كتب في السيرة والقصص والحديث والفقه</div>
 <div class="libgrid">${cards}</div>
 <div class="loc" style="line-height:1.9;margin-top:14px">كل النصوص منقولة كما هي من كتبها المطبوعة المحققة، من غير زيادة ولا تعديل، ومصدر كل كتاب مكتوب جوه صفحاته.</div>`;
 $$('#tab-lib .libcard').forEach(b=>b.onclick=()=>{LIB.book=b.dataset.b;LIB.ch=-1;renderLibrary();el.scrollTop=0});
}
function libChapters(el){
 const b=LIB_BOOKS.find(x=>x.id===LIB.book)||{};
 el.innerHTML=`<div class="bar"><button class="back" id="libback">‹ المكتبة</button><button class="back" id="libtop">أول الكتاب</button></div>
 <div class="sname">${b.t}</div><div class="date" style="margin-bottom:10px">${b.a}</div>
 <div id="liblist" class="liblist"><div class="loc">بيتحمّل…</div></div>
 <div class="libsrc">المصدر: ${b.src}</div>`;
 $('#libback').onclick=()=>{LIB.book=null;LIB.ch=-1;renderLibrary()};
 $('#libtop').onclick=()=>{LIB.ch=0;renderLibrary();el.scrollTop=0};
 libLoad(LIB.book).then(d=>{
  const l=$('#liblist');if(!l)return;
  l.innerHTML=d.ch.map((c,i)=>`<button class="libch" data-i="${i}"><i>${i+1}</i><span>${c.h||'باب'}</span></button>`).join('');
  $$('#liblist .libch').forEach(x=>x.onclick=()=>{LIB.ch=+x.dataset.i;renderLibrary();el.scrollTop=0});
 }).catch(e=>{const l=$('#liblist');if(l)l.innerHTML='<div class="loc">تعذر تحميل الكتاب ('+e+')</div>'});
}
function libChapter(el){
 const b=LIB_BOOKS.find(x=>x.id===LIB.book)||{};
 el.innerHTML=`<div class="bar"><button class="back" id="libback">‹ الفصول</button></div><div class="loc">بيتحمّل…</div>`;
 libLoad(LIB.book).then(d=>{
  const c=d.ch[LIB.ch]||{h:'',p:[]};
  el.innerHTML=`<div class="bar"><button class="back" id="libback">‹ الفصول</button></div>
   <div class="sname" style="font-size:19px">${c.h||''}</div>
   <div class="libtx">${c.p.map(p=>`<p>${esc2(p)}</p>`).join('')}</div>
   <div class="libnav"><button id="libprev" ${LIB.ch<=0?'disabled':''}>‹ السابق</button><button id="libnext" ${LIB.ch>=d.ch.length-1?'disabled':''}>التالي ›</button></div>`;
  $('#libback').onclick=()=>{LIB.ch=-1;renderLibrary();el.scrollTop=0};
  const tp=$('#libtop');if(tp)tp.onclick=()=>{LIB.ch=-1;renderLibrary();el.scrollTop=0};
  const pv=$('#libprev'),nx=$('#libnext');
  if(pv)pv.onclick=()=>{if(LIB.ch>0){LIB.ch--;renderLibrary();el.scrollTop=0}};
  if(nx)nx.onclick=()=>{if(LIB.ch<d.ch.length-1){LIB.ch++;renderLibrary();el.scrollTop=0}};
 }).catch(e=>{el.innerHTML='<div class="loc">تعذر تحميل الكتاب ('+e+')</div>'});
}

/* ---------- المكتبة الإسلامية ---------- */
const LIB_BOOKS=[
 {id:'nawawi40',t:'الأربعون النووية',a:'الإمام يحيى بن شرف النووي (ت 676هـ)',d:'أحاديث في أصول الدين، ومعها زيادات الحافظ ابن رجب',src:'الأربعون النووية مع زيادات ابن رجب، تحقيق الشربيني بن فايق الشربيني، راجعه وقدّم له مصطفى العدوي — ملف المكتبة الشاملة رقم 147927 في مشروع OpenITI',sh:147927,ed:'تحقيق الشربيني بن فايق الشربيني، تقديم مصطفى العدوي'},
 {id:'qisas',t:'قصص الأنبياء',a:'الحافظ ابن كثير (ت 774هـ)',d:'قصص الأنبياء عليهم السلام',src:'قصص الأنبياء لابن كثير — ملف المكتبة الشاملة رقم 932 في مشروع OpenITI',sh:932,ed:'نص الكتاب كما ورد في المكتبة الشاملة، بلا مقدمة ناشر ولا حواشي محقق'},
 {id:'sira',t:'السيرة النبوية',a:'الحافظ ابن كثير (ت 774هـ)',d:'فصول من سيرة النبي ﷺ ومغازيه',src:'الفصول في سيرة الرسول ﷺ لابن كثير — ملف المكتبة الشاملة رقم 9241 في مشروع OpenITI',sh:9241,ed:'نص الكتاب كما ورد في المكتبة الشاملة، بلا مقدمة ناشر ولا حواشي محقق'},
 {id:'cumda',t:'عمدة الفقه',a:'موفق الدين ابن قدامة المقدسي (ت 620هـ)',d:'فقه مبسّط في العبادات والمعاملات',src:'عمدة الفقه لابن قدامة المقدسي — ملف المكتبة الشاملة رقم 11315 في مشروع OpenITI',sh:11315,ed:'نص الكتاب كما ورد في المكتبة الشاملة، بلا مقدمة ناشر ولا حواشي محقق'}
];
let LIB={book:null,ch:-1,cache:{},credits:false};
function libLoad(id){
 if(LIB.cache[id])return Promise.resolve(LIB.cache[id]);
 return fetch('library/'+id+'.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(d=>{LIB.cache[id]=d;return d});
}
function renderLibrary(){
 const el=$('#tab-lib');if(!el)return;
 if(LIB.credits)return renderCredits(el);
 if(LIB.book&&LIB.ch>=0)return libChapter(el);
 if(LIB.book)return libChapters(el);
 const cards=LIB_BOOKS.map(b=>`<button class="libcard" data-b="${b.id}"><b>${b.t}</b><small>${b.a}</small><span>${b.d}</span></button>`).join('');
 el.innerHTML=`<h2>المكتبة</h2><div class="date">كتب في السيرة والقصص والحديث والفقه</div>
 <div class="libgrid">${cards}</div>
 <div class="loc" style="line-height:1.9;margin-top:14px">النصوص منقولة كما هي من مصادرها الرقمية، من غير زيادة ولا تعديل في المتون، ومصدر كل كتاب مكتوب جوه صفحاته.</div>
 <button class="pickb" id="libcred" style="width:100%;margin-top:10px;background:none">المصادر والحقوق</button>`;
 $$('#tab-lib .libcard').forEach(b=>b.onclick=()=>{LIB.credits=false;LIB.book=b.dataset.b;LIB.ch=-1;renderLibrary();el.scrollTop=0});
 const cr=$('#libcred');if(cr)cr.onclick=()=>renderCredits(el);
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

function renderCredits(el){
 LIB.credits=true;
 const L=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
 const cards=LIB_BOOKS.map(b=>`<div class="libsrc" style="margin-bottom:14px">
 <b style="color:var(--gold)">${b.t}</b> — ${b.a}<br>
 الطبعة: ${b.ed}<br>
 المصدر الرقمي: ${b.src}${b.sh?`<br>${L('https://shamela.ws/index.php/book/'+b.sh,'صفحة الكتاب في المكتبة الشاملة')}`:''}
 </div>`).join('');
 el.innerHTML=`<div class="bar"><button class="back" id="libback">‹ المكتبة</button></div>
 <h2>المصادر والحقوق</h2>
 <div class="loc" style="line-height:1.9">كل نصوص المكتبة منقولة من مشروع ${L('https://openiti.org','OpenITI')}، وأصلها الرقمي من ${L('https://shamela.ws','المكتبة الشاملة')}. المشروع منشور برخصة المشاع الإبداعي «نسب المصنف — غير تجاري — الترخيص بالمثل 4.0» ${L('https://creativecommons.org/licenses/by-nc-sa/4.0/','CC BY-NC-SA 4.0')}، وشروطها: ذكر المصدر، ورابط الرخصة، وبيان التغييرات. والتطبيق مجاني وغير تجاري: بلا إعلانات ولا بيع ولا اشتراك.</div>
 <h3 class="sec">التغييرات التي أُجريت</h3>
 <div class="loc" style="line-height:1.9">حُذفت علامات (*) الفاصلة التي في ملف المصدر، وحُذف تقديم الناشر ومقدمة المحقق من كتاب الأربعين النووية. لم يُغيَّر حرف من المتون، وما بقي من أرقام صفحات في بعض النصوص فهو من ملف المصدر كما ورد.</div>
 <h3 class="sec">الكتب</h3>
 ${cards}
 <div class="loc" style="line-height:1.9;margin-top:10px">الكتب المذكورة مؤلفات تراثية انتهى عنها حق المؤلف، والنصوص هنا منقولة من نسخها الرقمية بلا مقدمة ناشر ولا حواشي محقق.</div>`;
 const bk=$('#libback');if(bk)bk.onclick=()=>{LIB.credits=false;LIB.book=null;LIB.ch=-1;renderLibrary()};
}

/* رجوع الهاتف: يمشي جوه المكتبة خطوة خطوة قبل ما يخرج منها */
function libBack(){
 const el=$('#tab-lib');if(!el||!el.classList.contains('active'))return false;
 if(!LIB.credits&&!LIB.book)return false;
 if(LIB.credits){LIB.credits=false;renderLibrary();el.scrollTop=0;return true}
 if(LIB.ch>=0){LIB.ch=-1;renderLibrary();el.scrollTop=0;return true}
 LIB.book=null;LIB.ch=-1;renderLibrary();el.scrollTop=0;return true;
}
window.__BACKHOOKS=window.__BACKHOOKS||[];
window.__BACKHOOKS.push(libBack);

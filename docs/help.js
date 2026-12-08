/* ---------- help: guide, quick tour, FAQ, support ---------- */
const SUPPORT_EMAIL='ahogroup253@gmail.com';
const TOUR=[
 {t:'مواقيت الصلاة',d:'التطبيق بيحسب المواقيت من موقعك، والعداد بيعد للصلاة الجاية. الزرار الذهبي بيشغّل صوت الأذان.'},
 {t:'المصحف والعلامة',d:'اضغط على أي آية عشان تحط علامة، والتطبيق هيفكرك تكمل من نفس المكان اللي وقفت عنده.'},
 {t:'الأذكار والأحاديث',d:'اضغط على الذكر عشان يكبّر، وأزرار التنقّل بتوديك للقسم اللي بعده.'},
 {t:'المزيد والإعدادات',d:'من «المزيد» تلاقي القبلة والمسبحة والتقويم وأسماء الله الحسنى. ومن «الإعدادات» تغيّر صوت الأذان والخلفية والصلوات الصامتة.'},
 {t:'التحديث',d:'لما تنزل نسخة جديدة هيظهرلك إشعار جوه التطبيق، وتقدر تحدّث بضغطة من غير ما تنزّل الملف بإيدك.'}
];
function supInfo(){let v='',m='';try{if(IS_NATIVE){const j=JSON.parse(NB.appVersion());v=j&&j.name?String(j.name):'';const s=JSON.parse(NB.status());m=s&&s.model?String(s.model):''}}catch(e){}return {v:v,m:m}}
function supBody(){const i=supInfo();return 'السلام عليكم،\nفي مشكلة في تطبيق دليل صلاتك:\n\n(اكتب المشكلة هنا بالتفصيل)\n\n---\nنسخة التطبيق: '+(i.v||'')+(i.m?'\nالموبايل: '+i.m:'')}
function supCard(){
 if(!SUPPORT_EMAIL)return `<div class="sup"><b style="color:#f3dc8a;font-size:14px">إيميل الدعم</b><div style="font-size:12.5px;opacity:.7;margin-top:7px;line-height:1.9">مكانه هنا، ويتحدد قبل النشر.</div></div>`;
 return `<div class="sup"><div style="font-size:12.5px;opacity:.85;margin:0 0 11px;line-height:1.9">ابعتلنا إيميل واكتب إيه اللي حصل بالتفصيل، وهنرد عليك.</div>
 <div style="font-size:14.5px;direction:ltr;margin-bottom:12px">${esc(SUPPORT_EMAIL)}</div>
 <button class="pickb" id="supmail" style="width:100%;background:none">📧 ابعت إيميل للدعم</button>
 <button class="pickb" id="supcopy" style="width:100%;background:none;margin-top:8px">📋 انسخ الإيميل</button></div>`;
}
const STEPS=[
 ['الصلاحيات','أول ما تفتح التطبيق بتظهر شاشة الصلاحيات. اضغط «منح الصلاحيات» ووافق على الكل. من غيرها الإشعارات والأذان مش هيشتغلوا.'],
 ['الموقع','التطبيق بياخد موقعك التقريبي عشان يحسب المواقيت واتجاه القبلة. الحساب كله بيتم على تلفونك.'],
 ['شاشة الصلاة','فيها الصلاة الجاية وعداد تنازلي ومواقيت اليوم كلها. الزرار الذهبي بيشغّل صوت الأذان.'],
 ['المصحف','اختار السورة، واضغط على أي آية عشان تحط علامة، وترجع تكمل من نفس المكان بعدين.'],
 ['الأذكار والأحاديث','كل قسم فيه أزرار تنقّل، واضغط على الذكر عشان يكبّر وتقراه براحتك.'],
 ['المزيد','القبلة، المسبحة، التقويم الهجري، أسماء الله الحسنى، والاستماع للتلاوات.'],
 ['الإعدادات','صوت الأذان والخلفية والصلوات الصامتة وتنبيه «اقتربت صلاة»، وفيه سجل تنبيهات لو الأذان فاتك.'],
 ['التحديث','لما تنزل نسخة جديدة هيجيلك إشعار جوه التطبيق، وتحدّث بضغطة. وفي زرار «التحقق من التحديث» في الإعدادات.']
];
const FAQ=[
 ['الإشعارات مش ظاهرة أو الأذان مش بيصوّت','افتح إعدادات الموبايل > التطبيقات > دليل صلاتك > الإشعارات، وفعّل «السماح بالإشعارات» و«التنبيهات». وبعدها شيل التطبيق من توفير البطارية وفعّل التشغيل التلقائي.'],
 ['الأذان بيصوّت والتطبيق مفتوح بس','ده تقييد البطارية. من إعدادات الموبايل > البطارية > إدارة تشغيل التطبيقات، خلي «دليل صلاتك» يشتغل في الخلفية ومن غير تقييد. وعلى أونر وهواوي فعّل «التشغيل التلقائي» كمان.'],
 ['المواقيت مش مظبوطة','التطبيق بيحسب بطريقة الهيئة المصرية العامة للمساحة، وبياخد موقعك من صلاحية الموقع. اتأكد إن الصلاحية مفعّلة والموقع شغال، وبعدها اقفل التطبيق وافتحه تاني.'],
 ['القبلة مش مظبوطة','عاير البوصلة بحركة ٨ في الهوا، وابعد عن المعادن والأجهزة. الحساس محتاج كام ثانية عشان يستقر.'],
 ['التحديث مش بيتثبت','لازم تسمح للتطبيق بتثبيت تطبيقات من مصدر غير معروف: إعدادات > التطبيقات > دليل صلاتك > «تثبيت تطبيقات غير معروفة». وسيب التطبيق مفتوح وقت التحميل. لو ظهر تحذير Play Protect اختار «تثبيت على أي حال».'],
 ['التلاوة أو البث المباشر مش شغال','الاتنين محتاجين إنترنت. جرب تلاوة تانية أو افتح البث تاني، ولو النت ضعيف استنى شوية.'],
 ['التطبيق بيتقفل لوحده أو بيفتح متأخر','ده تقييد البطارية برضه. فعّل التشغيل التلقائي للتطبيق، وشيله من قائمة التطبيقات اللي بتتقفل في الخلفية.'],
 ['عايز أشيل علامة المصحف','اضغط على نفس الآية تاني، والعلامة هتتشال.'],
 ['إزاي أعرف الأذان فات ليه','من الإعدادات > «سجل التنبيهات». لو الأذان فات ومفيش سطر متسجل في وقته، يبقى الموبايل قفل التنبيه، فراجع البطارية.'],
 ['التطبيق واقف على شاشة الصلاحيات','اضغط «منح الصلاحيات» تاني. ولو صلاحية مش بتفتح، افتحها بإيدك من إعدادات الموبايل > التطبيقات > دليل صلاتك > الصلاحيات.']
];
function renderHelp(){
 $('#tab-help').innerHTML=backBtn('المساعدة والأسئلة')+`<div class="date">دليل سريع وأسئلة شائعة</div>
 <button class="pickb" id="tourbtn" style="width:100%;background:none">▶ اعرض الجولة السريعة</button>
 <h3 class="sec">خطوة بخطوة</h3><div class="steps">${STEPS.map(([t,d],i)=>`<div class="stp"><span class="stn">${ar(i+1)}</span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div>
 <h3 class="sec">أسئلة وأجوبة</h3><div class="faq">${FAQ.map(([q,a])=>`<details><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}</div>
 <h3 class="sec">لو المشكلة لسه موجودة</h3>${supCard()}
 <div class="loc" style="line-height:1.9;margin-top:16px">لو حاجة وقفت معاك، اقرا السؤال اللي شبه مشكلتك الأول. ولو لسه، ابعتلنا إيميل ومتنساش تكتب نسخة التطبيق ونوع الموبايل.</div>`;
 wireBack('tab-help');
 const tb=$('#tourbtn');if(tb)tb.onclick=()=>startTour(true);
 const sm=$('#supmail');
 if(sm)sm.onclick=()=>{let r='';try{r=IS_NATIVE?String(NB.mail(SUPPORT_EMAIL,'مشكلة في تطبيق دليل صلاتك',supBody())):'nomail'}catch(e){r='error:'+e}
  if(r==='ok')updMsg('فتحنا تطبيق الإيميل، اكتب المشكلة وابعت.');
  else if(IS_NATIVE)updMsg('مفيش تطبيق إيميل على الموبايل. انسخ الإيميل وابعت من أي مكان.');
  else updMsg('الإيميل: '+SUPPORT_EMAIL)};
 const sc=$('#supcopy');
 if(sc)sc.onclick=()=>{const done=()=>updMsg('اتنسخ الإيميل ✓');try{if(navigator.clipboard)navigator.clipboard.writeText(SUPPORT_EMAIL).then(done,()=>updMsg(SUPPORT_EMAIL));else updMsg(SUPPORT_EMAIL)}catch(e){updMsg(SUPPORT_EMAIL)}};
}
let tourIdx=0;
function startTour(manual){
 tourIdx=0;
 let o=$('#turov');if(o)o.remove();
 o=document.createElement('div');o.id='turov';o.className='tour';document.body.appendChild(o);
 const draw=()=>{
  const s=TOUR[tourIdx],last=tourIdx===TOUR.length-1;
  o.innerHTML=`<div class="tourc"><div style="font-size:11.5px;color:#d4af37;margin-bottom:8px">جولة سريعة · ${ar(tourIdx+1)} من ${ar(TOUR.length)}</div>
  <div style="font-size:18px;color:#f3dc8a;margin-bottom:9px">${s.t}</div>
  <div style="font-size:13.5px;line-height:2;opacity:.9;margin-bottom:16px">${s.d}</div>
  <button id="tournext" style="width:100%;padding:12px;border-radius:12px;border:0;background:linear-gradient(135deg,#f7e7a1,#d4af37);color:#0b1a33;font:bold 14.5px Cairo,sans-serif">${last?'تم':'التالي'}</button>
  <button id="tourskip" style="width:100%;padding:10px;margin-top:8px;border-radius:12px;border:1px solid #3a5a86;background:none;color:#cfe0ff;font:13.5px Cairo,sans-serif">${last?'':'تخطّي'}</button></div>`;
  $('#tournext').onclick=()=>{if(last){localStorage.tourDone='1';o.remove()}else{tourIdx++;draw()}};
  $('#tourskip').onclick=()=>{localStorage.tourDone='1';o.remove()};
 };
 draw();
}

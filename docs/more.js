/* ---------- more: menu, qibla, tasbih, hijri calendar, names, bookmark ---------- */
const SUB={hadith:1,live:1,set:1,qibla:1,tasbih:1,cal:1,mtime:1,lib:1,rare:1,names:1,help:1,img:1,adv:1,about:1};
function backBtn(t){return `<button class="back" data-go="more">‹ المزيد</button><h2>${t}</h2>`}
function wireBack(id){$$('#'+id+' .back').forEach(b=>b.onclick=()=>navBack())}
function openFB(){const u='https://www.facebook.com/dalelslatk';try{if(IS_NATIVE)NB.openUrl(u);else window.open(u,'_blank')}catch(e){log('open fb '+e)}}
const IC={'img': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="24" height="20" rx="3"/><circle cx="11" cy="13" r="2.4"/><path d="M4 23l7-6 5 4 4-3 8 6"/></svg>', 'adv': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4.5h13l4 4V27a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 017 27V6a1.5 1.5 0 011-1.5z"/><path d="M11 12h9M11 17h9M11 22h5"/><path d="M20.5 4.5V9H25"/></svg>', 'hadith': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h12.5L25 9v19.5H7z"/><path d="M19 3.5V9h6M11 15h10M11 19.5h10M11 24h6"/></svg>', 'listen': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19v-3a11 11 0 0122 0v3M5 19h4v7H7a2 2 0 01-2-2zM27 19h-4v7h2a2 2 0 002-2z"/></svg>', 'live': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="24" height="16" rx="3"/><path d="M13 11l7 5-7 5zM10 27h12"/></svg>', 'qibla': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12"/><path d="M16 6l3 10-3 10-3-10z"/><circle cx="16" cy="16" r="1.5"/></svg>', 'tasbih': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="6" r="2.5"/><circle cx="24" cy="11" r="2.5"/><circle cx="24" cy="21" r="2.5"/><circle cx="16" cy="26" r="2.5"/><circle cx="8" cy="21" r="2.5"/><circle cx="8" cy="11" r="2.5"/></svg>', 'cal': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="24" height="21" rx="3"/><path d="M4 13h24M10 4v6M22 4v6M16 17l1.500 3 3.300.5-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.5z"/></svg>', 'names': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l3.500 9.500L29 16l-9.500 3.500L16 29l-3.500-9.500L3 16l9.500-3.500z"/></svg>', 'set': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="4.500"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.800 6.800l3.500 3.500M21.700 21.700l3.500 3.500M6.800 25.200l3.500-3.500M21.700 10.300l3.500-3.500"/></svg>', 'fb': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12"/><path d="M18.6 27V17.6h3.1l.5-3.6h-3.6v-2.3c0-1 .3-1.7 1.8-1.7h1.9V6.8c-.3 0-1.5-.1-2.9-.1-2.9 0-4.8 1.7-4.8 4.9v2.4h-3.1v3.6h3.1V27"/></svg>', 'help': '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="url(#gg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="11"/><path d="M12 12.5a4 4 0 116.5 3.2c-1.2.9-2 1.5-2 3.3"/><circle cx="16.2" cy="24" r="1.4" fill="url(#gg)" stroke="none"/></svg>'};
const MG=[
 ['الذكر والمواقيت',[['tasbih','tasbih','السبحة','عدّاد'],['qibla','qibla','القبلة','بوصلة'],['cal','cal','التقويم الهجري','المناسبات'],['mtime','cal','مواقيت الشهر','مواقيت الصلاة كل يوم'],['names','names','أسماء الله الحسنى','٩٩ اسمًا']]],
 ['الاستماع والقرآن',[['live','live','إذاعة القرآن الكريم','بث مباشر'],['rare','listen','تسجيلات نادرة','تلاوات الشيوخ المصريين'],['lib','hadith','المكتبة الإسلامية','سيرة وقصص وفقه'],['hadith','hadith','الأحاديث','أحاديث نبوية']]],
 ['مشاركة ونصائح',[['img','img','مكتبة الصور','آيات وأذكار وأدعية للمشاركة'],['adv','adv','نصائح للشباب','نصائح بمصادرها']]],
 ['التطبيق',[['set','set','الإعدادات','الأذان والمظهر'],['help','help','المساعدة والأسئلة','دليل وأسئلة شائعة'],['about','names','حول التطبيق','النسخة والمطوّر'],['fb','fb','تابعنا على فيسبوك','صفحتنا على فيسبوك']]]
];
function moreGroup(){const v=+localStorage.moreg;return (v>=0&&v<MG.length)?v:0}
function renderMore(){
 const gi=moreGroup();
 $('#tab-more').innerHTML=`<h2>المزيد</h2><div class="date">كل خدمات التطبيق</div>`
  +`<div class="chips" style="flex-wrap:wrap">${MG.map((g,j)=>`<button class="chip ${j===gi?'on':''}" data-g="${j}">${g[0]}</button>`).join('')}</div>`
  +`<div class="tiles">${MG[gi][1].map(([k,i,n,s])=>`<button class="tile" data-go="${k}"><span class="ti">${IC[i]}</span><b>${n}</b><small>${s}</small></button>`).join('')}</div>`
;
 $$('#tab-more .chip').forEach(b=>b.onclick=()=>{localStorage.moreg=+b.dataset.g;renderMore()});
 $$('#tab-more .tile').forEach(b=>b.onclick=()=>{const g=b.dataset.go;if(g==='fb')return openFB();goTab(g)});
}
/* month prayer times */
let mtOff=0;
function renderMonthTimes(){
 const now=new Date();const base=new Date(now.getFullYear(),now.getMonth()+mtOff,1);
 const ym=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{month:'long',year:'numeric'}).format(base);
 const dim=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();
 const rows=[];
 for(let d=1;d<=dim;d++){
  const day=new Date(base.getFullYear(),base.getMonth(),d);const t=times(day);
  const isT=day.toDateString()===now.toDateString();
  rows.push(`<tr class="${isT?'td':''}"><td class="dd">${d}<small>${new Intl.DateTimeFormat('ar-EG',{weekday:'short'}).format(day)}</small></td>
   <td>${fmt(t.fajr)}</td><td>${fmt(t.sunrise)}</td><td>${fmt(t.dhuhr)}</td><td>${fmt(t.asr)}</td><td>${fmt(t.maghrib)}</td><td>${fmt(t.isha)}</td></tr>`);
 }
 $('#tab-mtime').innerHTML=backBtn('مواقيت الشهر')+`<div class="calh"><button id="mtp">›</button><div><b>${ym}</b><small>${methodName()}</small></div><button id="mtn">‹</button></div>
 <div class="mtwrap"><table class="mtt"><thead><tr><th>اليوم</th><th>الفجر</th><th>الشروق</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
 <div class="loc" style="line-height:1.9;margin-top:12px">المواقيت محسوبة لموقعك (${placeName()}) بطريقة ${methodName()}. التوقيت حسب ساعة الموبايل.</div>`;
 wireBack('tab-mtime');
 $('#mtn').onclick=()=>{mtOff++;renderMonthTimes()};$('#mtp').onclick=()=>{mtOff--;renderMonthTimes()};
}
/* qibla */
const KAABA={lat:21.422487,lon:39.826206};
function qiblaBearing(la,lo){const r=Math.PI/180,p1=la*r,p2=KAABA.lat*r,dl=(KAABA.lon-lo)*r;
 const y=Math.sin(dl)*Math.cos(p2),x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);return(Math.atan2(y,x)/r+360)%360}
let qHead=null,qOn=false,qBearing=0,qGot=false,qTimer=null,qNoSensor=false;
function qScreenAngle(){try{const a=screen.orientation&&screen.orientation.angle;
 if(typeof a==='number')return a;if(typeof window.orientation==='number')return (window.orientation+360)%360}catch(e){}return 0}
function qPaint(d){
 const dial=$('#qdial'),msg=$('#qmsg');if(!dial)return;
 dial.style.transform='rotate('+(-d)+'deg)';
 const diff=Math.abs(((qBearing-d+540)%360)-180);
 if(msg)msg.textContent=diff<6?'أنت في اتجاه القبلة ✓':'لف الموبايل لحد ما السهم الذهبي يبقى لفوق.';
 dial.classList.toggle('ok',diff<6);
}
/* raw = اتجاه الموبايل من الشمال المغناطيسي (عقارب الساعة)؛ بنطرح زاوية دوران الشاشة عشان السهم يتحسب في إحداثيات الشاشة */
function qApply(raw){
 if(raw==null||isNaN(raw))return;
 const d=(raw-qScreenAngle()+360)%360;
 if(qHead==null)qHead=d;else{const df=((d-qHead+540)%360)-180;qHead=(qHead+df*0.25+360)%360}
 qGot=true;qNoSensor=false;qPaint(qHead);
}
function qNativeTick(){
 const tab=$('#tab-qibla');
 if(!tab||!tab.classList.contains('active')){if(qTimer){clearInterval(qTimer);qTimer=null}return}
 try{const j=JSON.parse(NB.heading());
  if(j&&j.ok&&j.deg>=0)qApply(j.deg);else if(!qGot)qNoSensor=true;
 }catch(e){log('qibla native '+e)}
}
function qNativeStart(){
 if(qTimer)return;
 if(typeof NB==='undefined'||!NB.heading)return;
 qNativeTick();qTimer=setInterval(qNativeTick,180);
}
function qiblaAttach(){
 if(qOn)return;qOn=true;
 const h=e=>{
  const tab=$('#tab-qibla');if(!tab||!tab.classList.contains('active'))return;
  let raw=null;
  if(e.webkitCompassHeading!=null&&!isNaN(e.webkitCompassHeading))raw=e.webkitCompassHeading;
  else if((e.type==='deviceorientationabsolute'||e.absolute===true)&&e.alpha!=null&&!isNaN(e.alpha))raw=(360-e.alpha)%360;
  /* الحدث العادي alpha نسبي من لحظة فتح الصفحة ومش اتجاه بوصلة، فمش بنستخدمه */
  if(raw!=null)qApply(raw);
 };
 window.addEventListener('deviceorientationabsolute',h,true);
 window.addEventListener('deviceorientation',h,true);
 qNativeStart();
}
function renderQibla(){
 const b=qiblaBearing(coords.latitude,coords.longitude);
 qBearing=b;qGot=false;qHead=null;qNoSensor=false;
 $('#tab-qibla').innerHTML=backBtn('اتجاه القبلة')+`<div class="qwrap"><div class="qdial" id="qdial"><div class="qn">N</div><div class="qk" id="qk" style="transform:rotate(${b}deg)"><i></i></div></div>
 <div class="qdeg">${ar(Math.round(b))}° من الشمال</div>
 <div class="qmsg" id="qmsg">بنقرا من حساس الموبايل…</div>
 <button class="conf" id="qbtn" style="margin-top:12px">تشغيل البوصلة</button></div>
 <div class="loc" style="line-height:1.9">الحساب من موقعك (${ar(coords.latitude.toFixed(2))}، ${ar(coords.longitude.toFixed(2))}) لإحداثيات الكعبة. دقة البوصلة بتتأثر بالمعادن والمغناطيس، ولو السهم مش ثابت حرّك الموبايل في الهواء على شكل ٨.</div>`;
 wireBack('tab-qibla');
 qiblaAttach();
 const btn=$('#qbtn');
 if(btn)btn.onclick=async()=>{
  const msg=$('#qmsg');
  try{
   if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission){
    const r=await DeviceOrientationEvent.requestPermission();
    if(r!=='granted'){if(msg)msg.textContent='المتصفح رفض صلاحية الحساسات. فعّلها من إعدادات الموقع.';return}
   }
  }catch(e){log('qibla perm '+e)}
  qiblaAttach();qNativeStart();
  if(msg&&!qGot)msg.textContent='بنقرا من حساس الموبايل…';
 };
 setTimeout(()=>{
  const m=$('#qmsg');if(!m||qGot)return;
  m.textContent='مفيش قراءة بوصلة من الموبايل ده. الزاوية اللي فوق هي اتجاه القبلة من الشمال، استخدمها مع بوصلة حقيقية.';
 },3000);
}
/* tasbih */
let TS=JSON.parse(localStorage.tasbih||'{"n":0,"t":-1,"p":0,"tot":0}');
/* كل الأذكار بتتقرا من بيانات التطبيق نفسها (DUAS / AZKAR) — مفيش نص بيتكتب هنا */
function tasbihAll(){
 const out=[],A=(window.DUAS&&DUAS.after)||[],C=(window.AZKAR&&AZKAR.common)||[];
 const add=(a,n,s)=>{a=String(a||'').trim();if(!a||out.some(x=>x.a===a))return;out.push({a:a,n:Math.max(1,+n||33),s:String(s||'')})};
 [4,5,6].forEach(i=>{if(A[i])add(A[i].a,33,A[i].s)});
 if(A[0])add(A[0].a,3,A[0].s);
 if(A[2])add(A[2].a,1,A[2].s);
 C.forEach(z=>{if(!z.t)return;if(/سُبْحَانَ اللهِ وَبِحَمْدِهِ|أسْتَغْفِرُ اللهَ|صَلِّ وَسَلِّمْ/.test(z.t))add(z.t,z.n,z.s)});
 return out;
}
function tasbihPresets(){return tasbihAll().map(x=>x.a)}
function tsDay(){if(!TS.d||TS.d!==todayStr()){TS.d=todayStr();TS.tot=0}}
function renderTasbih(){
 const P=tasbihAll();tsDay();
 if(!(TS.p>=0&&TS.p<P.length))TS.p=0;
 const cur=P[TS.p]||{a:'سُبْحَانَ اللهِ',n:33,s:''};
 const tgt=(+TS.t>0?+TS.t:(+cur.n||33));
 const n=+TS.n||0,pct=Math.min(100,Math.round(n/tgt*100));
 const R=52,C2=2*Math.PI*R,off=C2-(pct/100)*C2;
 $('#tab-tasbih').innerHTML=backBtn('السبحة')+`
 <div class="tsw2">
  <div class="tschips">${P.map((x,i)=>`<button class="chip ${TS.p===i?'on':''}" data-p="${i}">${x.a.length>20?x.a.slice(0,20)+'…':x.a}</button>`).join('')}</div>
  <div class="tsdh">${cur.a}</div>
  ${cur.s?`<div class="tssrc">${cur.s}</div>`:''}
  <button id="tsb" class="tsring" aria-label="عدّ">
    <svg viewBox="0 0 120 120" width="200" height="200"><circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(212,175,55,.16)" stroke-width="7"/><circle id="tsring" cx="60" cy="60" r="${R}" fill="none" stroke="#d4af37" stroke-width="7" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="${C2.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>
    <span class="tsnum" id="tsn">${n}</span><span class="tsof" id="tsof">من ${tgt}</span>
  </button>
  <div class="tstg">${[[-1,'عدد الذكر'],[33,'هدف 33'],[99,'هدف 99'],[100,'هدف 100']].map(([t,lb])=>`<button class="chip ${(+TS.t===t||(t===-1&&+TS.t<=0))?'on':''}" data-t="${t}">${lb}</button>`).join('')}</div>
  <div class="tstot">إجمالي النهاردة: <b id="tsto">${TS.tot}</b></div>
  <button id="tsr" class="conf" style="margin-top:10px">تصفير العدّاد</button>
 </div>`;
 wireBack('tab-tasbih');
 const save=()=>{try{localStorage.tasbih=JSON.stringify(TS)}catch(e){}};
 $$('#tab-tasbih [data-p]').forEach(b=>b.onclick=()=>{TS.p=+b.dataset.p;TS.n=0;save();renderTasbih()});
 $$('#tab-tasbih [data-t]').forEach(b=>b.onclick=()=>{TS.t=+b.dataset.t;TS.n=0;save();renderTasbih()});
 $('#tsr').onclick=()=>{TS.n=0;save();renderTasbih()};
 $('#tsb').onclick=()=>{
  TS.n=(+TS.n||0)+1;TS.tot=(+TS.tot||0)+1;
  const done=TS.n>=tgt;
  if(navigator.vibrate)navigator.vibrate(done?[60,50,60,50,60]:14);
  save();
  const el=$('#tsn'),ring=$('#tsring'),of=$('#tsof'),tot=$('#tsto');
  if(el)el.textContent=TS.n;
  if(tot)tot.textContent=TS.tot;
  const p2=Math.min(100,Math.round(TS.n/tgt*100));
  if(ring)ring.setAttribute('stroke-dashoffset',(C2-(p2/100)*C2).toFixed(1));
  if(of)of.textContent=done?'تم العدد ✓':'من '+tgt;
  if(done)setTimeout(()=>{const o=$('#tsof');if(o&&TS.n<tgt)o.textContent='من '+tgt},1600);
 };
}
/* hijri calendar */
const HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'});
const HM=new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura',{month:'long'});
function hp(d){const p={};HF.formatToParts(d).forEach(x=>{if(x.type!=='literal')p[x.type]=+x.value});return p}
let calOff=0;
function renderCal(){
 const today=new Date();today.setHours(12,0,0,0);
 let base=new Date(today);const th=hp(base);base=new Date(base.getTime()-(th.day-1)*864e5);
 for(let i=0;i<Math.abs(calOff);i++){base=calOff>0?new Date(base.getTime()+30*864e5):new Date(base.getTime()-1*864e5);let q=hp(base);base=new Date(base.getTime()-(q.day-1)*864e5)}
 let q=hp(base);if(q.day!==1)base=new Date(base.getTime()-(q.day-1)*864e5);
 const mh=hp(base),days=[];for(let i=0;i<31;i++){const d=new Date(base.getTime()+i*864e5);const h=hp(d);if(h.month!==mh.month)break;days.push({d,h})}
 const EV=window.EVENTS||[];const evOn=h=>EV.find(e=>e.m===h.month&&e.d===h.day);
 const lead=(base.getDay()+1)%7;const W=['س','ح','ن','ث','ر','خ','ج'];
 const cells=[...Array(lead).fill('<span></span>'),...days.map(({d,h})=>{const t=d.toDateString()===today.toDateString(),e=evOn(h);return `<span class="cd ${t?'td':''} ${e?'ev':''}"><b>${ar(h.day)}</b><small>${ar(d.getDate())}</small></span>`})];
 // upcoming
 const up=[];for(const e of EV){for(let i=0;i<400;i++){const d=new Date(today.getTime()+i*864e5);const h=hp(d);if(h.month===e.m&&h.day===e.d){up.push({e,d,i});break}}}
 up.sort((a,b)=>a.i-b.i);
 $('#tab-cal').innerHTML=backBtn('التقويم الهجري')+`<div class="calh"><button id="cp">›</button><div><b>${HM.format(base)} ${ar(mh.year)} هـ</b><small>${new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(base)}</small></div><button id="cn">‹</button></div>
 <div class="cgrid">${W.map(w=>`<span class="cw">${w}</span>`).join('')}${cells.join('')}</div>
 <h3 class="sec">المناسبات القادمة</h3>${up.map(({e,d,i})=>`<div class="row"><span class="n">${e.a}</span><span class="t">${i===0?'اليوم':ar(i)+' يوم'}<small>${new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long'}).format(d)}</small></span></div>`).join('')}
 <div class="loc" style="line-height:1.9;margin-top:12px">التاريخ الهجري بحساب أم القرى وممكن يختلف يوم عن رؤية الهلال في بلدك.</div>`;
 wireBack('tab-cal');$('#cn').onclick=()=>{calOff++;renderCal()};$('#cp').onclick=()=>{calOff--;renderCal()};
}
/* names */
function renderNames(){
 const N=window.NAMES||[];
 $('#tab-names').innerHTML=backBtn('أسماء الله الحسنى')+`<div class="ngrid">${N.map(x=>`<button class="nm9" data-i="${x.i}"><i>${ar(x.i)}</i><b>${x.a}</b></button>`).join('')}</div>`;
 wireBack('tab-names');
 $$('#tab-names .nm9').forEach(b=>b.onclick=()=>{const x=N[+b.dataset.i-1];let m=$('#nmodal');if(!m){m=document.createElement('div');m.id='nmodal';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="mc"><div class="mn">${x.a}</div><p>${x.m}</p><button class="conf" id="nmc">إغلاق</button></div>`;m.classList.add('open');$('#nmc').onclick=()=>m.classList.remove('open')});
}
/* bookmark */
function getBM(){try{return JSON.parse(localStorage.bookmark||'null')}catch(e){return null}}
function bmBanner(){const b=getBM(),el=$('#bmcont');if(!el)return;if(!b||!QURAN){el.classList.add('hidden');return}
 el.classList.remove('hidden');el.innerHTML=`<span>🔖 كمّل من آخر مكان: <b>${QURAN[b.s-1].name.replace('سُورَةُ ','')}</b> آية ${ar(b.a)}</span>`;el.onclick=()=>openReader(b.s,b.a)}
function wireBookmarks(n){
 const bm=getBM();$$('#reader .ay').forEach(sp=>{const i=+sp.dataset.i+1;if(bm&&bm.s===n&&bm.a===i)sp.classList.add('bm');
  sp.onclick=()=>{const c=getBM();if(c&&c.s===n&&c.a===i){localStorage.removeItem('bookmark');sp.classList.remove('bm')}else{localStorage.bookmark=JSON.stringify({s:n,a:i});$$('#reader .ay.bm').forEach(x=>x.classList.remove('bm'));sp.classList.add('bm')}bmBanner()}});
}

/* حول التطبيق */
function renderAbout(){
 const v=(function(){try{return curVer()}catch(e){return {name:'',code:''}}})();
 $('#tab-about').innerHTML=backBtn('حول التطبيق')+`<div class="date">دليل صلاتك</div>
 <div class="abcard"><div class="abnm">دليل صلاتك</div><div class="abvr">النسخة ${esc(String(v.name||''))}</div><div class="abau">م/ هادي خليفه</div></div>
 <h3 class="sec">التطبيق فيه إيه</h3>
 <div class="ablist">
  <div class="abrow">مواقيت الصلاة والأذان</div>
  <div class="abrow">المصحف الشريف</div>
  <div class="abrow">الأذكار والأدعية</div>
  <div class="abrow">تسجيلات نادرة لشيوخ التلاوة المصريين</div>
 </div>
 <button class="pickb" id="abfb" style="width:100%;background:none">تابعنا على فيسبوك</button>
 <button class="pickb" id="abdl" style="width:100%;background:none">نزّل التطبيق</button>
 `;
 wireBack('tab-about');
 const fb=$('#abfb');if(fb)fb.onclick=()=>openFB();
 const dl=$('#abdl');
 if(dl)dl.onclick=()=>{const u='https://ahogroup253.github.io/dalil-salatak/install/';try{if(IS_NATIVE)NB.openUrl(u);else window.open(u,'_blank')}catch(e){log('about dl '+e)}};
}

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PN=[['Fajr','الفجر'],['Sunrise','الشروق'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const IS_NATIVE=!!window.DalilNative;
let QURAN=null,RECS=null,coords=JSON.parse(localStorage.coords||'{"latitude":30.0444,"longitude":31.2357}');

/* ---------- permissions gate ---------- */
let started=false;
const NB=window.DalilNative;
const LOG=[];
function log(m){const t=new Date().toLocaleTimeString('en-GB');LOG.push(t+' '+m);if(LOG.length>60)LOG.shift();const p=$('#dbg');if(p)p.textContent=LOG.join('\n')}
window.addEventListener('error',e=>log('JS error: '+e.message));
window.addEventListener('unhandledrejection',e=>log('Promise error: '+e.reason));
const PERMS=[
 {id:'loc',ic:'📍',n:'الموقع',r:'لحساب مواقيت الصلاة بدقة حسب مدينتك.'},
 {id:'ntf',ic:'🔔',n:'الإشعارات',r:'عشان يظهرلك تنبيه الأذان وأذكار الصباح والمساء.'},
 {id:'alm',ic:'⏰',n:'التنبيهات الدقيقة',r:'عشان الأذان يظهر في الدقيقة بالظبط حتى لو التطبيق مقفول.'},
 {id:'ovl',ic:'📲',n:'الظهور فوق الشاشة',r:'عشان شاشة الأذان تفتح لوحدها وقت الصلاة حتى والموبايل مقفول.'},
 {id:'ovr',ic:'🪟',n:'الظهور فوق التطبيقات التانية',r:'عشان شاشة الأذان تفتح لوحدها ملء الشاشة وقت الصلاة حتى لو بتستخدم تطبيق تاني، من غير ما تدوس على الإشعار.'},
 {id:'bat',ic:'🔋',n:'تجاهل توفير البطارية / التشغيل في الخلفية',r:'عشان الموبايل ميقفلش التطبيق في الخلفية ويفوّتك الأذان. على هونر: فعّل التشغيل التلقائي والتشغيل في الخلفية وخلّيه "إدارة يدوية".'}];
const MSG={};
function nstatus(){try{return JSON.parse(NB.status())}catch(e){log('status failed: '+e);return null}}
function batOK(st){return st.bat||localStorage.batConfirm==='1'}
function isOK(id,st){return id==='bat'?batOK(st):!!st[id]}
function renderGate(){
 if(!NB){$('#perm-list').innerHTML='<div class="perm"><div class="pn">خطأ: ملف التطبيق ناقص. ثبّت النسخة الأحدث.</div></div>';return false}
 const st=nstatus();if(!st)return false;
 $('#perm-list').innerHTML=PERMS.map(p=>{const ok=isOK(p.id,st);
  return `<div class="perm" data-id="${p.id}"><div class="ic">${p.ic}</div><div style="flex:1"><div class="pn">${p.n}</div><div class="pr">${p.r}</div>${MSG[p.id]&&!ok?`<div class="pm">${MSG[p.id]}</div>`:''}${p.id==='bat'&&!ok&&MSG.bat?'<button class="conf" id="batc">أنا فعّلتها ✓</button>':''}</div><div class="st ${ok?'ok':'no'}">${ok?'مفعّل ✓':'اضغط للتفعيل'}</div></div>`}).join('')+
  `<div class="dbgbar"><a id="dbgt">سجل التشخيص</a> · ${st.model||''} · Android ${st.sdk||''}</div><pre id="dbg" class="hidden"></pre>`;
 $$('#perm-list .perm').forEach(el=>el.onclick=()=>ask(el.dataset.id));
 const bc=$('#batc');if(bc)bc.onclick=e=>{e.stopPropagation();localStorage.batConfirm='1';gateCheck()};
 $('#dbgt').onclick=()=>{const d=$('#dbg');d.classList.toggle('hidden');d.textContent=LOG.join('\n')};
 return PERMS.every(p=>isOK(p.id,st));
}
function ask(id){
 let r;try{r=NB.request(id)}catch(e){r='error:'+e}
 log('request '+id+' -> '+r);
 if(String(r).startsWith('error'))MSG[id]='حصل خطأ: '+r+' (افتح إعدادات التطبيق وفعّلها يدوي)';
 else if(r==='dialog')MSG[id]='اختار "السماح" في النافذة اللي ظهرت.';
 else if(r==='settings:ok')MSG[id]='فتحنا الإعدادات: فعّل الصلاحية وارجع للتطبيق.';
 else if(r==='settings:fail')MSG[id]='الإعدادات ماتفتحتش. افتح إعدادات الموبايل > التطبيقات > دليل صلاتك وفعّلها.';
 setTimeout(gateCheck,500);
}
function gateCheck(){
 const ok=renderGate();
 if(ok){$('#gate').classList.add('hidden');startApp()}else{$('#gate').classList.remove('hidden');$('#app').classList.add('hidden')}
}
window.__recheck=()=>setTimeout(gateCheck,300);
$('#grant-btn').onclick=()=>{const st=nstatus();if(!st){log('no status');return}const p=PERMS.find(p=>!isOK(p.id,st));if(p)ask(p.id)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)gateCheck()});

/* ---------- prayer ---------- */
function times(d=new Date()){
 const c=new adhan.Coordinates(coords.latitude,coords.longitude);
 let p;try{p=adhan.CalculationMethod[METHODS[methodIdx()][0]]()}catch(e){p=adhan.CalculationMethod.Egyptian()}
 const pt=new adhan.PrayerTimes(c,d,p);
 const o=offs();
 const add=(k,mn)=>{if(pt[k]&&mn)pt[k]=new Date(pt[k].getTime()+mn*60000)};
 add('fajr',+o.Fajr||0);add('dhuhr',+o.Dhuhr||0);add('asr',+o.Asr||0);add('maghrib',+o.Maghrib||0);add('isha',+o.Isha||0);
 return pt;
}
const is24=()=>localStorage.h24==='1';
function clk(h,mn){h=((h%24)+24)%24;mn=((mn%60)+60)%60;const mm=(mn<10?'0':'')+mn;
 if(is24())return (h<10?'0':'')+h+':'+mm;
 let hh=h%12;if(hh===0)hh=12;return hh+':'+mm+(h<12?' صباح':' مساء')}
const fmt=d=>clk(d.getHours(),d.getMinutes());
function latn(s){return String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))}
function hijri(){try{return latn(new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date()).replace('الأخرة','الآخرة'))}catch(e){return''}}
/* ---------- Ramadan ---------- */
/* ١ رمضان ١٤٤٨ — ٨ فبراير ٢٠٢٧. لو دار الإفتاء أعلنت يوم تاني، الرقم ده هو اللي بيتغير. */
const RAMADAN_START=[2027,2,8],RAMADAN_DAYS=29,RAMADAN_LEAD=5,JUZ_TOTAL=30;
function ramadanStart(){return new Date(RAMADAN_START[0],RAMADAN_START[1]-1,RAMADAN_START[2],0,0,0,0)}
function ramadanWindow(){const s=ramadanStart();return {from:new Date(s.getTime()-RAMADAN_LEAD*864e5),to:new Date(s.getTime()+RAMADAN_DAYS*864e5),s:s}}
function ramadanOn(){const v=localStorage.rmd;if(v==='1')return true;if(v==='0')return false;const w=ramadanWindow(),n=new Date();return n>=w.from&&n<w.to}
function ramLeft(){const ms=ramadanStart()-new Date();if(!(ms>0))return null;const td=Math.floor(ms/864e5),mo=Math.floor(td/30),r1=td-mo*30,wk=Math.floor(r1/7),dy=r1%7;
 return {mo:mo,wk:wk,dy:dy,h:Math.floor(ms%864e5/36e5),mi:Math.floor(ms%36e5/6e4)}}
function arPlural(n,one,two,few,many){n=+n;if(n===1)return one;if(n===2)return two;if(n>=3&&n<=10)return few;return many}
function durAr(ms){const t=Math.max(0,Math.round(ms/60000)),h=Math.floor(t/60),m=t%60;
 let s='باقي ';
 if(h)s+=ar(h)+' '+arPlural(h,'ساعة','ساعتين','ساعات','ساعة');
 if(m)s+=(h?' و':'')+ar(m)+' '+arPlural(m,'دقيقة','دقيقتين','دقائق','دقيقة');
 return s||'باقي دقيقة'}
function nextFajr(){const now=new Date(),t=times(now);if(t.fajr>now)return t.fajr;return times(new Date(now.getTime()+864e5)).fajr}
function hijriShort(ymd,withYear){try{const p=String(ymd).split('-').map(Number);const o={day:'numeric',month:'long'};if(withYear)o.year='numeric';
 return ar(latn(new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',o).format(new Date(p[0],p[1]-1,p[2]))).replace(' هـ',''))}catch(e){return''}}
function ramadanCardHtml(){const l=ramLeft();if(!l)return '';if(l.mo>0)return '';
 const U=[[l.wk,'أسبوع'],[l.dy,'يوم'],[l.h,'ساعة'],[l.mi,'دقيقة']].filter(x=>x[0]>0);
 const u=(v,n)=>`<div class="ub"><b id="${n}">${ar(v)}</b><span>${n==='rmW'?'أسبوع':n==='rmD'?'يوم':n==='rmH'?'ساعة':'دقيقة'}</span></div>`;
 const row=[l.wk>0?u(l.wk,'rmW'):'',l.dy>0?u(l.dy,'rmD'):'',l.h>0?u(l.h,'rmH'):'',l.mi>0?u(l.mi,'rmI'):''].join('');
 return `<div class="ramc"><div class="rt">باقي على رمضان</div><div class="rg">${hijriShort(RAMADAN_START[0]+'-'+String(RAMADAN_START[1]).padStart(2,'0')+'-'+String(RAMADAN_START[2]).padStart(2,'0'),1)}</div><div class="ru">${row||u(l.mi,'rmI')}</div></div>`}
function suhoorHtml(){const t=times(),f=nextFajr();return `<div class="suh"><div><div class="sl">السحور</div><div class="ss">الفجر ${fmt(f)}</div></div><div class="sr" id="suhleft">${durAr(f-new Date())}</div></div>`}
function khRamHtml(){
 const k=khGet();
 if(!k)return `<div class="pkhstrip"><div><div class="kt">خطة الختمة</div><div class="ks">اقرأ القرآن في 30 أو 60 يوم، والتطبيق يقسّم لك الورد</div></div><button id="khopen">اعمل خطة</button></div>`;
 const juz=Math.min(JUZ_TOTAL,Math.floor(k.cursor*JUZ_TOTAL/Q_TOT)),left=JUZ_TOTAL-juz,pct=Math.round(juz/JUZ_TOTAL*100);
 return `<div class="khram" id="khopen"><div class="kt">خطة الختمة</div><div class="ks">${ar(juz)} أجزاء من ${ar(JUZ_TOTAL)} · باقي ${ar(left)} جزء</div><div class="khbar"><i style="width:${pct}%"></i></div><div class="khrow"><span>بدأت ${hijriShort(k.start)}</span><span>${ar(pct)}٪</span></div></div>`}
function nextPrayer(){
 const now=new Date(),t=times(now);
 for(const [k,n] of PN){if(k!=='Sunrise'&&t[k.toLowerCase()]>now)return{k,n,d:t[k.toLowerCase()]}}
 const t2=times(new Date(now.getTime()+864e5));return{k:'Fajr',n:'الفجر',d:t2.fajr};
}
function renderPrayer(){
 const t=times(),nx=nextPrayer();
 const dt=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const chips=PN.filter(p=>p[0]!=='Sunrise').map(([k,n])=>{const d=t[k.toLowerCase()];return `<div class="ppchip${k===nx.k?' on':''}"><span class="pn2">${n}</span><span class="pt2">${fmt(d)}</span></div>`}).join('');
 let qb=0;try{qb=Math.round(qiblaBearing(coords.latitude,coords.longitude))}catch(e){}
 let tbz='سبحان الله',tn=0,tt=33;try{const P=tasbihPresets();tbz=(TS.p>=0&&P[TS.p])?P[TS.p]:'ذكر حر';tn=+TS.n||0;tt=(+TS.t>0?+TS.t:((typeof tasbihAll==='function'&&(tasbihAll()[TS.p]||{}).n)||33))}catch(e){}
 const ALLR=((typeof RECS!=='undefined'&&RECS)?RECS:[]);
 const seen={},R=[];for(const x of ALLR){if(!seen[x.name]){seen[x.name]=1;R.push(x)}if(R.length===4)break}
 const shortN=n=>{const w=String(n||'').trim().split(/\s+/);return w[0]==='عبد'?w.slice(0,2).join(' '):w[w.length-1]};
 const faces=R.map(x=>`<button class="pface" data-ri="${ALLR.indexOf(x)}">${avHTML(x,'rcav')}<span>${shortN(x.name)}</span></button>`).join('');
 let khtml='';
 try{
  const k=khGet();
  if(!k) khtml=`<div class="pkhstrip"><div><div class="kt">خطة الختمة</div><div class="ks">اقرأ القرآن في 30 أو 60 يوم، والتطبيق يقسّم لك الورد</div></div><button id="khopen">اعمل خطة</button></div>`;
  else{const s=khStats(),kt=khToday();khtml=`<div class="pkhstrip"><div><div class="kt">ورد الختمة النهاردة${khDoneToday()?' ✓':''}</div><div class="ks">${khRange(kt)} · فاضل ${ar(kt.left)} آية · ${ar(s.pct)}٪</div></div><button id="khopen">${khDoneToday()?'تم':'افتح'}</button></div>`}
 }catch(e){}
 const rmd=ramadanOn();
 if(rmd){try{khtml=''}catch(e){}}
 const rmdIf=(()=>{try{return rmd&&new Date()<t.maghrib}catch(e){return false}})();
 const hLbl=rmdIf?'باقي على الإفطار':'الصلاة القادمة',hNm=rmdIf?'المغرب':nx.n,hTm=fmt(rmdIf?t.maghrib:nx.d);
 let rmdTop='';
 if(rmd){try{rmdTop=suhoorHtml()+khRamHtml()}catch(e){log('ramadan '+e)}}
 else{try{rmdTop=ramadanCardHtml()}catch(e){log('ramadan card '+e)}}
 const qsRow=[['qibla','القبلة'],['tasbih','السبحة'],['azkar','الأذكار'],['listen','القراء']]
  .map(([k,n])=>'<button class="qs" data-go="'+k+'"><span class="qi">'+(IC[k]||IC['names'])+'</span><b>'+n+'</b></button>').join('');
 $('#tab-prayer').innerHTML=`<div class="phd"><div class="phdtop"><button id="homegear" class="hgear"><svg viewBox="0 0 24 24" width="20" height="20" fill="url(#gg)"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.58.24-1.13.55-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.74 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.05.3-.07.63-.07.94s.02.64.07.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.61.22l2.39-.96c.5.39 1.05.7 1.62.94l.36 2.54c.03.24.25.42.5.42h3.84c.25 0 .47-.18.5-.42l.36-2.54c.58-.24 1.13-.55 1.62-.94l2.39.96c.22.09.48 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 15.6 12 3.6 3.6 0 0 1 12 15.6z"/></svg></button><h2>دليل صلاتك</h2>
  <div class="phdpill" id="hdpill"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f3dc8a" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.3 7-11a7 7 0 10-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg> <span>${placeName()}</span></div></div><div class="date phddate">${dt} · ${hijri()}</div>
 <div id="updbar" style="display:none"></div>
 <div class="hero arch" style="margin-top:14px"><div class="archstars"><span>✦</span><span>✦</span><span>✦</span></div><div class="lbl">${hLbl}</div><div class="nm">${hNm}</div><div class="cd" id="cd">--:--:--</div><div class="tm">${hTm}</div></div>
  ${rmdTop}
 <div class="qsrow">${qsRow}</div>
 <div class="ppcards">${chips}</div>
 <div class="pcap" id="hpmtime">الشروق ${fmt(t.sunrise)} · الطريقة: ${methodName()}<span id="phc"></span></div>
 <div class="phline">الأذان يفتح الشاشة لوحده · تنبيه قبلها 15 د</div>
 ${imgHomeHTML()}
 <div class="pduo">
  <div class="pmini" id="hometas"><div class="mt">السبحة</div><div class="big">${tbz}</div><div class="cir">${tn}</div><div class="sub">الهدف ${tt} مرة · عدّادك</div><div class="go">اضغط تفتح السبحة</div></div>
  <div class="pmini" id="homeqib"><div class="mt">القبلة</div><div class="big">${qb}°</div><div class="qc"><svg viewBox="0 0 40 40" width="54" height="54"><circle cx="20" cy="20" r="18" fill="none" stroke="rgba(212,175,55,.45)" stroke-width="1.4"/><path d="M20 7l4 13-4 13-4-13z" fill="#d4af37"/></svg></div><div class="sub">اتجاه الكعبة</div><div class="go">اضغط تفتح البوصلة</div></div>
 </div>
 <div class="pcardr"><div class="mt">القراء</div><div class="pfaces">${faces}</div><button class="pmorel" id="homerec">كل القراء</button></div>
 ${khtml}
`;
 paintUpdBar();tick();paintDl(+localStorage.dlN||0);loadPhones();try{khBindCard()}catch(e){log("kh card "+e)}
 imgWireHome();
 const hp=$('#hdpill');if(hp)hp.onclick=()=>goTab('set');
 const hg=$('#homegear');if(hg)hg.onclick=()=>goTab('set');
 $$('#tab-prayer .qs').forEach(b=>b.onclick=()=>goTab(b.dataset.go));
 const ht=$('#hometas');if(ht)ht.onclick=()=>goTab('tasbih');
 const hq=$('#homeqib');if(hq)hq.onclick=()=>goTab('qibla');
 const hr=$('#homerec');if(hr)hr.onclick=()=>goTab('listen');
 const hm=$('#hpmtime');if(hm)hm.onclick=()=>goTab('mtime');
 $$('#tab-prayer .pface').forEach(el=>el.onclick=()=>{const i=+el.dataset.ri;if(!(i>=0))return;ST=[{k:'tab',t:'listen'},{k:'grid',r:i}];lv='grid';renderTop();ensureSentinel()});
}
function cdTarget(){try{if(ramadanOn()){const t=times(),n=new Date();if(n<t.maghrib)return t.maghrib}}catch(e){}return nextPrayer().d}
function ramTick(){try{const l=ramLeft();if(l){const set=(id,v)=>{const e=$('#'+id);if(e){const t=ar(v);if(e.textContent!==t)e.textContent=t}};
 set('rmM',l.mo);set('rmW',l.wk);set('rmD',l.dy);set('rmH',l.h);set('rmI',l.mi)}
 const s=$('#suhleft');if(s){const t=durAr(nextFajr()-new Date());if(s.textContent!==t)s.textContent=t}}catch(e){}}
function tick(){if(window.__lym===undefined)window.__lym=ymdNum();if(ymdNum()!==window.__lym){window.__lym=ymdNum();try{renderPrayer()}catch(e){}return}
 const el=$('#cd');
 if(el){const s=Math.max(0,Math.floor((cdTarget()-new Date())/1000));
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;el.textContent=[h,m,x].map(v=>String(v).padStart(2,'0')).join(':');if(s===0){renderPrayer();return}}
 ramTick()}
setInterval(tick,1000);

/* ---------- appearance: day / night / system ---------- */
function themePref(){const t=localStorage.theme;return (t==='day'||t==='night')?t:'sys'}
function themeResolved(){const p=themePref();if(p!=='sys')return p;try{return matchMedia('(prefers-color-scheme: dark)').matches?'night':'day'}catch(e){return 'night'}}
function applyTheme(){const r=themeResolved();document.documentElement.dataset.theme=r;
 try{const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',r==='day'?'#f5eddd':'#060d1f')}catch(e){}}
function setTheme(v){try{localStorage.theme=v}catch(e){}applyTheme();
 try{renderSet()}catch(e){}try{renderMore()}catch(e){}try{renderPrayer()}catch(e){}}
applyTheme();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themePref()==='sys')applyTheme()})}catch(e){}
const preOn=()=>localStorage.pre!=='0';
const METHODS=[['Egyptian','الهيئة المصرية العامة للمساحة'],['MuslimWorldLeague','رابطة العالم الإسلامي'],['UmmAlQura','أم القرى (السعودية)'],['Karachi','كراتشي'],['Dubai','دبي'],['Qatar','قطر'],['Kuwait','الكويت'],['Singapore','سنغافورة'],['Turkey','تركيا'],['Tehran','طهران'],['NorthAmerica','أمريكا الشمالية (ISNA)'],['MoonsightingCommittee','لجنة رؤية الهلال']];
const CITIES=[['القاهرة',30.0444,31.2357],['الجيزة',30.0131,31.2089],['الإسكندرية',31.2001,29.9187],['المنصورة',31.0409,31.3785],['طنطا',30.7865,31.0004],['الزقازيق',30.5877,31.502],['بورسعيد',31.2653,32.3019],['السويس',29.9668,32.5498],['الإسماعيلية',30.6043,32.2715],['دمياط',31.4165,31.8133],['الفيوم',29.3084,30.8428],['بني سويف',29.0661,31.0994],['المنيا',28.1099,30.7503],['أسيوط',27.1809,31.1837],['سوهاج',26.5591,31.6957],['قنا',26.1551,32.716],['الأقصر',25.6872,32.6396],['أسوان',24.0889,32.8998],['الغردقة',27.2579,33.8116],['شرم الشيخ',27.9158,34.3299],['مرسى مطروح',31.3543,27.2373]];
const OFFK=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const pnOf=k=>(PN.find(p=>p[0]===k)||[k,k])[1];
function offs(){try{return JSON.parse(localStorage.poff||'{}')}catch(e){return {}}}
function setOff(k,v){const o=offs();o[k]=Math.max(-30,Math.min(30,+v||0));localStorage.poff=JSON.stringify(o)}
function iqCfg(){try{return Object.assign({on:0},JSON.parse(localStorage.iq||'{}'))}catch(e){return {on:0}}}
function setIq(k,v){const c=iqCfg();c[k]=v;localStorage.iq=JSON.stringify(c)}
function methodIdx(){const m=+(localStorage.method||0);return (m>=0&&m<METHODS.length)?m:0}
function methodName(){return METHODS[methodIdx()][1]}
function placeName(){return localStorage.place||'موقعي (GPS)'}
function afterTimeChange(){try{scheduleAll()}catch(e){log('sched '+e)}try{renderPrayer()}catch(e){log('pray '+e)}try{renderSet()}catch(e){log('set '+e)}}
/* ---------- تذكير بالصلاة على النبي ---------- */
function nabiGet(){try{if(IS_NATIVE)return JSON.parse(NB.nabiGet()||'{}')}catch(e){log('nabi '+e)}return {on:0,every:60,clip:1,clips:[],times:'',win:0,wstart:'11:00',wend:'23:00',wevery:60}}
function nabiEvery(n){const v=+(n&&n.every);return (v===0||v===30||v===60||v===120)?v:60}
function nabiWinEvery(n){const v=+(n&&n.wevery);return (v===5||v===10||v===30||v===60)?v:60}
function nabiTimes(){const n=nabiGet();return String(n.times||'').split(',').map(s=>s.trim()).filter(s=>/^\d{1,2}:\d{2}$/.test(s))}
function nabiState(){const n=nabiGet();return {on:(+n.on||0)===1,ev:nabiEvery(n),win:+n.win===1,ws:n.wstart||'11:00',we:n.wend||'23:00',wev:nabiWinEvery(n),times:nabiTimes(),clip:+n.clip||1}}
function nabiSet(o){try{if(IS_NATIVE){const r=String(NB.nabiSet(JSON.stringify(o)));if(r.startsWith('error'))log('nabi set '+r)}}catch(e){log('nabi set '+e)}renderSet()}
function nabiSave(patch){const s=nabiState();const o={on:s.on?1:0,every:s.ev,win:s.win?1:0,wstart:s.ws,wend:s.we,wevery:s.wev,times:s.times.join(','),clip:s.clip};if(patch)for(const k in patch)o[k]=patch[k];nabiSet(o)}
function nabiHtml(){
 const s=nabiState(),on=s.on,ev=s.ev,win=s.win,ts=s.times;
 const cls=(act)=>act?'':'background:none';
 const seg=(v,label,act)=>`<button class="pickb nbb" data-v="${v}" style="flex:1;margin:0;padding:10px 6px;font-size:11.5px;${cls(act)}">${label}${act?' ✓':''}</button>`;
 return `<h3 class="sh">تذكير بالصلاة على النبي</h3>
 <div style="display:flex;gap:6px">
 ${seg(60,'كل ساعة',on&&!win&&ev===60)}${seg(30,'كل نص ساعة',on&&!win&&ev===30)}${seg(120,'كل ساعتين',on&&!win&&ev===120)}
 </div>
 <div style="display:flex;gap:6px;margin-top:8px">
 ${seg(0,'أوقات أحددها بنفسي',on&&!win&&ev===0)}${seg(-2,'بين وقتين',on&&win)}
 </div>
 <div style="display:flex;gap:6px;margin-top:8px">${seg(-1,'إيقاف',!on)}</div>
 ${(on&&win)?`<div style="margin-top:8px">
 <div style="display:flex;gap:8px;align-items:center">
 <span style="font:600 12px Cairo">من</span>
 <input class="nbws" type="time" value="${s.ws}" style="flex:1;padding:9px;border-radius:12px;border:1px solid var(--line);background:none;color:inherit;font:600 14px Cairo">
 <span style="font:600 12px Cairo">لـ</span>
 <input class="nbwe" type="time" value="${s.we}" style="flex:1;padding:9px;border-radius:12px;border:1px solid var(--line);background:none;color:inherit;font:600 14px Cairo">
 </div>
 <div style="display:flex;gap:6px;margin-top:8px">${[5,10,30,60].map(v=>`<button class="pickb nbwi" data-v="${v}" style="flex:1;margin:0;padding:10px 4px;font-size:11.5px;${s.wev===v?'':'background:none'}">${v===60?'كل ساعة':'كل '+ar(v)+' دقيقة'}</button>`).join('')}</div>
 </div>`:''}
 ${(on&&!win&&ev===0)?`<div style="margin-top:8px">${ts.map((t,i)=>`<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input class="nbt" data-i="${i}" type="time" value="${t}" style="flex:1;padding:9px;border-radius:12px;border:1px solid var(--line);background:none;color:inherit;font:600 14px Cairo"><button class="nbd" data-i="${i}" style="border:1px solid var(--line);background:none;border-radius:12px;padding:9px 13px;color:inherit;font:600 13px Cairo">✕</button></div>`).join('')}<button id="nbAdd" class="pickb" style="width:100%;background:none;margin-top:2px">ضيف وقت</button></div>`:''}
 <button class="pickb" id="nabit" style="width:100%;background:none;margin-top:8px">▶ جرّب التذكير</button>`;
}
function nabiBind(){
 const vals=()=>$$('#tab-set .nbt').map(x=>x.value).filter(v=>v);
 $$('#tab-set .nbb').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;
  if(v===-1)nabiSave({on:0});
  else if(v===-2)nabiSave({on:1,win:1});
  else if(v===0){const t=nabiTimes();nabiSave({on:1,win:0,every:0,times:(t.length?t:['09:00']).join(',')})}
  else nabiSave({on:1,win:0,every:v});
 });
 $$('#tab-set .nbws').forEach(i=>i.onchange=()=>nabiSave({on:1,win:1,wstart:i.value||'11:00'}));
 $$('#tab-set .nbwe').forEach(i=>i.onchange=()=>nabiSave({on:1,win:1,wend:i.value||'23:00'}));
 $$('#tab-set .nbwi').forEach(b=>b.onclick=()=>nabiSave({on:1,win:1,wevery:+b.dataset.v}));
 $$('#tab-set .nbt').forEach(inp=>inp.onchange=()=>{const v=vals();if(!v.length){nabiSave({on:0});return}nabiSave({on:1,win:0,every:0,times:v.join(',')})});
 $$('#tab-set .nbd').forEach(b=>b.onclick=()=>{const v=vals();v.splice(+b.dataset.i,1);if(!v.length){nabiSave({on:0});return}nabiSave({on:1,win:0,every:0,times:v.join(',')})});
 const ad=$('#nbAdd');if(ad)ad.onclick=()=>{const v=vals();v.push('12:00');nabiSave({on:1,win:0,every:0,times:v.join(',')})};
 const t=$('#nabit');if(t)t.onclick=()=>{try{if(IS_NATIVE){const r=String(NB.nabiTest());if(r.startsWith('error')){customMsg='تعذر تشغيل التذكير';renderSet()}}else{customMsg='التجربة متاحة على التطبيق بس';renderSet()}}catch(e){log('nabitest '+e)}};
}

/* ---------- daily wird reminder ---------- */
function ymdNum(d){d=d||new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function wirdCfg(){
 let plan=null;try{plan=khGet()}catch(e){}
 let g={};try{g=JSON.parse(localStorage.wird||'{}')}catch(e){}
 if(plan&&plan.on&&plan.time)return {on:1,time:plan.time,plan:plan};
 if(g&&g.on&&g.time)return {on:1,time:g.time,plan:plan};
 return {on:0,time:(g&&g.time)||'21:00',plan:plan};
}
function setWirdCfg(k,v){
 const c=wirdCfg();const g={on:c.on,time:c.time};g[k]=v;
 try{localStorage.wird=JSON.stringify(g)}catch(e){}
 try{const p=khGet();if(p){if(k==='on')p.on=v?1:0;if(k==='time')p.time=v;khSet(p)}}catch(e){}
 try{scheduleAll()}catch(e){}
}
function missTime(t){const p=String(t||'21:00').split(':');const h=+p[0]||21,m=+p[1]||0;
 const v=Math.min(Math.max(h*60+m+120,20*60),23*60+50);return [Math.floor(v/60),v%60]}
function wirdBody(){try{const k=khGet();const w=k?khToday():null;if(w&&!w.done)return khRange(w)}catch(e){}return 'افتح التطبيق واقرأ وردك النهاردة'}
function wirdMissBody(){try{const k=khGet();const w=k?khToday():null;if(w&&!w.done)return 'لسه ما سجلتش ورد النهاردة · '+khRange(w)}catch(e){}return 'لسه ما قرأتش ورد النهاردة. خد 5 دقايق واقرأ'}
async function scheduleAll(){
 if(!IS_NATIVE)return;
 const list=[];const days=[];let id=100;
 for(let i=0;i<7;i++){const d=new Date(Date.now()+i*864e5),t=times(d);const dp=[];
  for(const [k,n] of PN){if(k==='Sunrise')continue;const at=t[k.toLowerCase()];dp.push({n:n,t:at.getTime()});if(at>new Date())list.push({id:id++,at:at.getTime(),name:n,key:k,kind:'adhan'});const pa=new Date(at.getTime()-15*60000);if(preOn()&&pa>new Date())list.push({id:id++,at:pa.getTime(),name:n,key:'p'+k,kind:'pre'});const iqc=iqCfg();if(iqc.on&&+iqc[k]){const qa=new Date(at.getTime()+(+iqc[k])*60000);if(qa>new Date())list.push({id:id++,at:qa.getTime(),name:n,key:'q'+k,kind:'iqama'})}}
  days.push({d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),p:dp});
  for(const [h,n] of [[6,'أذكار الصباح'],[17,'أذكار المساء']]){const a=new Date(d);a.setHours(h,0,0,0);if(a>new Date())list.push({id:id++,at:a.getTime(),name:n,key:'z'+h,kind:'azkar'})}
  try{const wc=wirdCfg();if(wc.on){const p=String(wc.time).split(':');const a=new Date(d);a.setHours(+p[0]||21,+p[1]||0,0,0);
   const doneToday=(i===0&&khDoneToday());
   if(!doneToday&&a>new Date())list.push({id:id++,at:a.getTime(),name:'ورد الختمة',body:wirdBody(),key:'w'+i,kind:'wird'});
   const mp=missTime(wc.time);const m=new Date(d);m.setHours(mp[0],mp[1],0,0);
   if(!doneToday&&m>new Date())list.push({id:id++,at:m.getTime(),name:'ورد الختمة',body:wirdMissBody(),key:'m'+i,kind:'wirdmiss'});
  }}catch(e){}}
 try{log('schedule '+NB.schedule(JSON.stringify(list)))}catch(e){log('schedule failed '+e)}
 try{if(NB.setDays)log('days '+NB.setDays(JSON.stringify(days)))}catch(e){log('days failed '+e)}
 try{if(NB.setClock)NB.setClock(is24()?1:0)}catch(e){log('clock '+e)}
}
async function locate(){
 try{const p=JSON.parse(NB.location()||'null');if(p)coords={latitude:p.latitude,longitude:p.longitude};localStorage.coords=JSON.stringify(coords)}catch(e){}
}

/* ---------- azkar ---------- */
let zkMode='morning';
function bismi(a0){return a0}
function azkarList(mode){return [...AZKAR[mode],...AZKAR.common]}
function zkText(z){
 if(z.t)return z.t;
 if(z.ref==='2:255'){return QURAN?QURAN[1].a[254].replace(/^\S+\s/,m=>m):''}
 const s=QURAN&&QURAN[+z.ref-1];return s?(()=>{const tk=s.a[0].split(' ');const a=[...s.a];if(tk.length>4&&tk[0].replace(/[\u064B-\u0652\u0670]/g,'')==='بسم')a[0]=tk.slice(4).join(' ');return a.join(' ')})():''}
const DUA_MODES={after:'بعد الصلاة',daily:'أدعية يومية',selected:'أدعية مختارة'};
function renderDuas(){
 const L=(window.DUAS&&window.DUAS[zkMode])||[];
 $('#tab-azkar').innerHTML=`<h2>الأذكار</h2><div class="date">حصّن يومك</div>${zkChips()}`+L.map(z=>`<div class="zk"><div class="tx">${esc(z.a)}</div><div class="dm">${esc(z.t)}${z.n?' · '+esc(z.n):''}</div><div class="ft"><span class="src">${z.s?esc(z.s):'المصدر: غير مذكور في مجموعة البيانات'}</span></div></div>`).join('')+`<div class="loc" style="line-height:1.9;margin-top:14px">المصدر: مشروع Dua & Dhikr (fitrahive) · ترخيص MIT · github.com/fitrahive/dua-dhikr · النصوص والمصادر كما هي من المصدر من غير تعديل مننا.</div>`;
 $$('#tab-azkar .chip').forEach(b=>b.onclick=()=>{zkMode=b.dataset.m;renderAzkar()});
}
function zkChips(){const m=[['morning','أذكار الصباح'],['evening','أذكار المساء'],['after',DUA_MODES.after],['daily',DUA_MODES.daily],['selected',DUA_MODES.selected]];return '<div class="chips">'+m.map(([k,n])=>`<button class="chip ${zkMode===k?'on':''}" data-m="${k}">${n}</button>`).join('')+'</div>'}
function renderAzkar(){
 if(DUA_MODES[zkMode])return renderDuas();
 const key='zk-'+zkMode+'-'+new Date().toDateString();const st=JSON.parse(localStorage[key]||'{}');
 const L=azkarList(zkMode);
 $('#tab-azkar').innerHTML=`<h2>الأذكار</h2><div class="date">حصّن يومك</div>
${zkChips()}
 ${L.map((z,i)=>{const left=Math.max(0,z.n-(st[i]||0));return `<div class="zk ${left===0?'done':''}" data-i="${i}"><div class="tx">${zkText(z)}</div><div class="ft"><span class="src">${z.s}</span><button class="cnt">${ar(left===0?'✓':left)}</button></div></div>`}).join('')}`;
 $$('#tab-azkar .chip').forEach(b=>b.onclick=()=>{zkMode=b.dataset.m;renderAzkar()});
 $$('#tab-azkar .zk').forEach(el=>el.querySelector('.cnt').onclick=()=>{const i=+el.dataset.i,z=L[i];st[i]=Math.min(z.n,(st[i]||0)+1);localStorage[key]=JSON.stringify(st);
  if(navigator.vibrate)navigator.vibrate(15);const left=z.n-st[i];el.querySelector('.cnt').textContent=ar(left===0?'✓':left);if(left===0)el.classList.add('done')});
}

/* ---------- quran ---------- */
function renderQuran(){
 $('#tab-quran').innerHTML=`<h2>المصحف الشريف</h2><div class="date">اختَر السورة لتقرأها صفحات مصحف مدني</div>
 <div class="qsbox ssb"><input id="ssi" type="search" autocomplete="off" placeholder="ابحث باسم السورة"><button id="ssx" type="button">مسح</button></div>
 <div class="rgrid">`+QURAN.map(s=>`<button class="rcard sura" data-s="${s.n}"><div class="surav">${s.name.replace('سُورَةُ ','')}</div><div class="ty">صفحة ${ar(mpPageOf(s.n,1))} · ${ar(s.a.length)} آية</div></button>`).join('')+`</div>
 <div id="snores" class="loc hidden">مفيش سورة بالاسم ده. جرّب أول الاسم زي «الكهف».</div>
 <div class="qsbox"><input id="qsi" type="search" placeholder="ابحث في نص القرآن" value="${(QS.q||'').replace(/"/g,'&quot;')}"><button id="qsb">بحث</button></div>
 <button id="bmopen" class="pickb" style="width:100%;background:none">علاماتي</button>
 <button id="khmopen" class="pickb" style="width:100%;background:none;margin-top:8px">خطة الختمة</button>
 <button id="bmcont" class="bmc hidden"></button><div id="qsres"></div>`;
 $$('#tab-quran .srow').forEach(b=>b.onclick=()=>openReader(+b.dataset.n));
 const _mo=$('#mpopen');if(_mo)_mo.onclick=()=>openMushaf();
 $$('#tab-quran .rcard').forEach(b=>b.onclick=()=>openSurahPages(+b.dataset.s));
 $('#qsb').onclick=()=>doSearch();
 const _ssi=$('#ssi'),_ssx=$('#ssx');
 if(_ssi)_ssi.oninput=()=>suraFilter(_ssi.value);
 if(_ssx)_ssx.onclick=()=>{if(_ssi)_ssi.value='';suraFilter('')};
 $('#qsi').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doSearch()}};
 $('#bmopen').onclick=()=>openBms();
 const km=$('#khmopen');if(km)km.onclick=()=>openKhatma();
 bmBanner();try{paintBmCount();paintSearch()}catch(e){log('quran extras '+e)}
}
function suraFilter(q){
 const raw=String(q||'').trim(),nq=normAr2(raw).replace(/^سوره\s+/,'').trim();
 let shown=0;
 $$('#tab-quran .rcard.sura').forEach(b=>{
  const nm=normAr2(QURAN[+b.dataset.s-1].name).replace(/^سوره\s+/,'');
  const hit=!nq||nm.indexOf(nq)>=0||String(b.dataset.s)===raw||ar(+b.dataset.s)===raw;
  b.style.display=hit?'':'none';if(hit)shown++;
 });
 const ne=$('#snores');if(ne)ne.classList.toggle('hidden',!!shown||!nq);
}
function openReader(n,goto,nopush){
 const s=QURAN[n-1];let ays=[...s.a];const B='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
 if(n!==1&&n!==9){const tk=ays[0].split(' ');if(tk.length>4&&tk[0].replace(/[\u064B-\u0652\u0670]/g,'')==='بسم')ays[0]=tk.slice(4).join(' ')}
 let el=$('#reader');if(!el){el=document.createElement('div');el.id='reader';el.className='reader';document.body.appendChild(el)}
 el.innerHTML=`<div class="bar"><button id="rc">إغلاق ✕</button><button id="rbms">علاماتي</button><button id="rpg">صفحة</button><button id="rl">🎧 استماع</button><button id="qfs">حجم</button></div><div class="sname">سورة ${s.name}</div>${n!==1&&n!==9?`<div class="bsm">${B}</div>`:''}<div class="ays">${ays.map((a,i)=>`<span class="ay" data-i="${i}">${a} <b class="ayn" data-i="${i}">﴿${ar(i+1)}﴾</b></span>`).join(' ')}</div>`;
 requestAnimationFrame(()=>el.classList.add('open'));el.scrollTop=0;wireBookmarks(n);if(goto){setTimeout(()=>{const t=el.querySelectorAll('.ay')[goto-1];if(t)el.scrollTop=t.offsetTop-120},60)}
 $('#rc').onclick=()=>{el.classList.remove('open');if(ST[ST.length-1]&&ST[ST.length-1].k==='reader')navBack()};
 $('#rl').onclick=()=>{el.classList.remove('open');playSurah(n)};
 $('#rbms').onclick=()=>{el.classList.remove('open');openBms()};
 $('#rpg').onclick=()=>{el.classList.remove('open');openSurahPages(n)};
 const _qfb=$('#qfs');if(_qfb)_qfb.onclick=()=>qfsSheet();
 if(!nopush){ST.push({k:'reader',s:n});ensureSentinel()}
}

/* ---------- listen: reciter list -> surah grid -> player ---------- */
const audio=new Audio();let cur={r:0,s:1},lv='recs';
function avHTML(x,cls){return `<div class="${cls}${x.img?' has':''}">${x.img?`<img src="${x.img}" alt="">`:(x.name.split(' ')[1]?x.name.split(' ')[1][0]:x.name[0])}</div>`}

/* ---------- قائمتي: قائمة استماع شخصية، محفوظة على الجهاز ---------- */
function myGet(){try{const a=JSON.parse(localStorage.mylist||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function mySet(a){try{localStorage.mylist=JSON.stringify((a||[]).slice(0,300))}catch(e){}}
function myKey(it){return it.t+'|'+(it.r==null?'':it.r)+'|'+(it.s==null?'':it.s)+'|'+(it.i==null?'':it.i)+'|'+(it.j==null?'':it.j)}
function myHas(it){const k=myKey(it);return myGet().some(x=>myKey(x)===k)}
function myToggle(it){
 const a=myGet(),k=myKey(it),i=a.findIndex(x=>myKey(x)===k);
 if(i>=0){a.splice(i,1);mySet(a);return false}
 a.push(it);mySet(a);return true;
}
function myCount(){return myGet().length}
function myQName(n){const q=QURAN&&QURAN[n-1];return q?q.name.replace('سُورَةُ ','').replace('سورة ','').trim():''}
function myTitle(it){
 if(it.t==='x'){const s=RARE_DATA&&RARE_DATA[it.i];const t=s&&s.tr?s.tr[it.j]:null;return t?t.t:''}
 return 'سورة '+myQName(it.s);
}
function mySub(it){
 if(it.t==='x'){const s=RARE_DATA&&RARE_DATA[it.i];return s?s.n:''}
 const r=RECS&&RECS[it.r];return r?(r.name+' · '+r.type):'';
}
function myImg(it){
 if(it.t==='x'){
  const s=RARE_DATA&&RARE_DATA[it.i];if(!s||!s.p)return '';
  return s.p.indexOf('/')>=0?s.p:('img/rare/'+s.p+'.jpg');
 }
 const r=RECS&&RECS[it.r];return r&&r.img?r.img:'';
}
function myPos(){try{const p=JSON.parse(localStorage.mylast||'null');return (p&&p.it)?p:null}catch(e){return null}}
function mySavePos(it,pos){
 if(!it||!(pos>3))return;
 try{
  const now=Date.now(),p=myPos();
  if(p&&myKey(p.it)===myKey(it)&&now-(p.at||0)<4000)return;
  localStorage.mylast=JSON.stringify({it:it,pos:Math.round(pos),at:now});
 }catch(e){}
}
function myCurItem(){return {t:'r',r:cur.r,s:cur.s}}
const PL={on:false,i:-1};
function plStart(i){
 const a=myGet();if(!a[i])return;
 PL.on=true;PL.i=i;
 myPlayItem(a[i]);
}
function myPlayItem(it,seek){
 if(it.t==='x'){
  try{audio.pause()}catch(e){}
  if(typeof rarePlay==='function')rarePlay(it.i,it.j);
 }else{
  try{if(typeof RARE!=='undefined'&&RARE.a&&!RARE.a.paused)RARE.a.pause()}catch(e){}
  playSurah(it.s,it.r);
 }
 if(seek&&seek>3){setTimeout(()=>{try{audio.currentTime=seek}catch(e){}},700)}
}
function plNext(){
 if(!PL.on)return false;
 const a=myGet();
 if(PL.i+1<a.length){plStart(PL.i+1);return true}
 PL.on=false;PL.i=-1;return false;
}
function myCardHTML(){
 const n=myCount(),p=myPos();
 const sub=n?(ar(n)+' '+(n===1?'تلاوة':'تلاوات')+' · تكمّل من حيث وقفت'):'لسه فاضية · ضيف تلاواتك هنا';
 return `<button class="mycard" id="myopen">
  <span class="myic"><i></i><i></i><i></i></span>
  <span class="mytx"><span class="myn">قائمتي</span><span class="mys">${sub}</span></span>
  <span class="chev">‹</span></button>`;
}
function renderMyList(){
 const a=myGet(),p=myPos();
 const rows=a.length?a.map((it,i)=>{
  const im=myImg(it);
  return `<div class="mlrow">
   <button class="mlgo" data-i="${i}">${im?`<span class="rlav has"><img src="${im}" alt=""></span>`:'<span class="rlav"></span>'}<span class="rltx"><span class="rlnm">${myTitle(it)}</span><span class="rlty">${mySub(it)}</span></span><span class="rlpl"></span></button>
   <button class="mlrm" data-i="${i}" aria-label="شيل من قائمتي">✕</button></div>`;
 }).join(''):'<div class="loc" style="line-height:1.9;margin-top:22px">قائمتي فاضية. افتح أي قارئ واختار سورة، واضغط «+» اللي جانبها عشان تدخل هنا.</div>';
 const resume=(p&&a.length)?`<button class="pickb" id="mlres" style="width:100%;background:none;margin-bottom:10px">▶ كمّل من حيث وقفت · ${myTitle(p.it)}</button>`:'';
 $('#tab-listen').innerHTML=`<button class="back" id="mlback">‹ القراء</button><h2>قائمتي</h2><div class="date">${a.length?ar(a.length)+' '+(a.length===1?'تلاوة':'تلاوات')+' · بتشتغل بالترتيب':'لسه فاضية'}</div>`+
  resume+
  (a.length?`<button class="pickb" id="mlall" style="width:100%;background:none;margin-bottom:10px">▶ شغّل القائمة من الأول</button>`:'')+
  `<div class="mllist">${rows}</div>`;
 $('#mlback').onclick=()=>{lv='recs';try{ST.pop()}catch(e){}renderListen()};
 const all=$('#mlall');if(all)all.onclick=()=>{if(a.length){plStart(0);lv='player';}};
 const rs=$('#mlres');if(rs)rs.onclick=()=>{PL.on=false;PL.i=-1;myPlayItem(p.it,p.pos)};
 $$('#tab-listen .mlgo').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;plStart(i)});
 $$('#tab-listen .mlrm').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;const arr=myGet();arr.splice(i,1);mySet(arr);renderMyList()});
}
function myToggleCurrent(btn){
 const it=myCurItem(),added=myToggle(it);
 if(btn)btn.textContent=added?'✓ في قائمتي':'+ ضيف لقائمتي';
 try{updMsg(added?'ضفتها لقائمتي':'شلتها من قائمتي')}catch(e){}
 try{if(lv==='recs')renderListen()}catch(e){}
}
function renderListen(){
 try{paintMini()}catch(e){}
 try{dlRefresh()}catch(e){}
 if(lv==='player'){renderPlayerView();return}
 if(lv==='grid'){renderSurahGrid();return}
 if(lv==='mylist'){renderMyList();return}
 const _onair=!!audio.getAttribute('src');
 $('#tab-listen').innerHTML=`<h2>استماع</h2><div class="date">اختر القارئ ثم السورة</div>
 <button class="pickb" id="dlopen" style="width:100%;background:none;margin-bottom:12px">${dlCount()?'التنزيلات · '+ar(dlCount())+' سورة · '+fmtSize(dlTotalSize()):'تنزيل السور للاستماع أوفلاين'}</button>`+
  myCardHTML()+
  `<div class="rlist2">`+RECS.map((x,i)=>{const on=_onair&&cur.r===i;return `<button class="rlrow${on?' playing':''}" data-i="${i}">${avHTML(x,'rlav')}<span class="rltx"><span class="rlnm">${on?'<i class="dot"></i>':''}${x.name}</span><span class="rlty">${x.type} · ${ar(x.surahs.length)} سورة</span>${on?'<span class="rlnow">بيتشتغل: سورة '+myQName(cur.s)+'</span>':''}</span><span class="rlpl"></span></button>`}).join('')+`</div>`+
  `<div class="loc" style="line-height:1.9;margin-top:14px">التلاوات من mp3quran.net، بتتسمع من النت أو من نسخة محفوظة على جهازك للاستخدام الشخصي.</div>`;
 const dlb=$('#dlopen');if(dlb)dlb.onclick=()=>openDownloads();
 $$('#tab-listen .rlrow').forEach(b=>b.onclick=()=>openReciter(+b.dataset.i));
 const _mc=$('#myopen');if(_mc)_mc.onclick=()=>{lv='mylist';ST.push({k:'mylist'});ensureSentinel();renderListen()};
}
function openReciter(i){cur.r=i;lv='grid';ST.push({k:'grid',r:i});ensureSentinel();renderListen()}
function renderSurahGrid(){
 try{dlRefresh()}catch(e){}
 const r=RECS[cur.r];
 const cards=r.surahs.map(n=>{const inmy=myHas({t:'r',r:cur.r,s:n});return `<div class="scw"><button class="sc${dlHas(cur.r,n)?' dld':''}" data-n="${n}"><span class="no">${ar(n)}</span><span class="nm">${QURAN[n-1].name.replace('سُورَةُ ','')}</span></button><button class="scadd${inmy?' on':''}" data-n="${n}" aria-label="ضيف لقائمتي">${inmy?'✓':'+'}</button></div>`}).join('');
 $('#tab-listen').innerHTML=`<button class="back" id="gback">‹ القراء</button><h2>${r.name}</h2><div class="date">${r.type} · ${ar(r.surahs.length)} سورة</div>
 <button class="pickb" id="gdl" style="width:100%;background:none;margin-bottom:10px">تنزيل سور القارئ ده</button><div class="sgrid">${cards}</div>`;
 const gd=$('#gdl');if(gd)gd.onclick=()=>openDownloads();
 $('#gback').onclick=()=>goBackView();
 $$('#tab-listen .sc').forEach(b=>b.onclick=()=>playSurah(+b.dataset.n));
 $$('#tab-listen .scadd').forEach(b=>b.onclick=e=>{e.stopPropagation();const n=+b.dataset.n;const added=myToggle({t:'r',r:cur.r,s:n});b.textContent=added?'✓':'+';b.classList.toggle('on',added);try{updMsg(added?'ضفتها لقائمتي':'شلتها من قائمتي')}catch(e2){}});
}
function renderPlayerView(){
 const r=RECS[cur.r],n=cur.s,s=QURAN[n-1];
 $('#tab-listen').innerHTML=`<div class="plwrap"><div class="pl">
  <button class="plx" id="plx" aria-label="إلغاء">✕</button>
  ${avHTML(r,'plav')}
  <div class="pln">سورة ${s.name}</div>
  <div class="plr">${r.name} · ${r.type}</div>
  ${dlHas(cur.r,cur.s)?'<div class="ploff">من الجهاز · أوفلاين</div>':''}
  <input type="range" id="sk" min="0" max="1000" value="0" disabled>
  <div class="pltime"><span id="ct"></span><span id="dt"></span><span id="rt"></span></div>
  <div class="plstat" id="plstat">بيت حمّل السورة…</div>
  <div class="plc"><button id="pv">⏮</button><button class="pp" id="pp">${audio.paused?'▶':'⏸'}</button><button id="nx">⏭</button></div>
  <button class="plmy" id="plmy">${myHas(myCurItem())?'✓ في قائمتي':'+ ضيف لقائمتي'}</button>
  <button class="plslp" id="slpb" data-on="${sleepUntilMs()?'1':'0'}">${sleepUntilMs()?'مؤقت الإيقاف · '+sleepTxt():'مؤقت الإيقاف'}</button>
  <div class="plh">✕ يلغي السورة ويرجعك تختار سورة تانية</div></div>
  <div class="plinks"><button id="plfb">تابعنا على فيسبوك</button><button id="plsh">انشر التطبيق لوجه الله</button></div></div>`;
 $('#plx').onclick=()=>{stopAudio();goBackView()};
 $('#plfb').onclick=()=>{try{openFB()}catch(e){log('fb '+e)}};
 $('#plsh').onclick=()=>{const t='تطبيق دليل صلاتك - مواقيت الصلاة والأذكار والقرآن الكريم بصوت قراء مصريين. حمّله من هنا: https://github.com/ahogroup253/dalil-salatak/releases/latest/download/dalil-salatak.apk';try{if(IS_NATIVE)NB.share(t);else if(navigator.share)navigator.share({text:t});else openFB()}catch(e){log('share '+e)}};
 $('#pp').onclick=()=>{if(audio.paused){audio.play().catch(()=>{});$('#pp').textContent='⏸'}else{audio.pause();$('#pp').textContent='▶'}};
 const step=d=>{let m=cur.s+d;while(m>=1&&m<=114&&!r.surahs.includes(m))m+=d;if(m>=1&&m<=114)playSurah(m)};
 $('#pv').onclick=()=>step(-1);$('#nx').onclick=()=>step(1);
 $('#plmy').onclick=()=>myToggleCurrent($('#plmy'));
 $('#slpb').onclick=()=>sleepSheet();
 $('#sk').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/1000};
 updateTimes();
}

/* ---------- مؤقت إيقاف التشغيل ---------- */
const SLEEP_KEY='sleepUntil';
function sleepUntilMs(){try{return +(localStorage[SLEEP_KEY]||0)}catch(e){return 0}}
function sleepLeft(){const u=sleepUntilMs();return u?Math.max(0,Math.round((u-Date.now())/1000)):0}
function sleepTxt(){const s=sleepLeft();const m=Math.floor(s/60),ss=s%60;return ar(m)+':'+(ss<10?'٠':'')+ar(ss)}
function mediaSub(){try{return sleepUntilMs()?('مؤقت الإيقاف · '+sleepTxt()):''}catch(e){return ''}}
let __subMin=null;
function mediaSubTick(){
 try{
  const m=sleepUntilMs()?Math.floor(sleepLeft()/60):-1;
  if(m===__subMin)return;__subMin=m;
  if(typeof LIVE!=='undefined'&&LIVE&&LIVE.on)liveMediaPush(false);
  else if(typeof RARE!=='undefined'&&RARE&&RARE.mediaOn)rareMediaPush(false);
  else if(typeof audio!=='undefined'&&audio&&!audio.paused)mediaPush(false);
 }catch(e){}
}
function sleepSet(min){
 const ms=Math.round(min*60000);
 try{localStorage[SLEEP_KEY]=String(Date.now()+ms)}catch(e){}
 try{if(IS_NATIVE&&NB.sleepTimer)NB.sleepTimer(ms)}catch(e){log('sleep native '+e)}
 if(lv==='player'){try{renderPlayerView()}catch(e){}}
 const w=min<60?(ar(min)+' دقيقة'):(min===60?'ساعة':'ساعتين');
 __subMin=null;mediaSubTick();
 try{updMsg('هيتوقف التشغيل بعد '+w)}catch(e){}
}
function sleepClear(){
 try{delete localStorage[SLEEP_KEY]}catch(e){}
 try{if(IS_NATIVE&&NB.sleepTimer)NB.sleepTimer(0)}catch(e){}
 __subMin=null;
 const b=$('#slpb');if(b){b.dataset.on='0';b.textContent='مؤقت الإيقاف'}
}
function sleepFire(){
 if(!sleepUntilMs())return;
 sleepClear();
 try{if(typeof RARE!=='undefined'&&RARE.a&&!RARE.a.paused){RARE.a.pause();RARE.err='تم إيقاف التشغيل — المؤقت خلص';rarePaint()}}catch(e){}
 try{if(typeof LIVE!=='undefined'&&LIVE.a&&!LIVE.a.paused){LIVE.a.pause();livePaint()}}catch(e){}
 try{stopAudio()}catch(e){}
 try{updMsg('تم إيقاف التشغيل — المؤقت خلص')}catch(e){}
 try{if(lv==='player')renderPlayerView()}catch(e){}
}
window.__sleepFire=sleepFire;
function sleepTick(){
 try{if(typeof rareSleepPaint==='function')rareSleepPaint()}catch(e){}
 try{if(typeof livePaint==='function')livePaint()}catch(e){}
 try{mediaSubTick()}catch(e){}
 if(!sleepUntilMs()){const b=$('#slpb');if(b&&b.dataset.on==='1'){b.dataset.on='0';b.textContent='مؤقت الإيقاف'}return}
 if(sleepLeft()<=0){sleepFire();return}
 const b=$('#slpb');
 if(b){b.dataset.on='1';b.textContent='مؤقت الإيقاف · '+sleepTxt()}
}
setInterval(sleepTick,1000);
function sleepCustomGet(){try{const v=+(localStorage.sleepCustom||0);return (v>=1&&v<=360)?v:0}catch(e){return 0}}
function sleepCustomSave(m){try{localStorage.sleepCustom=String(m)}catch(e){}}
function sleepHourWord(h){return h===1?'ساعة':(h===2?'ساعتين':ar(h)+' ساعات')}
function sleepMinWord(m){return m===1?'دقيقة':(m===2?'دقيقتين':(m>=3&&m<=10?ar(m)+' دقايق':ar(m)+' دقيقة'))}
function sleepMinTxt(m){const h=Math.floor(m/60),mm=m%60;if(h&&mm)return sleepHourWord(h)+' و'+sleepMinWord(mm);if(h)return sleepHourWord(h);return sleepMinWord(mm)}
function sleepPicker(){
 let o=$('#slpick');if(o){o.remove();return}
 let m=sleepCustomGet()||15;
 const H=()=>Math.floor(m/60),M=()=>m%60;
 o=document.createElement('div');o.id='slpick';
 o.style.cssText='position:fixed;inset:0;z-index:80;background:var(--scrim2);display:flex;align-items:center;justify-content:center;padding:18px';
 const draw=()=>{
  o.innerHTML=`<div style="width:100%;background:linear-gradient(180deg,var(--sheetA),var(--sheetB));border:1px solid rgba(212,175,55,.45);border-radius:20px;padding:18px 16px 16px">
   <div style="font:700 21px Amiri;color:var(--gold2);text-align:center">وقت مخصص</div>
   <div style="font:12.5px Cairo;color:var(--mut);text-align:center;margin:4px 0 16px">من دقيقة واحدة لحد ٦ ساعات</div>
   <div style="margin-bottom:12px">
    <div style="font:12.5px Cairo;color:var(--mut);text-align:center;margin-bottom:6px">ساعات</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:12px">
     <button class="slst" data-k="h" data-d="1" style="width:56px;height:48px;border-radius:12px;border:1px solid rgba(212,175,55,.35);background:var(--sbtn);color:var(--gold2);font:700 22px Cairo">+</button>
     <div style="min-width:72px;text-align:center;font:700 32px Cairo;color:var(--strong);font-variant-numeric:tabular-nums">${ar(H())}</div>
     <button class="slst" data-k="h" data-d="-1" style="width:56px;height:48px;border-radius:12px;border:1px solid rgba(212,175,55,.35);background:var(--sbtn);color:var(--gold2);font:700 22px Cairo">−</button>
    </div>
   </div>
   <div>
    <div style="font:12.5px Cairo;color:var(--mut);text-align:center;margin-bottom:6px">دقايق</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:12px">
     <button class="slst" data-k="m" data-d="5" style="width:56px;height:48px;border-radius:12px;border:1px solid rgba(212,175,55,.35);background:var(--sbtn);color:var(--gold2);font:700 22px Cairo">+</button>
     <div style="min-width:72px;text-align:center;font:700 32px Cairo;color:var(--strong);font-variant-numeric:tabular-nums">${ar(M())}</div>
     <button class="slst" data-k="m" data-d="-5" style="width:56px;height:48px;border-radius:12px;border:1px solid rgba(212,175,55,.35);background:var(--sbtn);color:var(--gold2);font:700 22px Cairo">−</button>
    </div>
   </div>
   <div id="slptot" style="margin:16px 0 4px;text-align:center;font:600 15px Cairo;color:var(--gold)">${sleepMinTxt(m)}</div>
   <button id="slpok" style="margin-top:12px;width:100%;padding:14px;border:0;border-radius:14px;font:700 17px Cairo;color:var(--onGold);background:linear-gradient(180deg,var(--gold2),var(--gold));${m<1?'opacity:.5':''}">تم</button>
   <button id="slpback" style="margin-top:6px;width:100%;padding:10px;border:0;background:none;color:var(--mut);font:600 14px Cairo">رجوع</button>
  </div>`;
  o.querySelectorAll('.slst').forEach(b=>b.onclick=()=>{
   const k=b.dataset.k,d=+b.dataset.d;
   let v=m;
   if(k==='h')v=m+d*60; else v=m+d;
   m=Math.max(1,Math.min(360,v));
   draw();
  });
  const okb=o.querySelector('#slpok');if(okb)okb.onclick=()=>{if(m<1)return;sleepCustomSave(m);sleepSet(m);o.remove();const sh=$('#slpsheet');if(sh)sh.remove();if(lv==='player')renderPlayerView()};
  const bkb=o.querySelector('#slpback');if(bkb)bkb.onclick=()=>o.remove();
 };
 draw();
 document.body.appendChild(o);
}
function sleepSheet(){
 let o=$('#slpsheet');
 if(o){o.remove();return}
 const opts=[['٥ دقايق',5],['١٠ دقايق',10],['١٥ دقيقة',15],['٣٠ دقيقة',30],['ساعة',60],['ساعتين',120]];
 o=document.createElement('div');o.id='slpsheet';
 o.style.cssText='position:fixed;inset:0;z-index:70;background:var(--scrim);display:flex;align-items:flex-end';
 o.innerHTML=`<div style="width:100%;background:linear-gradient(180deg,var(--sheetA),var(--sheetB));border-top:1px solid rgba(212,175,55,.4);border-radius:20px 20px 0 0;padding:16px 16px 24px">
  <div style="font:700 20px Amiri;color:var(--gold2)">مؤقت الإيقاف</div>
  <div style="font:12.5px Cairo;color:var(--mut);margin:4px 0 14px">هيتوقف التشغيل لوحده لما الوقت يخلص</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${opts.map(x=>`<button class="slpo" data-m="${x[1]}" style="padding:14px;border-radius:14px;border:1px solid rgba(212,175,55,.3);background:var(--sbtn);color:var(--txt);font:600 15px Cairo">${x[0]}</button>`).join('')}</div>
  <div style="display:flex;gap:8px;margin-top:10px">
   <button id="slpcus" style="flex:1;padding:14px;border-radius:14px;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);color:var(--gold2);font:600 15px Cairo">وقت مخصص${sleepCustomGet()?' · '+sleepMinTxt(sleepCustomGet()):''}</button>
   <button id="slpedit" style="width:64px;padding:14px;border-radius:14px;border:1px solid var(--soft);background:none;color:var(--mut);font:600 13px Cairo">تعديل</button>
  </div>
  <button id="slpc" style="margin-top:12px;width:100%;padding:13px;border-radius:14px;border:1px solid var(--soft);background:none;color:var(--mut);font:600 15px Cairo">إلغاء المؤقت</button>
  <button id="slpx" style="margin-top:6px;width:100%;padding:10px;border:0;background:none;color:var(--mut);font:600 14px Cairo">إغلاق</button>
 </div>`;
 document.body.appendChild(o);
 o.querySelectorAll('.slpo').forEach(b=>b.onclick=()=>{sleepSet(+b.dataset.m);o.remove()});
 $('#slpc').onclick=()=>{sleepClear();o.remove();if(lv==='player')renderPlayerView();try{updMsg('اتلغى مؤقت الإيقاف')}catch(e){}};
 $('#slpcus').onclick=()=>{const v=sleepCustomGet();if(v){sleepSet(v);o.remove()}else{sleepPicker()}};
 $('#slpedit').onclick=()=>sleepPicker();
 $('#slpx').onclick=()=>o.remove();
}

function fmtT(t){if(!t||!isFinite(t))return '٠:٠٠';const m=Math.floor(t/60),s=Math.floor(t%60);return ar(m)+':'+(s<10?'٠':'')+ar(s)}
function mediaInfo(){try{const r=RECS[cur.r],s=QURAN[cur.s-1];return JSON.stringify({title:'سورة '+(s?s.name:''),artist:r?(r.name+((audio.dataset&&audio.dataset.local==='1')?' · من الجهاز':'')):'',art:(r&&r.img)||'',playing:!audio.paused,sub:mediaSub()})}catch(e){return '{}'}}
function mediaPush(start){try{if(!IS_NATIVE)return;if(start&&NB.mediaStart)NB.mediaStart(mediaInfo());else if(NB.mediaUpdate)NB.mediaUpdate(mediaInfo())}catch(e){log('media '+e)}}
function mediaStop(){try{if(IS_NATIVE&&NB.mediaStop)NB.mediaStop()}catch(e){log('media stop '+e)}}
window.__mediaCmd=function(c){
 try{
  if(typeof RARE!=='undefined'&&RARE&&RARE.mediaOn&&RARE.a){
   if(c==='play'){RARE.err='';const p=RARE.a.play();if(p&&p.catch)p.catch(()=>{});try{rarePaint()}catch(e){}return 'ok'}
   if(c==='pause'){RARE.a.pause();try{rarePaint()}catch(e){}return 'ok'}
   if(c==='stop'){try{rareStopAll();if(RARE.open>=0)renderRare()}catch(e){}return 'ok'}
   if(c==='next'||c==='prev'){try{rareSkip(c==='next'?1:-1)}catch(e){}return 'ok'}
  }
  if(typeof LIVE!=='undefined'&&LIVE&&LIVE.on&&LIVE.a){
   if(c==='play'){livePlay();return 'ok'}
   if(c==='pause'){LIVE.a.pause();return 'ok'}
   if(c==='stop'){liveStop();return 'ok'}
   if(c==='next'||c==='prev'){return 'ok'}
  }
  if(c==='play'){audio.play().catch(()=>{});try{if(lv==='player')renderPlayerView()}catch(e){}}
  else if(c==='pause'){audio.pause();try{if(lv==='player')renderPlayerView()}catch(e){}}
  else if(c==='stop'){stopAudio()}
  else if(c==='next'||c==='prev'){const r=RECS[cur.r],d=c==='next'?1:-1;let m=cur.s+d;while(m>=1&&m<=114&&!r.surahs.includes(m))m+=d;if(m>=1&&m<=114)playSurah(m)}
  return 'ok'
 }catch(e){return 'err'}
};
function playSurah(n,ri=cur.r){
 cur={r:ri,s:n};const r=RECS[ri];if(!r.surahs.includes(n))return;
 try{if(typeof RARE!=='undefined'&&RARE.a&&!RARE.a.paused){RARE.a.pause();RARE.mediaOn=false}}catch(e){}
 try{if(typeof LIVE!=='undefined'&&LIVE.a&&!LIVE.a.paused){LIVE.a.pause();LIVE.on=false}}catch(e){}
 const _st=$('#plstat');if(_st){delete _st.dataset.err}
 try{dlRefresh()}catch(e){}
 const _loc=dlLocalUrl(ri,n);
 audio.src=_loc||(r.server+String(n).padStart(3,'0')+'.mp3');
 try{audio.dataset.local=_loc?'1':''}catch(e){}
 audio.load();audio.play().catch(()=>{});mediaPush(true);
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+QURAN[n-1].name,artist:r.name,album:'دليل صلاتك'});navigator.mediaSession.setActionHandler('nexttrack',()=>{const st=d=>{let m=cur.s+d;while(m>=1&&m<=114&&!r.surahs.includes(m))m+=d;if(m>=1&&m<=114)playSurah(m)};st(1)});navigator.mediaSession.setActionHandler('previoustrack',()=>{const st=d=>{let m=cur.s+d;while(m>=1&&m<=114&&!r.surahs.includes(m))m+=d;if(m>=1&&m<=114)playSurah(m)};st(-1)})}catch(e){}}
 if(lv!=='player'){lv='player';if(ST[ST.length-1]&&ST[ST.length-1].k==='reader'){ST=[{k:'tab',t:'listen'}]}ST.push({k:'player',r:cur.r,s:n});ensureSentinel()}else{ST[ST.length-1]={k:'player',r:cur.r,s:n}}
 renderListen();
}
function stopAudio(){try{audio.pause();audio.currentTime=0;audio.removeAttribute('src');audio.load()}catch(e){}try{mediaStop()}catch(e){}try{sleepClear()}catch(e){}try{paintMini()}catch(e){}}
function goBackView(){navBack()}

function updateTimes(){
 try{paintMini()}catch(e){}
 const c=$('#ct'),d=$('#dt'),r=$('#rt'),k=$('#sk'),st=$('#plstat');
 const dur=audio.duration,t=audio.currentTime||0;
 if(dur&&isFinite(dur)&&dur>0){
  if(c)c.textContent=fmtT(t);
  if(d)d.textContent='المدة '+fmtT(dur);
  if(r)r.textContent='فاضل '+fmtT(Math.max(0,dur-t));
  if(k){k.disabled=false;k.value=Math.min(1000,t/dur*1000)}
  if(st){st.textContent='';st.classList.add('hidden')}
 }else{
  if(c)c.textContent='';if(d)d.textContent='';if(r)r.textContent='';
  if(k)k.disabled=true;
  if(st&&!st.dataset.err){st.textContent='بيتحمّل السورة…';st.classList.remove('hidden')}
 }
}
['loadedmetadata','durationchange','canplay','playing','seeked','progress'].forEach(ev=>audio.addEventListener(ev,updateTimes));
audio.onerror=()=>{
 if(audio.dataset&&audio.dataset.local==='1'){
  audio.dataset.local='';
  try{dlDelete([dlKey(cur.r,cur.s)])}catch(e){}
  try{updMsg('الملف المحفوظ مش موجود، بنشغّل من النت')}catch(e){}
  try{const r=RECS[cur.r];audio.src=r.server+String(cur.s).padStart(3,'0')+'.mp3';audio.load();audio.play().catch(()=>{})}catch(e){}
  return;
 }
 const st=$('#plstat');if(st){st.dataset.err='1';st.textContent='مقدرناش نحمّل السورة. اتّأكد من النت وجرّب تاني.';st.classList.remove('hidden')}const k=$('#sk');if(k)k.disabled=true};
audio.ontimeupdate=()=>{updateTimes();try{if(audio.getAttribute('src')&&!audio.paused)mySavePos(myCurItem(),audio.currentTime)}catch(e){}};
audio.addEventListener('play',()=>{try{paintMini()}catch(e){}mediaPush(false)});audio.addEventListener('pause',()=>{try{paintMini()}catch(e){}mediaPush(false)});audio.addEventListener('emptied',()=>{try{paintMini()}catch(e){}});
audio.onended=()=>{if(plNext())return;const r=RECS[cur.r];let m=cur.s+1;while(m<=114&&!r.surahs.includes(m))m++;if(m<=114)playSurah(m);else{try{mediaStop()}catch(e){}}};


/* ---------- settings: adhan voice + popup background ---------- */
const ADH=[
 {n:'الأذان الأول',d:'تسجيل كامل · ١:٢٦ د'},
 {n:'الأذان الثاني',d:'تسجيل كامل · ٢:٣٤ د'},
 {n:'الأذان الثالث',d:'تسجيل كامل · ٣:٠٣ د'},
 {n:'الأذان الرابع',d:'تسجيل قصير · ٠:٤٢ د'},
 {n:'أذان مصر ١',d:'تسجيل كامل · ٤:٠٦ د'},
 {n:'أذان مصر ٢',d:'تسجيل كامل · ٣:٥٧ د'},
 {n:'أذان مصر ٣',d:'تسجيل كامل · ٣:٣٠ د'},
 {n:'أذان مصر ٤',d:'تسجيل كامل · ٣:٢١ د'},
 {n:'أذان مصر ٥',d:'تسجيل كامل · ٣:٢٤ د'},
 {n:'أذان مصر ٦',d:'تسجيل كامل · ٢:٤٦ د'},
 {n:'أذان مصر ٧',d:'تسجيل كامل · ٢:٠٨ د'},
 {n:'أذان مصر ٨',d:'تسجيل كامل · ٤:١٢ د'},
 {n:'أذان مصر ٩',d:'تسجيل كامل · ٣:٠٤ د'},
 {n:'أذان المنشاوي',d:'تسجيل كامل · ٣:٥٣ د'},
 {n:'أذان نصر الدين طوبار',d:'تسجيل كامل · ٤:٢٣ د'},
 {n:'أذان النقشبندي',d:'تسجيل كامل · ٢:٢٤ د'}];
const BGS=[
 {n:'كحلي وذهبي'},
 {n:'مسجد باريس'},
 {n:'مئذنة خيوة'},
 {n:'القبة الخضراء'},
 {n:'مئذنة الدوحة'},
 {n:'الحرم المكي'},
 {n:'مدخل الحرم المكي'},
 {n:'المسجد النبوي من أعلى'},
 {n:'المسجد النبوي'},
 {n:'المسجد النبوي (٢)'},
 {n:'قبة الصخرة'},
 {n:'جامع محمد علي'},
 {n:'مسجد السلطان حسن'},
 {n:'الجامع الأزهر'},
 {n:'الجامع الأزرق'},
 {n:'الجامع الأزرق (٢)'},
 {n:'غروب على مئذنة'},
 {n:'مئذنة المسجد النبوي ليلًا'},
 {n:'صحن الجامع الأموي'},
 {n:'أقواس تاج محل'},
 {n:'قبة الصخرة عند الغروب'},
 {n:'مسجد ليلًا'},
 {n:'جامع محمد علي ليلًا'},
 {n:'مئذنة محمد علي'},
 {n:'مئذنة وهلال'},
 {n:'جامع محمد علي من بعيد'}];
let OPT={adhan:1,bg:1,prespeak:1};
function loadOpts(){try{if(IS_NATIVE)hasCustom=+NB.customInfo()>0}catch(e){}try{if(IS_NATIVE)OPT=Object.assign(OPT,JSON.parse(NB.getOpts()||'{}'));else OPT=Object.assign(OPT,JSON.parse(localStorage.opts||'{}'))}catch(e){log('opts '+e)}}
function saveOpt(k,v){OPT[k]=v;try{if(IS_NATIVE)NB.setOpt(k,v);else localStorage.opts=JSON.stringify(OPT)}catch(e){log('saveOpt '+e)}}
let pvIdx=0,customMsg='',hasCustom=false;
const SIL_N=['الفجر','الظهر','العصر','المغرب','العشاء'];
function silGet(){try{if(IS_NATIVE)return JSON.parse(NB.getSilent()||'{}')}catch(e){log('sil '+e)}return {mask:+localStorage.sm||0,until:+localStorage.su||0}}
function silSet(m,u){try{if(IS_NATIVE){const r=String(NB.setSilent(m,String(u)));if(r.startsWith('error'))log('silent '+r)}else{localStorage.sm=m;localStorage.su=u}}catch(e){log('silent '+e)}}
function silHtml(){const s=silGet(),m=s.mask||0,today=(s.until||0)>Date.now();
 return `<h3 class="sh">وضع الصامت (من غير صوت الأذان)</h3><button class="pickb" id="sltd" style="width:100%;background:none">${today?'🔕 الأذان صامت لحد نص الليل · اضغط للإلغاء':'🔔 اكتم صوت الأذان النهاردة كله'}</button>
 <div class="loc" style="margin-top:8px">أو اكتم صلوات معيّنة على طول (بيجيلك إشعار هادي بدون صوت وبدون شاشة الأذان):</div>
 <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${SIL_N.map((n,i)=>`<button class="pickb sln" data-i="${i}" style="flex:1 1 28%;margin:0;padding:10px;background:none">${(m>>i)&1?'🔕':'🔔'} ${n}</button>`).join('')}</div>
 <button class="pickb" id="slall" style="width:100%;background:none">${m===31?'رجّع صوت كل الأذان':'اكتم كل الأذان'}</button>`}
function silBind(){const s0=()=>silGet();
 $('#sltd').onclick=()=>{const s=s0(),d=new Date();d.setHours(24,0,0,0);silSet(s.mask||0,(s.until||0)>Date.now()?0:d.getTime());renderSet()};
 $$('#tab-set .sln').forEach(b=>b.onclick=()=>{const s=s0();silSet((s.mask||0)^(1<<+b.dataset.i),s.until||0);renderSet()});
 $('#slall').onclick=()=>{const s=s0();silSet((s.mask||0)===31?0:31,s.until||0);renderSet()}}
function setExtraHtml(){
 const mi=methodIdx(),o=offs(),iq=iqCfg();
 const orow=(k,cls,val)=>{const n=pnOf(k);return `<div class="ofr"><span class="ofn">${n}</span><button class="${cls}" data-k="${k}" data-d="-1">−</button><span class="ofv">${val}</span><button class="${cls}" data-k="${k}" data-d="1">+</button></div>`};
 return `<h3 class="sh">طريقة حساب المواقيت</h3>
 <select id="meth" class="sel">${METHODS.map(([k,n],i)=>`<option value="${i}" ${i===mi?'selected':''}>${n}</option>`).join('')}</select>
 <h3 class="sh">المدينة / الموقع</h3>
 <div class="date" style="margin-top:0">الحالي: ${placeName()} · ${ar(coords.latitude.toFixed(2))}، ${ar(coords.longitude.toFixed(2))}</div>
 <div class="chips" id="cities">${CITIES.map((c,i)=>`<button class="chip" data-c="${i}">${c[0]}</button>`).join('')}</div>
 <button class="pickb" id="usegps" style="width:100%;background:none">📡 استخدم موقعي الحالي (GPS)</button>
 <div class="manrow"><div class="mf"><span>خط العرض</span><input id="mlat" type="number" step="0.0001" inputmode="decimal" value="${coords.latitude.toFixed(4)}"></div><div class="mf"><span>خط الطول</span><input id="mlon" type="number" step="0.0001" inputmode="decimal" value="${coords.longitude.toFixed(4)}"></div><button id="msave" class="conf">حفظ</button></div>
 <h3 class="sh">تعديل دقايق الصلوات</h3>
 <div class="date" style="margin-top:0">بالدقيقة، وبيتطبق على المواقيت وعلى الأذان والودجت.</div>
 ${OFFK.map(k=>orow(k,'ofb',((+o[k]||0)>0?'+':'')+(+o[k]||0))).join('')}
 <h3 class="sh">تنبيه الإقامة</h3>
 <button class="pickb" id="iqon" style="width:100%;background:none">${iq.on?'✅ شغّال':'⬜ مقفول'} · إشعار «الإقامة» بعد كل أذان</button>
 <div class="date" style="margin-top:6px">لما تشغّله أول مرة بيتحدد: الفجر 20 · الظهر 15 · العصر 15 · المغرب 10 · العشاء 15، وتقدر تعدّلهم تحت.</div>
 <div class="date" style="margin-top:8px">دقايق الإقامة بعد الأذان لكل صلاة:</div>
 ${OFFK.map(k=>orow(k,'iqb',+iq[k]||0)).join('')}`;
}
function renderSet(){
 const bgCard=i=>`<button class="bgc ${OPT.bg===i?'on':''}" data-i="${i}">${i?`<img src="bg/${i}.jpg" alt="">`:'<div class="plain"></div>'}<span>${BGS[i].n}</span></button>`;
 $('#tab-set').innerHTML=`<h2>الإعدادات</h2><div class="date">اختار صوت الأذان وخلفية شاشته</div><h3 class="sh">المظهر</h3><div class="themebar"><button class="thb${themePref()==='day'?' on':''}" data-th="day">نهاري</button><button class="thb${themePref()==='night'?' on':''}" data-th="night">ليلي</button><button class="thb${themePref()==='sys'?' on':''}" data-th="sys">حسب النظام</button></div><div class="tfs">الشكل ده بيطبّق على التطبيق كله، مش الصفحة الرئيسية بس.</div>
 <h3 class="sh">رمضان</h3><button class="pickb" id="rmdtog" style="width:100%;background:none">${ramadanOn()?'✅ شغّال':'⬜ مقفول'} · وضع رمضان</button>
 <h3 class="sh">صوت الأذان</h3>`+ADH.map((x,j)=>`<div class="rec ${OPT.adhan===j+1?'on':''}" data-i="${j+1}"><span class="av">${ar(j+1)}</span><div style="flex:1;text-align:right"><div class="nm">${x.n}</div><div class="ty">${x.d}</div></div><span class="pvb" data-i="${j+1}">${pvIdx===j+1?'⏹':'▶'}</span></div>`).join('')+
 `<div class="rec ${OPT.adhan===5?'on':''}" data-i="5"><span class="av">♪</span><div style="flex:1;text-align:right"><div class="nm">ملف من تلفونك</div><div class="ty">${hasCustom?'اتحدد ملف · اضغط عشان تختاره':'لسه ماحددتش ملف'}</div></div><span class="pvb" data-i="5">${pvIdx===5?'⏹':'▶'}</span></div>
 <button class="pickb" id="tst" style="width:100%;background:none">▶ جرّب الأذان (شاشة كاملة بالصوت والخلفية المختارين)</button>
 <button class="pickb" id="shr" style="width:100%;background:none">↗ شارك التطبيق مع أصحابك</button>
 <button class="pickb" id="updb" style="width:100%;background:none;margin-top:8px">🔄 التحقق من التحديث</button>
 <label class="pickb">📁 اختار ملف صوت من التلفون<input type="file" id="cf" accept="audio/*" hidden></label>
 <div class="cmsg">${customMsg}</div>
 ${silHtml()}
 ${setExtraHtml()}
 <h3 class="sh">نظام الوقت</h3>
 <button class="pickb" id="h12b" style="width:100%;background:none">١٢ ساعة (صباح/مساء)${is24()?'':' ✓'}</button>
 <button class="pickb" id="h24b" style="width:100%;background:none;margin-top:8px">٢٤ ساعة${is24()?' ✓':''}</button>
 <h3 class="sh">دعاء بعد الأذان</h3> <button class="pickb" id="aduat" style="width:100%;background:none">${aduaOn()?'✅ شغّال':'⬜ مقفول'} · دعاء «اللهم رب هذه الدعوة التامة» بعد ما الأذان يخلص</button> <button class="pickb" id="aduap" style="width:100%;background:none;margin-top:8px">▶ جرّب شكل الدعاء</button>
 <label class="pickb" style="width:100%;background:none;margin-top:8px;display:block;text-align:center">اختار ملف صوت للدعاء من تليفونك<input type="file" id="aduafl" accept="audio/*" hidden></label>
 <button class="pickb" id="aduaclr" style="width:100%;background:none;margin-top:8px">مسح ملف الدعاء (يرجع نص بس)</button>
 <div class="tfs">الصوت دلوقتي: ${aduaHasFile()?'ملف من تليفونك — بيتشغّل مع الكارت':'نص بس — مفيش تسجيل مدمج في التطبيق'}</div>
 <h3 class="sh">تذكير الورد</h3><button class="pickb" id="wirdtog" style="width:100%;background:none">${wirdCfg().on?'✅ شغّال':'⬜ مقفول'} · إشعار «ورد الختمة» كل يوم ${wirdCfg().time}</button>
 <div class="manrow" style="margin-top:8px"><div class="mf"><span>وقت التذكير</span><input id="wirdtime" type="time" value="${wirdCfg().time}"></div></div>
 <button class="pickb" id="wirdtest" style="width:100%;background:none;margin-top:8px">▶ جرّب إشعار الورد</button>
 <div class="tfs">لو الورد اتفوّت، بيجيلك إشعار صغير من غير صوت بعد التذكير بساعتين، وبيختفي لوحدو أول ما تسجل وردك.</div>
 ${nabiHtml()}
 <h3 class="sh">تنبيه قبل الصلاة</h3><button class="pickb" id="pre" style="width:100%;background:none">${preOn()?'✅ شغّال':'⬜ مقفول'} · إشعار «اقتربت صلاة…» قبل كل صلاة بربع ساعة</button><button class="pickb" id="prsp" style="width:100%;background:none;margin-top:8px">${OPT.prespeak?'🔊 نطق «اقتربت صلاة…» بالصوت: شغّال':'🔇 نطق «اقتربت صلاة…» بالصوت: مقفول'}</button><button class="pickb" id="pret" style="width:100%;background:none;margin-top:8px">▶ جرّب إشعار الاقتراب</button>
 <button class="pickb" id="firb" style="width:100%;background:none;margin-top:8px">🛠 سجل التنبيهات (للتشخيص لو الأذان فاتك)</button><pre id="firlog" class="hidden" style="white-space:pre-wrap;text-align:right;font-size:13px;line-height:1.9;background:rgba(0,0,0,.35);padding:10px;border-radius:10px;margin-top:8px"></pre>
 <h3 class="sh">خلفية شاشة الأذان</h3><div class="bgg">${BGS.map((_,i)=>bgCard(i)).join('')}</div>
 <div class="loc" style="line-height:1.9;margin-top:18px">المطوّر: مهندس هادي خليفه</div>`;
 $$('#tab-set .rec').forEach(el=>el.onclick=e=>{const i=+el.dataset.i;if(e.target.classList.contains('pvb')){togglePv(i);return}if(i===5&&!hasCustom){customMsg='اختار ملف الأول';renderSet();return}saveOpt('adhan',i);renderSet()});
 $$('#tab-set .thb').forEach(b=>b.onclick=()=>setTheme(b.dataset.th));
 const rt=$('#rmdtog');if(rt)rt.onclick=()=>{localStorage.rmd=ramadanOn()?'0':'1';afterTimeChange()};
 const b12=$('#h12b'),b24=$('#h24b');
 if(b12)b12.onclick=()=>{localStorage.h24='0';afterTimeChange()};
 if(b24)b24.onclick=()=>{localStorage.h24='1';afterTimeChange()};
 const adt=$('#aduat');if(adt)adt.onclick=()=>{aduaSet(!aduaOn());renderSet()};
 const adp=$('#aduap');if(adp)adp.onclick=()=>{if(!showAdhanDua('العصر',true))customMsg='الدعاء مش موجود في بيانات التطبيق';renderSet()};
 const adf=$('#aduafl');if(adf)adf.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  if(f.size>15*1048576){customMsg='الملف كبير (الحد ١٥ ميجا)';renderSet();return}
  const r=new FileReader();r.onload=()=>{try{const b64=String(r.result).split(',')[1]||'';const res=String(NB.saveDua(b64));
   if(res.startsWith('ok')){customMsg='تم. ملف الدعاء اتحدد وهيتشغّل بعد الأذان.'}else{customMsg=res==='error:notaudio'?'الملف ده مش ملف صوت صالح':'تعذر حفظ الملف ('+res+')'}}catch(e){customMsg='خطأ: '+e;log('dua pick '+e)}renderSet()};
  r.onerror=()=>{customMsg='تعذرت قراءة الملف';renderSet()};r.readAsDataURL(f)};
 const aclr=$('#aduaclr');if(aclr)aclr.onclick=()=>{try{if(IS_NATIVE)NB.duaClear()}catch(e){}customMsg='اتمسح. الدعاء هيتقال نص بس.';renderSet()};
 const sh=$('#shr');if(sh)sh.onclick=shareApp;
 const ub=$('#updb');if(ub)ub.onclick=()=>checkUpdate(true);
 silBind();
 nabiBind();
 const msel=$('#meth');if(msel)msel.onchange=()=>{localStorage.method=msel.value;afterTimeChange()};
 $$('#cities .chip').forEach(b=>b.onclick=()=>{const c=CITIES[+b.dataset.c];coords={latitude:c[1],longitude:c[2]};localStorage.coords=JSON.stringify(coords);localStorage.place=c[0];afterTimeChange()});
 const ug=$('#usegps');if(ug)ug.onclick=async()=>{try{await locate();localStorage.place='موقعي (GPS)'}catch(e){log('gps '+e)}afterTimeChange()};
 const ms=$('#msave');if(ms)ms.onclick=()=>{const la=parseFloat($('#mlat').value),lo=parseFloat($('#mlon').value);
  if(isFinite(la)&&isFinite(lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180){coords={latitude:la,longitude:lo};localStorage.coords=JSON.stringify(coords);localStorage.place='إحداثيات يدوية';afterTimeChange()}else{customMsg='الإحداثيات مش صحيحة';renderSet()}};
 $$('#tab-set .ofb').forEach(b=>b.onclick=()=>{const k=b.dataset.k,o=offs();setOff(k,(+o[k]||0)+(+b.dataset.d));afterTimeChange()});
 $$('#tab-set .iqb').forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=iqCfg();setIq(k,Math.max(0,Math.min(60,(+c[k]||0)+(+b.dataset.d))));setIq('on',1);afterTimeChange()});
 const iqo=$('#iqon');if(iqo)iqo.onclick=()=>{const c=iqCfg();const on=c.on?0:1;setIq('on',on);
  if(on){let any=false;OFFK.forEach(k=>{if(+c[k])any=true});if(!any){const d={Fajr:20,Dhuhr:15,Asr:15,Maghrib:10,Isha:15};OFFK.forEach(k=>setIq(k,d[k]))}}
  afterTimeChange()};
 $('#prsp').onclick=()=>{OPT.prespeak=OPT.prespeak?0:1;try{if(IS_NATIVE)NB.setOpt('prespeak',OPT.prespeak)}catch(e){log('prsp '+e)}renderSet()};
 $('#pre').onclick=()=>{localStorage.pre=preOn()?'0':'1';scheduleAll();renderSet()};$('#pret').onclick=()=>{try{if(IS_NATIVE)NB.testPre('الظهر')}catch(e){log('testPre '+e)}};
 const wt=$('#wirdtog');if(wt)wt.onclick=()=>{const c=wirdCfg();setWirdCfg('on',c.on?0:1);renderSet()};
 const wti=$('#wirdtime');if(wti)wti.onchange=()=>{setWirdCfg('time',wti.value||'21:00');renderSet()};
 const wtt=$('#wirdtest');if(wtt)wtt.onclick=()=>{try{if(IS_NATIVE){const r=String(NB.testWird?NB.testWird(wirdBody()):'error:soon');if(r.startsWith('error')){customMsg='الإشعار التجريبي متاح على التطبيق بس';renderSet()}}else{customMsg='الإشعار التجريبي متاح على التطبيق بس';renderSet()}}catch(e){log('testWird '+e)}};
 const fb=$('#firb');if(fb)fb.onclick=()=>{const p=$('#firlog');p.classList.toggle('hidden');try{p.textContent=IS_NATIVE?(String(NB.fires())||'لسه مفيش تنبيهات اتسجلت. لو الأذان فاتك ومفيش سطر هنا وقتها، يبقى الموبايل قفل التنبيه: راجع صلاحية البطارية في شاشة البداية.'):'السجل متاح على التطبيق بس'}catch(e){p.textContent='خطأ: '+e}};
 const ts=$('#tst');if(ts)ts.onclick=()=>{try{if(IS_NATIVE){const r=String(NB.testAdhan());if(r.startsWith('error')){customMsg='تعذر فتح المعاينة';log('test '+r);renderSet()}}else{customMsg='المعاينة متاحة على التطبيق بس';renderSet()}}catch(e){log('test '+e)}};
 const cf=$('#cf');if(cf)cf.onchange=()=>pickCustom(cf.files[0]);
 $$('#tab-set .bgc').forEach(el=>el.onclick=()=>{saveOpt('bg',+el.dataset.i);renderSet()});
}
function pickCustom(f){
 if(!f)return;if(!IS_NATIVE){customMsg='متاح على التطبيق بس';renderSet();return}
 if(f.size>15*1048576){customMsg='الملف كبير (الحد ١٥ ميجا)';renderSet();return}
 const r=new FileReader();r.onload=()=>{try{const b64=String(r.result).split(',')[1]||'';const res=String(NB.saveCustom(b64));
  if(res.startsWith('ok')){hasCustom=true;saveOpt('adhan',5);customMsg='تم. الملف '+f.name.replace(/</g,'')+' هيتشغل وقت الأذان.'}else{customMsg=res==='error:notaudio'?'الملف ده مش ملف صوت صالح':'تعذر حفظ الملف ('+res+')'}}catch(e){customMsg='خطأ: '+e;log('pick '+e)}renderSet()};
 r.onerror=()=>{customMsg='تعذرت قراءة الملف';renderSet()};r.readAsDataURL(f)}
function togglePv(i){try{if(pvIdx===i){NB&&NB.stopPreview();pvIdx=0}else{if(NB){const r=NB.preview(i);if(String(r).startsWith('error'))log('preview '+r)}pvIdx=i}}catch(e){log('preview '+e);pvIdx=0}renderSet()}


/* ---------- hadith (Sahih al-Bukhari + Sahih Muslim) ---------- */
const HB={bukhari:{n:'صحيح البخاري'},muslim:{n:'صحيح مسلم'}};
const H={col:'bukhari',book:-1,q:'',page:1,data:{},norm:{}};
const normAr=t=>t.replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
async function hLoad(c){if(H.data[c])return H.data[c];const r=await fetch('hadith/'+c+'.json');if(!r.ok)throw new Error('HTTP '+r.status);H.data[c]=await r.json();return H.data[c]}
async function renderHadith(){
 const el=$('#tab-hadith');let d;
 el.innerHTML=`<h2>الأحاديث الصحيحة</h2><div class="date">صحيح البخاري وصحيح مسلم</div><div class="chips"><button class="chip ${H.col==='bukhari'?'on':''}" data-c="bukhari">البخاري</button><button class="chip ${H.col==='muslim'?'on':''}" data-c="muslim">مسلم</button></div><div id="hbody"><div class="date">جاري التحميل...</div></div>`;
 $$('#tab-hadith .chip').forEach(b=>b.onclick=()=>{H.col=b.dataset.c;H.book=-1;H.q='';H.page=1;renderHadith()});
 try{d=await hLoad(H.col)}catch(e){log('hadith '+e);$('#hbody').innerHTML='<div class="errbox">تعذر تحميل الأحاديث<br><small dir="ltr">'+esc(String(e.message||e))+'</small></div>';return}
 if(!H.norm[H.col])H.norm[H.col]=d.h.map(x=>normAr(x[2]));
 let idx=[];const q=normAr(H.q.trim());
 if(q){const N=H.norm[H.col];for(let i=0;i<d.h.length;i++){if(N[i].includes(q)&&(H.book<0||d.h[i][1]===H.book))idx.push(i)}}
 else if(H.book>=0){for(let i=0;i<d.h.length;i++)if(d.h[i][1]===H.book)idx.push(i)}
 const showList=q||H.book>=0;
 let html=`<div class="hs"><input id="hq" type="search" placeholder="ابحث في الأحاديث (بالعربي)" value="${esc(H.q)}"><button id="hgo" class="conf">بحث</button></div>`;
 html+=`<div class="hs"><select id="hbk"><option value="-1">كل الكتب (${d.b.length})</option>${d.b.map((n,i)=>`<option value="${i}" ${H.book===i?'selected':''}>${esc(hbkName(H.col,i))}</option>`).join('')}</select></div>`;
 if(showList){const per=25,tot=idx.length,pages=Math.max(1,Math.ceil(tot/per));H.page=Math.min(H.page,pages);
  html+=`<div class="date">${ar(tot)} حديث</div>`+idx.slice((H.page-1)*per,H.page*per).map(i=>{const x=d.h[i];return `<div class="hd"><div class="ht">${esc(x[2])}</div><div class="hr">${HB[H.col].n} · ${esc(hbkName(H.col,x[1]))} · حديث رقم ${ar(x[0])}</div></div>`}).join('')+
  `<div class="pg"><button id="hp" class="conf" ${H.page<=1?'disabled':''}>السابق</button><span>${ar(H.page)} / ${ar(pages)}</span><button id="hn" class="conf" ${H.page>=pages?'disabled':''}>التالي</button></div>`}
 else html+=`<div class="date" style="margin-top:14px">اختار كتاب من القايمة أو اكتب كلمة في البحث.</div>`;

 $('#hbody').innerHTML=html;
 const go=()=>{H.q=$('#hq').value;H.page=1;renderHadith()};
 $('#hgo').onclick=go;$('#hq').onkeydown=e=>{if(e.key==='Enter')go()};
 $('#hbk').onchange=e=>{H.book=+e.target.value;H.page=1;renderHadith()};
 const p=$('#hp'),n=$('#hn');if(p)p.onclick=()=>{H.page--;renderHadith();el.scrollTo(0,0)};if(n)n.onclick=()=>{H.page++;renderHadith();el.scrollTo(0,0)};
}
/* ---------- إذاعة القرآن الكريم ---------- */
const LIVE_URL='http://stream.radiojar.com/8s5u5tpdtwzuv';
const LIVE={a:null,on:false,err:'',busy:false};
function liveAud(){
 if(!LIVE.a){
  const a=new Audio();a.preload='none';LIVE.a=a;
  a.addEventListener('playing',()=>{LIVE.err='';LIVE.busy=false;liveMediaPush(false);livePaint()});
  a.addEventListener('pause',()=>{liveMediaPush(false);livePaint()});
  a.addEventListener('waiting',()=>{LIVE.busy=true;livePaint()});
  a.addEventListener('error',()=>{LIVE.busy=false;LIVE.err='الإذاعة مش شغالة دلوقتي. جرّب تاني بعد شوية.';LIVE.on=false;livePaint()});
 }
 return LIVE.a;
}
function liveMediaPush(start){
 try{if(!IS_NATIVE||!NB)return;
  const j=JSON.stringify({title:'إذاعة القرآن الكريم',artist:'',art:'',playing:!!(LIVE.a&&!LIVE.a.paused),sub:mediaSub()});
  if(start){if(NB.mediaStart){NB.mediaStart(j);LIVE.on=true}}
  else if(LIVE.on&&NB.mediaUpdate){NB.mediaUpdate(j)}}catch(e){}
}
function livePlay(){
 const a=liveAud();
 try{if(typeof RARE!=='undefined'&&RARE.a&&!RARE.a.paused){RARE.a.pause();RARE.mediaOn=false}}catch(e){}
 try{if(typeof audio!=='undefined'&&audio&&!audio.paused)audio.pause()}catch(e){}
 LIVE.err='';LIVE.busy=true;
 try{if(!a.src||a.src.indexOf('radiojar')<0){a.src=LIVE_URL;a.load()}}catch(e){}
 const p=a.play();if(p&&p.catch)p.catch(()=>{});
 liveMediaPush(true);livePaint();
}
function liveStop(){
 try{const a=LIVE.a;if(a){a.pause();a.removeAttribute('src');a.load()}}catch(e){}
 try{if(IS_NATIVE&&NB&&NB.mediaStop)NB.mediaStop()}catch(e){}
 LIVE.on=false;LIVE.err='';LIVE.busy=false;livePaint();
}
function livePaint(){
 const b=$('#rdbtn'),s=$('#rdst');if(!b||!s)return;
 const on=!!(LIVE.a&&!LIVE.a.paused);
 b.textContent=on?'⏸':'▶';
 s.textContent=LIVE.err?LIVE.err:(on?'شغالة دلوقتي':(LIVE.busy?'بيحمل…':'متوقفة'));
 const sl=$('#rdslp');if(sl){const t=sleepUntilMs();sl.dataset.on=t?'1':'0';sl.textContent=t?'مؤقت الإيقاف · '+sleepTxt():'مؤقت الإيقاف'}
}
function renderLive(){
 const el=$('#tab-live');
 el.innerHTML=`<h2>إذاعة القرآن الكريم</h2>
 <div class="abcard" style="margin-top:14px;padding:26px 18px">
  <button id="rdbtn" style="width:92px;height:92px;border-radius:50%;border:2px solid var(--gold);background:rgba(212,175,55,.14);color:var(--gold2);font:700 30px Cairo;cursor:pointer">▶</button>
  <div id="rdst" class="date" style="margin-top:14px;min-height:20px">متوقفة</div>
  <button class="plslp" id="rdslp" data-on="0" style="margin-top:16px">مؤقت الإيقاف</button>
 </div>`;
 $('#rdbtn').onclick=()=>{const on=LIVE.a&&!LIVE.a.paused;if(on){try{LIVE.a.pause()}catch(e){}}else livePlay();livePaint()};
 $('#rdslp').onclick=()=>sleepSheet();
 livePaint();
}
const SHARE_URL='https://github.com/ahogroup253/dalil-salatak/releases/latest';
function shareApp(){const t='دليل صلاتك: مواقيت الصلاة والأذان والأذكار والقرآن الكريم والأحاديث الصحيحة. حمّله من هنا: '+SHARE_URL;
 try{if(IS_NATIVE)NB.share(t);else if(navigator.share)navigator.share({text:t});else{customMsg='المشاركة متاحة على التطبيق بس';renderSet()}}catch(e){log('share '+e)}}


/* ---------- download counter (public GitHub release counts) ---------- */
const DL_URL='https://api.github.com/repos/ahogroup253/dalil-salatak/releases';
function paintDl(n){/* سطر التحميلات اتشال في 3.14 — بنعرض عدد التليفونات بس */}
const PHONES_URL='https://dalil-counter.ahogroup253.workers.dev/count';
function paintPhones(n){
 try{
  const el=$('#phc');if(!el)return;
  el.textContent=(+n>0)?(' · التليفونات:\u00A0'+ar(+n)):'';
 }catch(e){}
}
/* بيقرا الرقم الحي من نفس العدّاد اللي التطبيق بيبعتله، وبيحفظه 6 ساعات.
   لو النت وقع بيرجع لآخر رقم شافه الجهاز وقت التثبيت. */
async function loadPhones(){
 const c=+localStorage.phN||0,at=+(localStorage.phAt||0);
 if(c>0)paintPhones(c);
 if(c>0&&Date.now()-at<21600000)return;
 try{
  const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
  const tid=ctl?setTimeout(()=>{try{ctl.abort()}catch(e){}},8000):0;
  const r=await fetch(PHONES_URL,{cache:'no-store',signal:ctl?ctl.signal:undefined});
  if(tid)clearTimeout(tid);
  if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json();const n=+((j&&j.value)||0);
  if(n>0){localStorage.phN=String(n);localStorage.phAt=String(Date.now());paintPhones(n)}
 }catch(e){
  log('phones '+e);
  try{if(!(+localStorage.phN>0)&&IS_NATIVE&&NB.phonesCount){const n=+NB.phonesCount()||0;if(n>0)paintPhones(n)}}catch(e2){}
 }
}
async function loadDlCount(){
 const n0=+localStorage.dlN||0,at=+(localStorage.dlAt||0);
 if(n0&&Date.now()-at<21600000){paintDl(n0);return}
 try{
  const r=await fetch(DL_URL,{cache:'no-store'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json();
  if(!Array.isArray(j))throw new Error('bad file');
  const n=j.reduce((a,x)=>a+((x&&x.assets)||[]).reduce((b,as)=>b+(+as.download_count||0),0),0);
  localStorage.dlN=String(n);localStorage.dlAt=String(Date.now());paintDl(n);
 }catch(e){log('dl count '+e);if(n0)paintDl(n0)}
}

/* ---------- in-app update ---------- */
const UPDATE_URL='https://raw.githubusercontent.com/ahogroup253/dalil-salatak/main/update.json';
const APP_CODE=43,APP_NAME='3.31';
function curVer(){try{if(IS_NATIVE){const v=JSON.parse(NB.appVersion());if(v&&v.code)return{code:+v.code,name:String(v.name||'')}}}catch(e){log('ver '+e)}return{code:APP_CODE,name:APP_NAME}}
function updMsg(t){let m=$('#updmsg');if(!m){m=document.createElement('div');m.id='updmsg';m.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:200;background:var(--toastBg);color:var(--toastTx);font:13px Cairo,sans-serif;padding:9px 15px;border-radius:11px;border:1px solid var(--toastBd);direction:rtl;max-width:90%;text-align:center';document.body.appendChild(m)}m.textContent=t;m.style.display=t?'block':'none';if(m._h)clearTimeout(m._h);if(t)m._h=setTimeout(function(){m.style.display='none'},4200)}
function updState(){try{const s=JSON.parse(localStorage.updAvail||'null');return (s&&s.code)?s:null}catch(e){return null}}
function setUpdState(j){try{if(j)localStorage.updAvail=JSON.stringify({code:+j.code,name:j.name||'',url:j.url||'',notes:j.notes||''});else localStorage.removeItem('updAvail')}catch(e){}try{paintUpdBar()}catch(e){}}
function paintUpdBar(){
 const el=$('#updbar');if(!el)return;
 const s=updState(),cur=curVer();
 if(!s||!s.code||+s.code<=cur.code){el.style.display='none';el.innerHTML='';return}
 el.style.display='block';
 el.innerHTML='<button id="updbarBtn" style="width:100%;text-align:center;border:0;border-radius:16px;padding:13px 14px;margin:0 0 14px;background:linear-gradient(135deg,var(--gold2),var(--gold));color:var(--onGold);font-family:Cairo,sans-serif;box-shadow:0 6px 22px rgba(212,175,55,.28);cursor:pointer">'
  +'<div style="font:bold 16px Cairo,sans-serif">⬆ تحديث جديد متاح · النسخة '+esc(s.name||'')+'</div>'
  +'<div style="font:12px Cairo,sans-serif;opacity:.8;margin-top:3px">اضغط هنا للتحديث دلوقتي</div></button>';
 $('#updbarBtn').onclick=()=>showUpdate(s,cur);
}
async function checkUpdate(manual){
 if(!IS_NATIVE){if(manual)updMsg('التحقق من التحديث متاح على التطبيق بس');return}
 if(manual)updMsg('بنتأكد من التحديث…');
 try{
  let r=null,lastErr=null;
  for(let i=0;i<2;i++){
   try{r=await fetch(UPDATE_URL+'?t='+Date.now(),{cache:'no-store'});if(r.ok)break;lastErr=new Error('HTTP '+r.status)}catch(e){lastErr=e}
   r=null;await new Promise(s=>setTimeout(s,900));
  }
  if(!r||!r.ok)throw lastErr||new Error('fetch failed');
  const j=await r.json();
  const cur=curVer();
  if(!j||!j.code)throw new Error('bad file');
  localStorage.updChk=String(Date.now());
  if(+j.code>cur.code){setUpdState(j);updMsg('');if(manual)showUpdate(j,cur)}
  else{setUpdState(null);updMsg(manual?'انت على أحدث نسخة ('+cur.name+') ✓':'')}
 }catch(e){log('update check '+e);if(manual)updMsg('مقدرناش نتأكد من التحديث دلوقتي. اتأكد من النت وجرب تاني.')}
}
function showUpdate(j,cur){
 let o=$('#updov');if(o)o.remove();
 o=document.createElement('div');o.id='updov';
 o.style.cssText='position:fixed;inset:0;z-index:150;background:var(--scrim3);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';
 o.innerHTML='<div style="width:100%;max-width:420px;background:linear-gradient(180deg,var(--updBg1),var(--updBg2));border:1px solid var(--updBd);border-radius:18px;padding:20px;color:var(--updTx);font-family:Cairo,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)">'
  +'<div style="font-size:19px;color:var(--gold2);margin-bottom:6px">تحديث جديد متاح</div>'
  +'<div style="font-size:13px;opacity:.8;margin-bottom:14px">النسخة '+esc(j.name||'')+' · انت عندك '+esc(cur.name||'')+'</div>'
  +(j.notes?'<div style="font-size:14px;line-height:1.9;margin-bottom:6px;white-space:pre-wrap">'+esc(j.notes)+'</div>':'')
  +'<div style="font-size:13px;opacity:.85;margin-bottom:16px">م/ هادي خليفه</div>'
  +'<button id="updgo" style="width:100%;padding:13px;border-radius:12px;border:0;background:linear-gradient(135deg,var(--gold2),var(--gold));color:var(--onGold);font:bold 15px Cairo,sans-serif;margin-bottom:8px">تحديث الآن</button>'
  +'<button id="updlater" style="width:100%;padding:11px;border-radius:12px;border:1px solid var(--updAltBd);background:none;color:var(--updAltTx);font:14px Cairo,sans-serif">لاحقًا</button>'
  +'<div id="updstatus" style="font-size:12px;margin-top:10px;line-height:1.8;min-height:18px"></div>'
  +'<div style="font-size:11px;opacity:.6;margin-top:6px;line-height:1.7">هيتحمّل الملف، وبعدين هيظهرلك مربع التثبيت من أندرويد وانت اللي تأكّد التثبيت.</div>'
  +'<button id="updlink" style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--updAltBd);background:none;color:var(--updAltTx);font:12.5px Cairo,sans-serif;margin-top:8px">لو مفيش حاجة حصلت، افتح رابط التحميل في المتصفح</button>'
  +'<button id="updhelp" style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--updAltBd);background:none;color:var(--updAltTx);font:12.5px Cairo,sans-serif;margin-top:8px">مش عارف تحدّث؟</button></div>';
 document.body.appendChild(o);
 const st=$('#updstatus');
 const say=(t,col)=>{if(st){st.textContent=t;st.style.color=col||''}};
 $('#updgo').onclick=()=>{const b=$('#updgo');b.textContent='بيتحمّل…';b.disabled=true;let r='';try{r=String(NB.update(j.url,j.sha256||''))}catch(e){r='error:'+e}
  if(r==='needpermission'){say('فعّل «تثبيت تطبيقات مجهولة» للتطبيق، وبعدين اضغط تحديث تاني','#f3dc8a');b.textContent='تحديث الآن';b.disabled=false;return}
  if(String(r).startsWith('error')){say('تعذر بدء التحميل: '+r,'#ff9a9a');b.textContent='تحديث الآن';b.disabled=false;return}
  say('التحميل شغال… الملف '+ar(Math.round((+j.size||39000000)/1000000))+' ميجا، سيب الشاشة دي مفتوحة لحد ما يظهر مربع التثبيت.','#f3dc8a');
  setTimeout(()=>{if(st&&st.textContent.indexOf('التحميل شغال')===0)say('لسه بيتحمّل… لو استنى كتير من غير ما يظهر حاجة، استخدم رابط المتصفح تحت.','#f3dc8a')},45000)};
 const lk=$('#updlink');if(lk)lk.onclick=()=>{try{NB.openUrl(j.url)}catch(e){log('upd link '+e)}};
 const hp=$('#updhelp');if(hp)hp.onclick=()=>{try{NB.openUrl('https://ahogroup253.github.io/dalil-salatak/install/')}catch(e){try{window.open('https://ahogroup253.github.io/dalil-salatak/install/','_blank')}catch(_){}}}
 $('#updlater').onclick=()=>o.remove();
}

/* ---------- tabs & start ---------- */
function goTabRaw(n){if(n!=='rare'&&typeof rareLeave==='function'){try{rareLeave()}catch(e){}}const nb=SUB[n]?'more':n;$$('nav button').forEach(x=>x.classList.toggle('on',x.dataset.tab===nb));$$('.tab').forEach(t=>t.classList.toggle('active',t.id==='tab-'+n));
 if(n==='hadith'&&!H.opened){H.opened=1;renderHadith()}if(n==='live')renderLive();if(n==='qibla')safe('qibla',renderQibla);if(n==='tasbih')safe('tasbih',renderTasbih);if(n==='cal')safe('cal',renderCal);if(n==='mtime')safe('mtime',renderMonthTimes);if(n==='lib')safe('lib',renderLibrary);if(n==='rare')safe('rare',renderRare);if(n==='about')safe('about',renderAbout);if(n==='img')safe('img',renderImgLib);if(n==='adv')safe('adv',renderAdvice);if(n==='names')safe('names',renderNames);if(n==='quran')bmBanner();
 if(pvIdx&&n!=='set'){try{NB&&NB.stopPreview()}catch(e){}pvIdx=0;safe('set',renderSet)}}
/* ---------- navigation stack: one in-memory stack, one history sentinel ---------- */
let ST=[{k:'tab',t:'prayer'}],sentinelUp=false,lastRootBack=0;
function goTab(n){
 ST=SUB[n]?[{k:'tab',t:'more'},{k:'sub',t:n}]:[{k:'tab',t:n}];
 renderTop();ensureSentinel();
}
function renderTop(){
 const st=ST[ST.length-1];
 try{const rd=$('#reader');if(rd)rd.classList.remove('open')}catch(e){}
 try{const bs=$('#bmscreen');if(bs&&!(st.k==='bms'))bs.classList.remove('open')}catch(e){}
 try{const sh2=$('#aysheet');if(sh2&&st.k!=='reader')sh2.classList.remove('open')}catch(e){}
 try{const khs=$('#khscreen');if(khs&&st.k!=='kh')khs.classList.remove('open')}catch(e){}
 try{const ds=$('#dlscreen');if(ds&&st.k!=='dl'){ds.classList.remove('open');DLOPEN=false}}catch(e){}
 if(st.k==='kh'){renderKhatma();return}
 if(st.k==='dl'){renderDownloads();return}
 if(st.k==='bms'){goTabRaw('quran');renderBms();return}
 if(st.k==='tab'||st.k==='sub'){
  lv='recs';
  if(st.t==='listen'){goTabRaw('listen');renderListen();return}
  goTabRaw(st.t);return
 }
 if(st.k==='mylist'){lv='mylist';goTabRaw('listen');renderListen();return}
 if(st.k==='grid'){cur.r=st.r;lv='grid';goTabRaw('listen');renderListen();return}
 if(st.k==='player'){cur.r=st.r;cur.s=st.s;lv='player';goTabRaw('listen');renderListen();return}
 if(st.k==='reader'){goTabRaw('quran');openReader(st.s,0,1);return}
}
function paintMini(){
 const el=$('#mini');if(!el)return;
 const has=!!audio.getAttribute('src');
 if(!has||lv==='player'){el.classList.add('hidden');return}
 el.classList.remove('hidden');
 const r=RECS[cur.r],q=QURAN[cur.s-1];
 const t=$('#mt'),rr=$('#mr'),pp=$('#mpp');
 if(t)t.textContent=q?q.name.replace('سُورَةُ ',''):'';
 if(rr)rr.textContent=r?(r.name+((audio.dataset&&audio.dataset.local==='1')?' · من الجهاز':'')):'';
 if(pp)pp.textContent=audio.paused?'▶':'⏸';
}
function openFullPlayer(){if(lv==='player')return;lv='player';ST.push({k:'player',r:cur.r,s:cur.s});ensureSentinel();renderTop()}
function wireMini(){
 const o=$('#mopen');if(o)o.onclick=()=>openFullPlayer();
 const pp=$('#mpp');if(pp)pp.onclick=e=>{e.stopPropagation();if(audio.paused){audio.play().catch(()=>{});pp.textContent='⏸'}else{audio.pause();pp.textContent='▶'}};
 const x=$('#mx');if(x)x.onclick=e=>{e.stopPropagation();stopAudio();try{paintMini()}catch(e2){}};
}
function ensureSentinel(){if(sentinelUp)return;try{history.pushState({v:'sentinel'},'');sentinelUp=true}catch(e){}}
function navBack(){
 try{if(window.__BACKHOOKS)for(let i=window.__BACKHOOKS.length-1;i>=0;i--){try{if(window.__BACKHOOKS[i]()){ensureSentinel();return true}}catch(e){}}}catch(e){}
 try{if(typeof MP!=='undefined'&&MP.open){mpClose();return true}}catch(e){}
 try{const sh=$('#aysheet');if(sh&&sh.classList.contains('open')){sh.classList.remove('open');return true}}catch(e){}
 try{const ac=$('#aycard');if(ac&&ac.classList.contains('open')){ac.remove();return true}}catch(e){}
 if(ST.length>1){ST.pop();renderTop();try{paintMini()}catch(e){};ensureSentinel();return true}
 if(ST.length===1&&ST[0].t!=='prayer'){ST=[{k:'tab',t:'prayer'}];renderTop();try{paintMini()}catch(e){};ensureSentinel();return true}
 const now=Date.now();
 if(now-lastRootBack<2000){try{if(window.DalilNative&&DalilNative.exitApp)DalilNative.exitApp()}catch(e){};return true}
 lastRootBack=now;try{updMsg('اضغط رجوع مرة تانية للخروج')}catch(e){}
 setTimeout(function(){if(Date.now()-lastRootBack>=2000)ensureSentinel()},2050);
 return true;
}
window.addEventListener('popstate',function(){sentinelUp=false;navBack()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{if(sleepUntilMs()&&sleepLeft()<=0)sleepFire()}catch(e){};try{adhanDuaCheck()}catch(e){log('adua '+e)}}});
window.addEventListener('focus',()=>{try{adhanDuaCheck()}catch(e){}});
window.__dalilBackRoot=function(){try{navBack();return 'handled'}catch(e){return 'none'}};
let __lastNativeTab=0;
window.__openTab=function(t){__lastNativeTab=Date.now();try{goTab(t);return 'ok'}catch(e){return 'none'}};
/* كل فتحة للتطبيق تبدأ من مواقيت الصلاة، إلا لو الفتحة جاية من إشعار أو ودجت بيحدد تاب معين */
function homeReset(){
 try{ST=[{k:'tab',t:'prayer'}]}catch(e){}
 try{lv='recs'}catch(e){}
 try{const rd=$('#reader');if(rd)rd.classList.remove('open')}catch(e){}
 try{const bs=$('#bmscreen');if(bs)bs.classList.remove('open')}catch(e){}
 try{const khs=$('#khscreen');if(khs)khs.classList.remove('open')}catch(e){}
 try{const ds=$('#dlscreen');if(ds){ds.classList.remove('open');DLOPEN=false}}catch(e){}
 try{const sh=$('#aysheet');if(sh)sh.classList.remove('open')}catch(e){}
 try{const ac=$('#aycard');if(ac)ac.classList.remove('open')}catch(e){}
 try{if(typeof MP!=='undefined'&&MP&&MP.open)mpClose()}catch(e){}
 try{renderTop()}catch(e){}
 try{paintMini()}catch(e){}
 try{ensureSentinel()}catch(e){}
}
try{history.replaceState({v:'base'},'');ensureSentinel()}catch(e){}
$$('nav button').forEach(b=>b.onclick=()=>goTab(b.dataset.tab));
function safe(name,fn){try{fn()}catch(e){log('render '+name+' failed: '+(e&&e.stack||e));const el=$('#tab-'+name);if(el)el.innerHTML='<div class="errbox"><b>حصل خطأ في عرض الشاشة دي</b><br><small dir="ltr">'+String(e&&e.message||e).replace(/</g,'&lt;')+'</small><br><button class="conf" onclick="location.reload()">إعادة المحاولة</button></div>'}}
function banner(m){let b=$('#errban');if(!b){b=document.createElement('div');b.id='errban';b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99;background:var(--banBg);color:var(--banTx);font:12px Cairo;padding:6px 10px;direction:ltr';document.body.appendChild(b)}b.textContent='Error: '+m}
window.addEventListener('error',e=>banner(e.message));window.addEventListener('unhandledrejection',e=>banner(String(e.reason)));
async function startApp(){
 $('#app').classList.remove('hidden');
 if(started){renderPrayer();try{if(Date.now()-__lastNativeTab>3000)homeReset()}catch(e){log('home '+e)}try{adhanDuaCheck()}catch(e){}return}started=true;
 try{if(!localStorage.tourDone)setTimeout(()=>{try{startTour()}catch(e){log('tour '+e)}},1600)}catch(e){log('tour '+e)}
 QURAN=window.QURAN_DATA;RECS=window.RECS_DATA;
 try{wireMini();paintMini()}catch(e){log('mini '+e)}
 if(!QURAN||!RECS)log('data missing: quran='+!!QURAN+' recs='+!!RECS);
 safe('prayer',renderPrayer);safe('azkar',renderAzkar);safe('quran',renderQuran);safe('listen',renderListen);safe('more',renderMore);loadOpts();safe('set',renderSet);safe('help',renderHelp);
 try{promoMaybeShow()}catch(e){log('promo '+e)}
 if(IS_NATIVE){try{await locate();safe('prayer',renderPrayer);scheduleAll()}catch(e){log('post-start '+e)}
  try{const last=+(localStorage.updChk||0);if(Date.now()-last>180000)setTimeout(()=>checkUpdate(false),1200)}catch(e){log('upd auto '+e)}
  try{setTimeout(()=>loadDlCount(),1200)}catch(e){log('dl start '+e)}}
}
document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState==='visible'&&IS_NATIVE&&Date.now()-(+localStorage.updChk||0)>180000)checkUpdate(false)}catch(e){}});
applyTheme();
gateCheck();
if(!IS_NATIVE&&location.search.includes('shot'))startApp();

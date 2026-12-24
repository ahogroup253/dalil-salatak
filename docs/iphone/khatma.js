/* ---------- khatma plan + daily wird ---------- */
const Q_TOT=6236;
let QC=null;
function qcum(){if(QC)return QC;const q=QURAN||window.QURAN_DATA||[];const c=[0];let t=0;for(let i=0;i<q.length;i++){t+=q[i].a.length;c.push(t)}QC=c;return c}
function qOff(s,a){const c=qcum();return (c[s-1]||0)+(a-1)}
function qPos(off){const c=qcum();off=Math.max(0,Math.min(Q_TOT-1,off));let s=1;for(let i=1;i<c.length;i++){if(off<c[i]){s=i;break}}return {s:s,a:off-(c[s-1]||0)+1}}
function ds(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function todayStr(){return ds(new Date())}
function khGet(){try{const k=JSON.parse(localStorage.khatma||'null');return (k&&k.days&&k.quota)?k:null}catch(e){return null}}
function khSet(k){try{localStorage.khatma=JSON.stringify(k)}catch(e){}}
function khClear(){try{localStorage.removeItem('khatma')}catch(e){}}
function khCreate(days,fromOff,time,on){
 days=Math.max(1,Math.min(3650,+days||30));fromOff=Math.max(0,Math.min(Q_TOT-1,+fromOff||0));
 const total=Q_TOT-fromOff;const quota=Math.max(1,Math.ceil(total/days));
 const k={start:todayStr(),days:days,fromOff:fromOff,cursor:fromOff,quota:quota,log:[],time:time||'21:00',on:on?1:0};
 khSet(k);return k;
}
function khToday(){
 const k=khGet();if(!k)return null;
 if(k.cursor>=Q_TOT)return {done:true,complete:true};
 const to=Math.min(Q_TOT,k.cursor+k.quota);
 return {done:false,fromOff:k.cursor,toOff:to,from:qPos(k.cursor),to:qPos(to-1),count:to-k.cursor,left:Q_TOT-to};
}
function khDoneToday(){const k=khGet();if(!k)return false;return k.log.some(x=>x.d===todayStr())}
function khMark(){
 const k=khGet();if(!k)return false;const t=khToday();if(!t||t.done)return false;
 const d=todayStr();
 k.log=k.log.filter(x=>x.d!==d);
 k.log.push({d:d,n:t.count});
 k.cursor=Math.min(Q_TOT,t.toOff);
 khSet(k);try{if(IS_NATIVE&&NB.setOpt)NB.setOpt('wirdday',ymdNum())}catch(e){}
 try{if(typeof scheduleAll==='function')scheduleAll()}catch(e){}
 return true;
}
function khUndo(){
 const k=khGet();if(!k)return false;const d=todayStr();
 const e=k.log.find(x=>x.d===d);if(!e)return false;
 k.log=k.log.filter(x=>x.d!==d);
 k.cursor=Math.max(k.fromOff,k.cursor-e.n);
 khSet(k);try{if(IS_NATIVE&&NB.setOpt)NB.setOpt('wirdday',0)}catch(e){}return true;
}
function khStats(){
 const k=khGet();if(!k)return null;
 const total=Math.max(1,Q_TOT-k.fromOff),read=Math.max(0,k.cursor-k.fromOff);
 const pct=Math.round(read/total*100);
 const daysDone=k.log.length;
 const elapsed=Math.floor((Date.parse(todayStr())-Date.parse(k.start))/86400000)+1;
 const behind=Math.max(0,elapsed-daysDone);
 const left=Math.max(0,Math.ceil((Q_TOT-k.cursor)/k.quota));
 const set={};k.log.forEach(x=>{set[x.d]=1});
 let streak=0;const d=new Date();
 if(!set[todayStr()])d.setDate(d.getDate()-1);
 for(let i=0;i<4000;i++){if(set[ds(d)]){streak++;d.setDate(d.getDate()-1)}else break}
 return {pct:pct,daysDone:daysDone,behind:behind,left:left,streak:streak,read:read,total:total,complete:k.cursor>=Q_TOT};
}
function khRange(t){return 'سورة '+snm(t.from.s)+' آية '+ar(t.from.a)+' ← سورة '+snm(t.to.s)+' آية '+ar(t.to.a)}

function khCardHtml(){
 const k=khGet();
 if(!k)return '<div class="khc" id="khcard"><div class="kht">خطة الختمة</div><div class="khs">اقرأ القرآن في ٣٠ أو ٦٠ يوم، والتطبيق يقسّم لك ورد كل يوم.</div><button class="khb" id="khopen">اعمل خطة</button></div>';
 const s=khStats(),t=khToday();
 if(s.complete)return '<div class="khc" id="khcard"><div class="kht">خطة الختمة</div><div class="khs">خلصت الختمة. تقدر تبدأ خطة جديدة.</div><div class="khbar"><i style="width:100%"></i></div><button class="khb" id="khopen">خطة جديدة</button></div>';
 const done=khDoneToday();
 return '<div class="khc" id="khcard"><div class="kht">ورد الختمة النهاردة'+(done?' ✓':'')+'</div>'+
  '<div class="khs">'+khRange(t)+'</div>'+
  '<div class="khbar"><i style="width:'+s.pct+'%"></i></div>'+
  '<div class="khrow"><span>'+ar(s.pct)+'٪ خلصت</span><span>فاضل '+ar(t.left)+' آية</span></div>'+
  (done?'<div class="khok">تم تسجيل ورد النهاردة</div>':'<button class="khb" id="khdone">خلصت ورد النهاردة</button>')+
  '</div>';
}
function khBindCard(){
 const o=$('#khopen');if(o)o.onclick=()=>openKhatma();
 const d=$('#khdone');if(d)d.onclick=()=>{if(khMark()){updMsg('تم تسجيل ورد النهاردة');renderPrayer()}};
}

/* ---------- khatma screen ---------- */
function openKhatma(){if(ST[ST.length-1]&&ST[ST.length-1].k==='kh')return;ST.push({k:'kh'});ensureSentinel();renderTop()}
let KH_TMP={days:30,from:'start',time:'21:00',on:1};
function khSetup(el,bm){
 el.innerHTML='<div class="bar"><button id="khback">رجوع ‹</button><button id="khmus">المصحف</button></div>'+
  '<div class="sname">خطة الختمة</div><div class="date" style="margin-bottom:12px">اقرأ القرآن كامل في المدة اللي تختارها</div>'+
  '<h3 class="sh">المدة</h3><div class="chips" id="khdays">'+[30,60,90].map(d=>'<button class="chip '+(KH_TMP.days===d?'on':'')+'" data-d="'+d+'">'+ar(d)+' يوم</button>').join('')+
  '<button class="chip '+([30,60,90].indexOf(KH_TMP.days)<0?'on':'')+'" data-d="0">مخصص</button></div>'+
  '<div class="manrow" id="khcust" style="display:'+([30,60,90].indexOf(KH_TMP.days)<0?'flex':'none')+'"><div class="mf"><span>عدد الأيام</span><input id="khdaysin" type="number" inputmode="numeric" min="1" max="3650" value="'+KH_TMP.days+'"></div></div>'+
  '<h3 class="sh">أبدأ منين؟</h3>'+
  '<button class="pickb khfr" id="khfromstart" style="width:100%;background:none">'+(KH_TMP.from==='start'?'✅ ':'')+'من أول المصحف (الفاتحة)</button>'+
  '<button class="pickb khfr" id="khfrombm" style="width:100%;background:none;margin-top:8px">'+(KH_TMP.from==='bm'?'✅ ':'')+(bm?'من آخر مكان: سورة '+snm(bm.s)+' آية '+ar(bm.a):'من آخر مكان (لسه مفيش علامة)')+'</button>'+
  '<h3 class="sh">تذكير يومي</h3>'+
  '<div class="manrow"><div class="mf"><span>الوقت</span><input id="khtime" type="time" value="'+KH_TMP.time+'"></div><button id="khontog" class="conf" style="flex:0 0 92px">'+(KH_TMP.on?'مفعل':'مقفول')+'</button></div>'+
  '<div class="tfs">التذكير بيستخدم نفس تنبيهات التطبيق، وبيظهر كل يوم في الوقت اللي تختاره.</div>'+
  '<div class="khprev" id="khprev"></div>'+
  '<button class="conf" id="khgo" style="width:100%;margin-top:10px">ابدأ الخطة</button>';
 requestAnimationFrame(()=>el.classList.add('open'));
 const prev=()=>{const from=(KH_TMP.from==='bm'&&bm)?qOff(bm.s,bm.a):0;const tot=Q_TOT-from;const q=Math.max(1,Math.ceil(tot/(KH_TMP.days||30)));
  const p=$('#khprev');if(p)p.innerHTML='كل يوم حوالي <b>'+ar(q)+'</b> آية · تخلص في '+ar(Math.ceil(tot/q))+' يوم'};
 $$('#khscreen #khdays .chip').forEach(b=>b.onclick=()=>{const d=+b.dataset.d;
  if(d){KH_TMP.days=d;const c=$('#khcust');if(c)c.style.display='none'}else{const c=$('#khcust');if(c)c.style.display='flex'}
  $$('#khscreen #khdays .chip').forEach(x=>x.classList.toggle('on',x===b));prev()});
 const di=$('#khdaysin');if(di)di.oninput=()=>{KH_TMP.days=Math.max(1,Math.min(3650,+di.value||30));prev()};
 $('#khfromstart').onclick=()=>{KH_TMP.from='start';renderKhatma()};
 $('#khfrombm').onclick=()=>{if(!bm){updMsg('افتح سورة واضغط على آية الأول');return}KH_TMP.from='bm';renderKhatma()};
 $('#khtime').onchange=e=>{KH_TMP.time=e.target.value||'21:00'};
 $('#khontog').onclick=()=>{KH_TMP.on=KH_TMP.on?0:1;$('#khontog').textContent=KH_TMP.on?'مفعل':'مقفول'};
 $('#khback').onclick=()=>{el.classList.remove('open');navBack()};
 $('#khmus').onclick=()=>{el.classList.remove('open');navBack()};
 $('#khgo').onclick=()=>{
  const from=(KH_TMP.from==='bm'&&bm)?qOff(bm.s,bm.a):0;
  const tm=$('#khtime')?($('#khtime').value||KH_TMP.time):KH_TMP.time;
  khCreate(KH_TMP.days,from,tm,KH_TMP.on);
  renderKhatma();try{renderPrayer()}catch(e){}try{scheduleAll()}catch(e){}
 };
 prev();
}
function renderKhatma(){
 let el=$('#khscreen');
 if(!el){el=document.createElement('div');el.id='khscreen';el.className='reader';document.body.appendChild(el)}
 const k=khGet();
 const bm=(function(){try{return JSON.parse(localStorage.bookmark||'null')}catch(e){return null}})();
 if(!k){khSetup(el,bm);return}
 const s=khStats(),t=khToday(),done=khDoneToday();
 el.innerHTML='<div class="bar"><button id="khback">رجوع ‹</button><button id="khmus">المصحف</button></div>'+
  '<div class="sname">خطة الختمة</div>'+
  '<div class="khcard2"><div class="khpct">'+ar(s.pct)+'٪</div><div class="khbar big"><i style="width:'+s.pct+'%"></i></div>'+
  '<div class="khrow"><span>خلصت '+ar(s.read)+' آية من '+ar(s.total)+'</span><span>'+ar(s.daysDone)+' يوم ورد</span></div></div>'+
  (s.complete?'<div class="khdonebox">خلصت الختمة. جزاك الله خير.<br>تقدر تبدأ خطة جديدة.</div>':
   '<h3 class="sh">ورد النهاردة</h3><div class="khwird">'+khRange(t)+'<div class="khwn">'+ar(t.count)+' آية · فاضل '+ar(t.left)+' آية للختمة</div></div>'+
   (done?'<button class="pickb" id="khundo" style="width:100%;background:none;margin-top:10px">إلغاء تسجيل ورد النهاردة</button>':'<button class="conf" id="khmark" style="width:100%;margin-top:10px">خلصت ورد النهاردة</button>'))+
  '<h3 class="sh">حالك</h3><div class="khstats"><div><b>'+ar(s.streak)+'</b><span>يوم ورا بعض</span></div><div><b>'+ar(s.behind)+'</b><span>يوم متأخر</span></div><div><b>'+ar(s.left)+'</b><span>يوم متوقع للختمة</span></div></div>'+
  '<div class="tfs">لو فوّت يوم مش بتخسر حاجة: وردك بيكمل من نفس المكان، والعداد بيوريك إنك متأخر بكام يوم عن الجدول.</div>'+
  '<h3 class="sh">تذكير يومي</h3>'+
  '<div class="manrow"><div class="mf"><span>الوقت</span><input id="khtime2" type="time" value="'+(k.time||'21:00')+'"></div><button id="khon2" class="conf" style="flex:0 0 92px">'+(k.on?'مفعل':'مقفول')+'</button></div>'+
  '<button class="pickb" id="khreset" style="width:100%;background:none;margin-top:14px">إعادة ضبط الخطة</button>';
 requestAnimationFrame(()=>el.classList.add('open'));
 $('#khback').onclick=()=>{el.classList.remove('open');navBack()};
 $('#khmus').onclick=()=>{el.classList.remove('open');navBack()};
 const mk=$('#khmark');if(mk)mk.onclick=()=>{khMark();renderKhatma();try{renderPrayer()}catch(e){}};
 const un=$('#khundo');if(un)un.onclick=()=>{khUndo();renderKhatma();try{renderPrayer()}catch(e){}};
 const t2=$('#khtime2');if(t2)t2.onchange=()=>{const kk=khGet();if(kk){kk.time=t2.value||'21:00';khSet(kk);try{scheduleAll()}catch(e){}updMsg('اتحفظ وقت التذكير')}};
 const o2=$('#khon2');if(o2)o2.onclick=()=>{const kk=khGet();if(kk){kk.on=kk.on?0:1;khSet(kk);o2.textContent=kk.on?'مفعل':'مقفول';try{scheduleAll()}catch(e){}}};
 let armed=false;
 $('#khreset').onclick=()=>{const b=$('#khreset');
  if(!armed){armed=true;b.textContent='متأكد؟ اضغط تاني وكل التقدم هيتصفّر';setTimeout(()=>{armed=false;const x=$('#khreset');if(x)x.textContent='إعادة ضبط الخطة'},5000);return}
  khClear();KH_TMP={days:30,from:'start',time:'21:00',on:1};renderKhatma();try{renderPrayer()}catch(e){}try{scheduleAll()}catch(e){}};
}

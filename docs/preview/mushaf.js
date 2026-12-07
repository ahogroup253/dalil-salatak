/* ---------- mushaf extras: bookmarks, search, tafsir, repeat ---------- */
const BMS='bmarks';
const TF={s:0,arr:null};
const AFOLD={
 'muhammad-minshawi/r2':'Minshawy_Mujawwad_192kbps',
 'muhammad-minshawi/r1':'Minshawy_Murattal_128kbps',
 'abdulbasit-abdulsamad/r3':'Abdul_Basit_Murattal_192kbps',
 'abdulbasit-abdulsamad/r1':'Abdul_Basit_Mujawwad_128kbps',
 'mahmoud-husary/r2':'Husary_Mujawwad_64kbps',
 'mahmoud-husary/r1':'Husary_128kbps',
 'muhammad-tablawi/r1':'Mohammad_al_Tablaway_128kbps',
 'muhammad-tablawi/r2':'Mohammad_al_Tablaway_128kbps',
 'mustafa-ismail/r1':'Mustafa_Ismail_48kbps',
 'mustafa-ismail/r2':'Mustafa_Ismail_48kbps',
 'muhammad-jibreel/r1':'Muhammad_Jibreel_128kbps',
 'ahmad-naina/r1':'Ahmed_Neana_128kbps',
 'yasser-salama/r1':'Yaser_Salamah_128kbps',
 'saad-ghamdi/r1':'Ghamadi_40kbps',
 'yasser-dosari/r1':'Yasser_Ad-Dussary_128kbps',
 'muhammad-ayyub/r1':'Muhammad_Ayyoub_128kbps'
};
const AFALL='Minshawy_Murattal_128kbps';
function snm(n){try{const q=QURAN||window.QURAN_DATA;return q[n-1].name.replace('سُورَةُ ','')}catch(e){return 'سورة '+n}}
function esc2(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}

function bmAll(){try{const a=JSON.parse(localStorage[BMS]||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function bmSave(a){try{localStorage[BMS]=JSON.stringify(a)}catch(e){}}
function bmFind(s,a){return bmAll().find(x=>x.s===s&&x.a===a)||null}
function bmAdd(s,a,name){if(bmFind(s,a))return false;const all=bmAll();
 all.unshift({id:'b'+Date.now().toString(36)+Math.floor(Math.random()*900+100),s:s,a:a,name:(name||'').trim()||('سورة '+snm(s)+' · آية '+ar(a)),at:new Date().toISOString()});
 bmSave(all);return true}
function bmRemove(s,a){const all=bmAll();const i=all.findIndex(x=>x.s===s&&x.a===a);if(i<0)return false;all.splice(i,1);bmSave(all);return true}
function bmDel(id){bmSave(bmAll().filter(x=>x.id!==id))}
function bmDate(iso){try{return new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric'}).format(new Date(iso))}catch(e){return ''}}
function migrateBm(){try{if(bmAll().length)return;const o=JSON.parse(localStorage.bookmark||'null');if(o&&o.s&&o.a)bmSave([{id:'b0',s:o.s,a:o.a,name:'سورة '+snm(o.s)+' · آية '+ar(o.a),at:new Date().toISOString()}])}catch(e){}}
function paintBmCount(){const b=$('#bmopen');if(b)b.textContent='علاماتي'+(bmAll().length?' ('+ar(bmAll().length)+')':'')}

/* reader wiring: tap ayah = bookmark, tap ayah number = ayah sheet */
function wireBookmarks(n){
 const list=bmAll();
 $$('#reader .ay').forEach(sp=>{
  const i=+sp.dataset.i+1;
  sp.classList.toggle('bm',!!list.find(b=>b.s===n&&b.a===i));
  sp.onclick=e=>{if(e.target&&e.target.classList&&e.target.classList.contains('ayn'))return;
   localStorage.bookmark=JSON.stringify({s:n,a:i});
   if(bmFind(n,i)){bmRemove(n,i);sp.classList.remove('bm')}else{bmAdd(n,i);sp.classList.add('bm')}
   try{bmBanner();paintBmCount()}catch(err){}};
 });
 $$('#reader .ayn').forEach(b=>{b.onclick=e=>{e.stopPropagation();openAyahSheet(n,+b.dataset.i+1)}});
}
function markReader(n,i,on){if(!$('#reader'))return;const sp=$('#reader').querySelectorAll('.ay')[i-1];if(sp)sp.classList.toggle('bm',!!on)}

/* ayah sheet */
function openAyahSheet(n,i){
 let m=$('#aysheet');if(!m){m=document.createElement('div');m.id='aysheet';m.className='asheet';document.body.appendChild(m)}
 const s=QURAN[n-1],txt=s.a[i-1];
 m.innerHTML='<div class="asc"><div class="ashd"><b>سورة '+snm(n)+' · آية '+ar(i)+'</b><button id="asx" aria-label="إغلاق">✕</button></div>'+
  '<div class="astx">'+esc2(txt)+' <b class="ayn2">﴿'+ar(i)+'﴾</b></div>'+
  '<div class="asb"><button id="asbm" class="asbt">'+(bmFind(n,i)?'شيل العلامة':'علّم هنا')+'</button>'+
  '<button id="astf" class="asbt">التفسير</button><button id="asrp" class="asbt">تكرار</button>'+
  '<button id="assh" class="asbt gold">مشاركة كصورة</button></div>'+
  '<div id="asbody" class="asbody"></div></div>';
 m.classList.add('open');
 $('#asx').onclick=()=>m.classList.remove('open');
 $('#asbm').onclick=()=>{const b=$('#asbm');if(bmFind(n,i)){bmRemove(n,i);b.textContent='علّم هنا';markReader(n,i,false)}else{bmAdd(n,i);b.textContent='شيل العلامة';markReader(n,i,true)}try{bmBanner();paintBmCount()}catch(e){}};
 $('#astf').onclick=()=>showTafsir(n,i);
 $('#asrp').onclick=()=>showRepeat(n,i);
 $('#assh').onclick=()=>openAyahCard(n,i);
}
/* share an ayah as a picture */
function ayahCardURL(n,i){
 const s=QURAN[n-1],txt=String(s.a[i-1]||'');
 const W=1080,H=1350;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#122a55');g.addColorStop(.55,'#0a1730');g.addColorStop(1,'#060e1d');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 const rg=x.createRadialGradient(W/2,H*0.42,60,W/2,H*0.42,W*0.62);
 rg.addColorStop(0,'rgba(212,175,55,.16)');rg.addColorStop(1,'rgba(212,175,55,0)');
 x.fillStyle=rg;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(212,175,55,.60)';x.lineWidth=4;x.strokeRect(52,52,W-104,H-104);
 x.strokeStyle='rgba(212,175,55,.22)';x.lineWidth=2;x.strokeRect(74,74,W-148,H-148);
 x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
 const maxW=W-260,fs=46,lh=86;
 x.font='600 '+fs+'px Amiri, serif';
 const words=txt.split(/\s+/),lines=[];let line='';
 for(const w of words){const test=line?line+' '+w:w;if(x.measureText(test).width>maxW&&line){lines.push(line);line=w}else line=test}
 if(line)lines.push(line);
 const blockH=lines.length*lh,startY=(H-blockH)/2+fs*0.9;
 x.fillStyle='#ffffff';
 lines.forEach((ln,k)=>{x.fillText(ln,W/2,startY+k*lh)});
 const endY=startY+(lines.length-1)*lh;
 x.fillStyle='rgba(212,175,55,.85)';x.font='700 40px Amiri, serif';x.fillText('\uFD3F'+i+'\uFD3E',W/2,endY+lh*0.95);
 x.fillStyle='#f3dc8a';x.font='700 36px Cairo, sans-serif';
 x.fillText('سورة '+snm(n)+' · آية '+i,W/2,H-250);
 x.fillStyle='rgba(243,220,138,.72)';x.font='600 28px Cairo, sans-serif';
 x.fillText('تطبيق دليل صلاتك',W/2,H-160);
 return cv.toDataURL('image/png');
}
function openAyahCard(n,i){
 let o=$('#aycard');if(o)o.remove();
 const url=ayahCardURL(n,i);
 o=document.createElement('div');o.id='aycard';o.className='modal open';
 o.innerHTML='<div class="mc ayc"><div class="aych">مشاركة الآية كصورة</div>'+
  '<img id="aycimg" src="'+url+'" alt="آية">'+
  '<div class="aycb"><button class="conf" id="aycshare">مشاركة</button>'+
  '<a class="pickb" id="aycdl" download="ayah.png" href="'+url+'" style="display:block;margin-top:8px;text-align:center">حفظ في الجهاز</a>'+
  '<button class="pickb" id="aycx" style="width:100%;background:none;margin-top:8px">إغلاق</button></div></div>';
 document.body.appendChild(o);
 $('#aycx').onclick=()=>o.remove();
 $('#aycshare').onclick=async()=>{
  const btn=$('#aycshare');
  try{
   if(window.DalilNative&&DalilNative.shareImage){
    const r=String(DalilNative.shareImage(url));
    if(r.startsWith('error')){updMsg('تعذر فتح المشاركة: '+r);return}
    o.remove();return;
   }
   const blob=await (await fetch(url)).blob();
   const file=new File([blob],'ayah.png',{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'آية من القرآن'});o.remove();return}
   btn.textContent='نزّل الصورة من الزرار اللي تحت';
  }catch(e){updMsg('المشاركة اتلغت')}
 };
}
function closeSheet(){const m=$('#aysheet');if(m)m.classList.remove('open')}

/* tafsir */
async function tfLoad(n){
 if(TF.s===n&&TF.arr)return TF.arr;
 const r=await fetch('tafsir/muyassar/'+n+'.json');
 if(!r.ok)throw new Error('HTTP '+r.status);
 const d=await r.json();TF.arr=d;TF.s=n;return d;
}
async function showTafsir(n,i){
 const box=$('#asbody');if(!box)return;
 box.innerHTML='<div class="tfl">بيتحمّل التفسير…</div>';
 try{
  const arr=await tfLoad(n);const t=(arr[i-1]&&arr[i-1].text)||'';
  box.innerHTML='<div class="tfh">التفسير الميسر</div><div class="tfsrc">المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف</div><div class="tfsrc2" dir="ltr">qul.tarteel.ai · spa5k/tafsir_api (MIT)</div><div class="tft">'+esc2(t).replace(/\n/g,'<br>')+'</div>'+
   '<div class="tfs">النص كما هو من المصدر من غير تعديل مننا.</div>';
  box.scrollTop=0;
 }catch(e){box.innerHTML='<div class="tfl">مقدرناش نحمّل التفسير ('+esc2(e.message)+'). جرّب تاني.</div>'}
}

/* repeat for memorisation */
function recSlug(r){try{const m=/audio\/([^\/]+)\/([^\/]+)\//.exec(r.server||'');return m?(m[1]+'/'+m[2]):''}catch(e){return ''}}
function ayahFolder(ri){try{return AFOLD[recSlug(RECS[ri])]||''}catch(e){return ''}}
function rpUrl(s,a){const f=ayahFolder(cur.r)||AFALL;
 return 'https://everyayah.com/data/'+f+'/'+String(s).padStart(3,'0')+String(a).padStart(3,'0')+'.mp3'}
function showRepeat(n,i){
 const box=$('#asbody');if(!box)return;
 const cnt=(+localStorage.rpc||3),max=QURAN[n-1].a.length;
 const f=ayahFolder(cur.r);
 box.innerHTML='<div class="tfh">تكرار للتحفيظ</div>'+
  '<div class="rprow"><span class="rpl">عدد المرات</span><div class="chips rpc" id="rpc">'+[3,5,10,0].map(c=>'<button class="chip '+(cnt===c?'on':'')+'" data-c="'+c+'">'+(c?ar(c):'∞')+'</button>').join('')+'</div></div>'+
  '<div class="rprow"><span class="rpl">من آية</span><input id="rpf" class="rpin" type="number" inputmode="numeric" min="1" max="'+max+'" value="'+i+'">'+
  '<span class="rpl">لآية</span><input id="rpt" class="rpin" type="number" inputmode="numeric" min="1" max="'+max+'" value="'+i+'"></div>'+
  '<div class="tfs">'+(f?'تلاوة الآيات: '+esc2(RECS[cur.r].name):'القارئ الحالي مالوش تسجيل آية بآية، فهنكرر بصوت المنشاوي (مرتل)')+'</div>'+
  '<button class="conf" id="rpgo" style="width:100%;margin-top:8px">ابدأ التكرار</button>';
 $$('#asbody #rpc .chip').forEach(b=>b.onclick=()=>{localStorage.rpc=b.dataset.c;$$('#asbody #rpc .chip').forEach(x=>x.classList.toggle('on',x===b))});
 $('#rpgo').onclick=()=>{
  let a1=Math.max(1,Math.min(max,parseInt($('#rpf').value,10)||i));
  let a2=Math.max(1,Math.min(max,parseInt($('#rpt').value,10)||a1));
  if(a2<a1){const t=a1;a1=a2;a2=t}
  localStorage.rpto=String(a2);
  closeSheet();rpStart(n,a1,a2,cnt);
 };
}
const rpA=new Audio();
let RP={on:false,s:0,f:1,t:1,c:0,done:0,a:1};
function rpStart(s,f,t,c){
 try{audio.pause()}catch(e){}
 RP={on:true,s:s,f:f,t:t,c:c,done:0,a:f};
 rpPlay();paintRp();
}
function rpPlay(){try{rpA.src=rpUrl(RP.s,RP.a);rpA.load();rpA.play().catch(()=>{})}catch(e){}}
rpA.onended=()=>{
 if(!RP.on)return;
 if(RP.a<RP.t){RP.a++;rpPlay()}
 else{RP.done++;if(RP.c>0&&RP.done>=RP.c){rpStop();return}RP.a=RP.f;rpPlay()}
 paintRp();
};
rpA.onerror=()=>{if(!RP.on)return;updMsg('مقدرناش نحمّل تلاوة الآية. اتأكد من النت.');rpStop()};
function rpStop(){RP.on=false;try{rpA.pause();rpA.removeAttribute('src');rpA.load()}catch(e){}paintRp()}
function paintRp(){
 let b=$('#rpbar');
 if(!RP.on){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='rpbar';b.className='rpbar';document.body.appendChild(b)}
 const cyc=RP.c>0?(ar(Math.min(RP.done+1,RP.c))+' من '+ar(RP.c)):'∞';
 b.innerHTML='<span class="rpt2">تكرار '+snm(RP.s)+' · آية '+ar(RP.f)+(RP.t>RP.f?('–'+ar(RP.t)):'')+'</span><span class="rpn">'+cyc+'</span><button id="rpx" aria-label="إيقاف">✕</button>';
 $('#rpx').onclick=()=>rpStop();
}

/* search */
function normAr2(t){return String(t==null?'':t).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
let SIDX=null;
function buildIdx(){SIDX=[];for(let si=0;si<QURAN.length;si++){const a=QURAN[si].a;for(let ai=0;ai<a.length;ai++)SIDX.push([si+1,ai+1,normAr2(a[ai])])}}
const QS={q:'',res:[],open:false};
function qSearch(q){
 const nq=normAr2(q);if(nq.length<2)return [];
 if(!SIDX)buildIdx();
 const out=[];
 for(let k=0;k<SIDX.length;k++){if(SIDX[k][2].indexOf(nq)>=0){out.push(SIDX[k]);if(out.length>=300)break}}
 return out;
}
function hlWords(txt,ws){return esc2(txt).split(' ').map(w=>{const nw=normAr2(w);return ws.some(q=>q&&nw.indexOf(q)>=0)?'<mark>'+w+'</mark>':w}).join(' ')}
function paintSearch(){
 const box=$('#qsres');if(!box)return;
 if(!QS.open){box.innerHTML='';return}
 const ws=normAr2(QS.q).split(' ');
 box.innerHTML='<div class="qshead">'+ar(QS.res.length)+(QS.res.length>=300?'+':'')+' نتيجة لـ «'+esc2(QS.q)+'»</div>'+
  QS.res.map((r,idx)=>'<button class="qsr" data-i="'+idx+'"><span class="qsn">'+ar(r[0])+' · '+esc2(snm(r[0]))+' · آية '+ar(r[1])+'</span><span class="qst">'+hlWords(QURAN[r[0]-1].a[r[1]-1],ws)+'</span></button>').join('')+
  (QS.res.length?'':'<div class="tfl">مفيش نتايج. جرّب كلمة تانية أو جزء منها.</div>');
 $$('#qsres .qsr').forEach(b=>b.onclick=()=>{const r=QS.res[+b.dataset.i];jumpToAyah(r[0],r[1])});
}
function doSearch(){
 const q=$('#qsi')?$('#qsi').value:'';
 QS.q=q;QS.res=qSearch(q);QS.open=!!normAr2(q);
 paintSearch();
}
function jumpToAyah(s,a){
 const rd=$('#reader');if(rd)rd.classList.remove('open');
 if(ST[ST.length-1]&&ST[ST.length-1].k==='bms'){ST[ST.length-1]={k:'reader',s:s}}else{ST.push({k:'reader',s:s})}
 ensureSentinel();renderTop();
 setTimeout(()=>{const el=$('#reader');if(!el)return;const t=el.querySelectorAll('.ay')[a-1];if(t){t.classList.add('hl');setTimeout(()=>t.classList.remove('hl'),2600)}},140);
}

/* bookmarks screen */
function openBms(){if(ST[ST.length-1]&&ST[ST.length-1].k==='bms')return;ST.push({k:'bms'});ensureSentinel();renderTop()}
function renderBms(){
 let el=$('#bmscreen');
 if(!el){el=document.createElement('div');el.id='bmscreen';el.className='reader';document.body.appendChild(el)}
 const list=bmAll();
 el.innerHTML='<div class="bar"><button id="bmc2">رجوع ‹</button><button id="bmq">المصحف</button></div>'+
  '<div class="sname">علاماتي</div><div class="date" style="margin-bottom:10px">'+(list.length?ar(list.length)+' علامة محفوظة':'')+'</div>'+
  (list.length?list.map(b=>'<div class="bmi"><button class="bmo" data-id="'+b.id+'"><b>'+esc2(b.name)+'</b><span>سورة '+snm(b.s)+' · آية '+ar(b.a)+' · '+bmDate(b.at)+'</span></button><button class="bmd" data-id="'+b.id+'" aria-label="حذف">✕</button></div>').join('')
   :'<div class="tfl">لسه مفيش علامات.<br>افتح أي سورة واضغط على الآية اللي عايز ترجع لها، وهتلاقيها هنا.</div>');
 requestAnimationFrame(()=>el.classList.add('open'));
 $('#bmc2').onclick=()=>{el.classList.remove('open');navBack()};
 $('#bmq').onclick=()=>{el.classList.remove('open');navBack()};
 $$('#bmscreen .bmo').forEach(b=>b.onclick=()=>{const x=bmAll().find(y=>y.id===b.dataset.id);if(x){el.classList.remove('open');jumpToAyah(x.s,x.a)}});
 $$('#bmscreen .bmd').forEach(b=>b.onclick=e=>{e.stopPropagation();bmDel(b.dataset.id);renderBms();try{paintBmCount()}catch(err){}});
}
migrateBm();

/* ---------- mushaf page mode: 604 Madani pages ---------- */
const MPL='mpage_last', MPB='mpage_bms';
const JUZ_WORDS='الأول,الثاني,الثالث,الرابع,الخامس,السادس,السابع,الثامن,التاسع,العاشر,الحادي عشر,الثاني عشر,الثالث عشر,الرابع عشر,الخامس عشر,السادس عشر,السابع عشر,الثامن عشر,التاسع عشر,العشرون,الحادي والعشرون,الثاني والعشرون,الثالث والعشرون,الرابع والعشرون,الخامس والعشرون,السادس والعشرون,السابع والعشرون,الثامن والعشرون,التاسع والعشرون,الثلاثون'.split(',');
function gi(s,a){let t=0;for(let i=0;i<s-1;i++)t+=QURAN_DATA[i].a.length;return t+a-1}
function mpPageVerses(p){const st=gi(PAGES[p-1][0],PAGES[p-1][1]),en=p<604?gi(PAGES[p][0],PAGES[p][1]):6236,o=[];for(let g=st;g<en;g++){let s=0,gg=g;while(gg>=QURAN_DATA[s].a.length){gg-=QURAN_DATA[s].a.length;s++}o.push([s+1,gg+1,QURAN_DATA[s].a[gg]])}return o}
function mpPageOf(s,a){const g=gi(s,a);let p=1;for(let i=1;i<604;i++)if(gi(PAGES[i][0],PAGES[i][1])<=g)p=i+1;return p}
function mpJuz(p){const g=gi(PAGES[p-1][0],PAGES[p-1][1]);let j=1;for(let i=1;i<30;i++)if(gi(JUZS[i][0],JUZS[i][1])<=g)j=i+1;return j}
let MP={p:1,open:false};
function mpBms(){try{return JSON.parse(localStorage.getItem(MPB)||'[]')}catch(e){return[]}}
function mpMark(){
 let el=$('#mpage');
 if(!el){el=document.createElement('div');el.id='mpage';el.className='mpage';
  el.innerHTML='<div class="mp-top"><span id="mpsura"></span><span id="mpjuz"></span><span id="mpno"></span></div>'+
   '<div class="mp-body" id="mpbody"><div class="mp-txt" id="mptxt"></div></div><div class="mp-pgno" id="mppgn"></div>'+
   '<div class="mp-foot"><button id="mp-close">إغلاق</button><button id="mp-bm">علامة</button><button id="mp-pg">صفحة</button><button id="mp-jz">الجزء</button><button id="mp-idx">الفهرس</button></div>'+
   '<div class="mp-sheet" id="mpsheet"></div>';
  document.body.appendChild(el);
  $('#mp-close').onclick=()=>mpClose();
  $('#mp-bm').onclick=()=>mpToggleBm();
  $('#mp-pg').onclick=()=>mpAskPage();
  $('#mp-jz').onclick=()=>mpSheetJuz();
  $('#mp-idx').onclick=()=>mpSheetSurahs();
  const b=$('#mpbody');let x0=0,y0=0;
  window.addEventListener('resize',function(){if(MP.open)mpFit()});
  b.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  b.addEventListener('touchend',e=>{const t=e.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;
   if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6){if(dx>0)mpGo(MP.p+1,'next');else mpGo(MP.p-1,'prev')}},{passive:true});
 }
 return el}
function pgCards(){
 let h='';const last=+localStorage.getItem(MPL)||1;
 for(let p=1;p<=604;p++){const v=mpPageVerses(p);let sx=v[0][0];
  for(let i=0;i<v.length;i++){if(v[i][1]===1){sx=v[i][0];break}}
  const ty=(window.SURA_TYPES&&SURA_TYPES[sx-1]==='د')?'مدنية':'مكية';
  const t=v[0][2].split(' ').slice(0,7).join(' ');
  h+='<button class="pgcard'+(p===last?' cur':'')+'" data-p="'+p+'"><span class="pn">'+ar(p)+'</span><span class="ps">'+QURAN_DATA[sx-1].name.replace('سُورَةُ ','')+'</span><span class="pt">'+t+'</span><span class="pv">'+ty+'</span></button>'}
 return h}
function mpFit(){
 const _b=$('#mpbody'),_t=$('#mptxt');if(!_b||!_t)return;
 if(_b.clientHeight<40)return;
 let _lo=10,_hi=48,_best=10;
 _t.style.fontSize=_hi+'px';
 if(_b.scrollHeight<=_b.clientHeight+1){_b.scrollTop=0;return}
 while(_hi-_lo>0.4){const _mid=(_lo+_hi)/2;_t.style.fontSize=_mid+'px';if(_b.scrollHeight<=_b.clientHeight+1){_best=_mid;_lo=_mid}else{_hi=_mid}}
 _t.style.fontSize=_best+'px';_b.scrollTop=0;
}
function mpGo(p,dir){
 if(!(p>=1))p=1;if(p>604)p=604;if(MP.range){if(p<MP.range[0])p=MP.range[0];if(p>MP.range[1])p=MP.range[1]}MP.p=p;
 mpMark();
 const v=mpPageVerses(p);let html='';
 v.forEach(([s,a,t])=>{
  if(a===1){html+='<div class="mp-sura">سُورَةُ '+QURAN_DATA[s-1].name.replace('سُورَةُ ','')+'</div>';
   if(s!==1&&s!==9){const _tk=t.split(' ');if(_tk.length>4&&_tk[0].replace(/[\u064B-\u0652\u0670]/g,'')==='بسم'){t=_tk.slice(4).join(' ');html+='<div class="mp-bsm">'+_tk.slice(0,4).join(' ')+'</div>'}}}
  html+='<span>'+t.replace(/\u0671\u0644\u0644[\u064B-\u0652]*\u0647/g,'<b class="mpal">$&</b>')+'<span class="mp-n">﴿'+ar(a)+'﴾</span></span> ';
 });
 $('#mptxt').innerHTML=html;
 const names=[];v.forEach(x=>{const n=QURAN_DATA[x[0]-1].name.replace('سُورَةُ ','');if(names.indexOf(n)<0)names.push(n)});
 $('#mpsura').textContent=names.join(' · ');
 $('#mpjuz').textContent='الجزء '+(JUZ_WORDS[mpJuz(p)-1]||ar(mpJuz(p)));
 $('#mpno').textContent='صفحة '+ar(p)+' / '+ar(604);
 $('#mppgn').textContent=ar(p);
 mpFit();
 try{if(document.fonts&&document.fonts.load)document.fonts.load('20px UthHafs').then(function(){mpFit()},function(){})}catch(e){}
 try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){mpFit()})}catch(e){}
 setTimeout(mpFit,60);setTimeout(mpFit,350);setTimeout(mpFit,1200);
 $('#mpbody').scrollTop=0;
 $('#mp-bm').classList.toggle('on',mpBms().indexOf(p)>=0);
 try{localStorage.setItem(MPL,p)}catch(e){}
 if(dir){const _tt=$('#mptxt');if(_tt){_tt.classList.remove('anim-next','anim-prev');void _tt.offsetWidth;_tt.classList.add(dir==='next'?'anim-next':'anim-prev')}}
}
function openSurahPages(n){const p1=mpPageOf(n,1),p2=mpPageOf(n,QURAN_DATA[n-1].a.length);MP.range=[p1,p2];openMushaf(p1,1)}
function openMushaf(p,keepRange){if(!keepRange)MP.range=null;MP.open=true;mpMark().classList.add('open');mpGo(p||+localStorage.getItem(MPL)||1)}
function mpClose(){const el=$('#mpage');if(el)el.classList.remove('open');MP.open=false;try{renderQuran()}catch(e){}}
function mpToggleBm(){const l=mpBms();const i=l.indexOf(MP.p);if(i<0)l.push(MP.p);else l.splice(i,1);try{localStorage.setItem(MPB,JSON.stringify(l))}catch(e){}mpGo(MP.p)}
function mpSheet(html){const s=$('#mpsheet');s.innerHTML=html;s.classList.add('open')}
function mpSheetClose(){const s=$('#mpsheet');if(s)s.classList.remove('open')}
function mpSheetSurahs(){
 const bm=mpBms();
 mpSheet('<div class="mp-sh-h">فهرس السور <button id="mpsx" style="float:left;background:none;border:1px solid var(--line);color:var(--gold2);border-radius:8px;padding:2px 8px;font:600 12px Cairo">إغلاق</button></div>'+(bm.length?'<div class="mp-chips">'+bm.map(p=>'<button data-p="'+p+'">صفحة '+ar(p)+'</button>').join('')+'</div>':'')+
  '<div class="mp-list">'+QURAN_DATA.map(s=>'<button data-s="'+s.n+'"><span>'+s.name.replace('سُورَةُ ','')+'</span><i>صفحة '+ar(mpPageOf(s.n,1))+'</i></button>').join('')+'</div>');
 $$('#mpsheet [data-s]').forEach(b=>b.onclick=()=>{const n=+b.dataset.s;mpSheetClose();openSurahPages(n)});
 $$('#mpsheet [data-p]').forEach(b=>b.onclick=()=>{mpSheetClose();mpGo(+b.dataset.p)});
 const sx=$('#mpsx');if(sx)sx.onclick=()=>mpSheetClose();
}
function mpSheetJuz(){
 mpSheet('<div class="mp-sh-h">الأجزاء الثلاثون <button id="mpsx" style="float:left;background:none;border:1px solid var(--line);color:var(--gold2);border-radius:8px;padding:2px 8px;font:600 12px Cairo">إغلاق</button></div><div class="mp-jgrid">'+JUZS.map((j,i)=>'<button data-j="'+(i+1)+'">'+ar(i+1)+'</button>').join('')+'</div>');
 $$('#mpsheet [data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;mpSheetClose();MP.range=null;mpGo(mpPageOf(JUZS[j-1][0],JUZS[j-1][1]))});
 const sx=$('#mpsx');if(sx)sx.onclick=()=>mpSheetClose();
}
function mpAskPage(){
 mpSheet('<div class="mp-sh-h">اذهب إلى صفحة</div><div class="mp-ask"><input id="mpin" type="number" min="1" max="604" placeholder="1 - 604"><button id="mpgo">اذهب</button></div>');
 $('#mpgo').onclick=()=>{const v=+$('#mpin').value;if(v>=1&&v<=604){mpSheetClose();MP.range=null;mpGo(v)}};
}

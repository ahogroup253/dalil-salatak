/* ---------- تسجيلات نادرة: بث من archive.org، مفيش ملفات جوه التطبيق ---------- */
const RARE={cur:-1,i:-1,open:-1,a:null,err:'',grp:'r',mediaOn:false,q:'',l:''};
function rareAud(){if(!RARE.a){const a=new Audio();a.preload='none';RARE.a=a;
 a.addEventListener('error',()=>{if(a.dataset.local==='1'){a.dataset.local='';try{dlDelete([rareKey(RARE.cur,RARE.i)])}catch(e){}const s0=RARE_DATA[RARE.cur];if(s0&&navigator.onLine!==false){a.src=rareUrl(s0,s0.tr[RARE.i]);a.load();const p=a.play();if(p&&p.catch)p.catch(()=>{});return}}RARE.err=navigator.onLine===false?'مفيش نت دلوقتي. التسجيلات النادرة بتشتغل بالنت بس.':'التسجيل ده مش بيشتغل دلوقتي. جرّب تاني أو اختار غيره.';rarePaint()});
 ['loadedmetadata','durationchange','playing','pause','timeupdate','ended','waiting','canplay'].forEach(ev=>a.addEventListener(ev,rarePaint));
 a.addEventListener('playing',()=>rareMediaPush(false));
 a.addEventListener('pause',()=>rareMediaPush(false));
 a.addEventListener('ended',()=>{if(RARE.i+1>=(RARE_DATA[RARE.cur]||{tr:[]}).tr.length)rareStopAll()});
 a.addEventListener('playing',()=>{RARE.err=''});
 a.addEventListener('ended',()=>{if(typeof plNext==='function'&&plNext())return;const s=RARE_DATA[RARE.cur];if(s&&RARE.i+1<s.tr.length)rarePlay(RARE.cur,RARE.i+1)});
 a.addEventListener('timeupdate',()=>{try{if(!a.paused&&RARE.cur>=0&&RARE.i>=0)mySavePos({t:'x',i:RARE.cur,j:RARE.i},a.currentTime)}catch(e){}});
}return RARE.a}
function rareUrl(s,t){return 'https://archive.org/download/'+s.item+'/'+encodeURIComponent(t.f)}
function rareKey(si,i){return 'rare_'+RARE_DATA[si].id+'_'+i}
function rareNat(){try{return !!(IS_NATIVE&&NB&&NB.dlStart)}catch(e){return false}}
function rareHas(si,i){try{return rareNat()&&!!dlIdx()[rareKey(si,i)]}catch(e){return false}}
function rareLocal(si,i){try{const e=dlIdx()[rareKey(si,i)];return e&&e.path?location.origin+'/_capacitor_file_'+e.path:''}catch(e){return ''}}
function rareJob(si,i){try{return DLJOBS[rareKey(si,i)]||null}catch(e){return null}}
function rareMin(m){return ar(Math.max(1,Math.round(m)))+' د'}
function rareDl(list){
 if(!rareNat()){try{updMsg('التنزيل متاح على التطبيق بس')}catch(e){}return}
 const items=list.filter(x=>!rareHas(x[0],x[1])).map(x=>{const s=RARE_DATA[x[0]],t=s.tr[x[1]];return {k:rareKey(x[0],x[1]),u:rareUrl(s,t),n:t.t}});
 if(!items.length)return;
 const m=dlStartItems(items);if(m){try{updMsg(m)}catch(e){}RARE.err=m;rarePaint();return}
 dlPollStart();rareWatch();
}
let RARET=null;
function rareWatch(){if(RARET)return;RARET=setInterval(()=>{try{dlRefresh()}catch(e){}
 try{const a=JSON.parse(NB.dlStatus()||'[]');DLJOBS={};(a||[]).forEach(j=>{DLJOBS[j.k]=j})}catch(e){}
 rareMarks();if(!dlBusy()){clearInterval(RARET);RARET=null;rareMarks()}},900)}
function rareMarks(){
 $$('#tab-rare .rdl').forEach(b=>{const si=+b.dataset.s,i=+b.dataset.i,j=rareJob(si,i);
  if(rareHas(si,i)){b.textContent='✓';b.dataset.st='done';b.title='محمّل. اضغط تمسحه'}
  else if(j&&(j.state==='downloading'||j.state==='queued')){b.textContent=j.total>0?ar(Math.min(99,Math.round(j.got/j.total*100)))+'٪':'…';b.dataset.st='busy'}
  else if(j&&j.state==='error'){b.textContent='!';b.dataset.st='err'}
  else{b.textContent='⬇';b.dataset.st=''}});
}
function rareMediaInfo(){const s=RARE_DATA[RARE.cur],t=s&&s.tr[RARE.i];
 return JSON.stringify({title:t?t.t:'',artist:(s?s.n:'')+(t&&t.k?' · '+t.k:''),art:'',playing:!!(RARE.a&&!RARE.a.paused),sub:(typeof mediaSub==='function'?mediaSub():'')})}
function rareMediaPush(start){try{if(!IS_NATIVE||!NB)return;
 if(start){if(NB.mediaStart){NB.mediaStart(rareMediaInfo());RARE.mediaOn=true}}
 else if(RARE.mediaOn&&NB.mediaUpdate){NB.mediaUpdate(rareMediaInfo())}}catch(e){}}
function rareStopAll(){try{const a=RARE.a;if(a){a.pause();a.removeAttribute('src');a.load()}}catch(e){}
 try{if(IS_NATIVE&&NB&&NB.mediaStop)NB.mediaStop()}catch(e){}
 RARE.mediaOn=false;RARE.cur=-1;RARE.i=-1;RARE.err=''}
function rareSkip(d){const s=RARE_DATA[RARE.cur];if(!s)return;const i=RARE.i+d;if(i<0||i>=s.tr.length)return;rarePlay(RARE.cur,i)}
function rarePlay(si,i){
 const s=RARE_DATA[si],t=s&&s.tr[i];if(!t)return;
 try{if(typeof audio!=='undefined'&&audio&&!audio.paused)audio.pause()}catch(e){}
 try{if(typeof LIVE!=='undefined'&&LIVE.a&&!LIVE.a.paused){LIVE.a.pause();LIVE.on=false}}catch(e){}
 const a=rareAud();const same=(RARE.cur===si);RARE.cur=si;RARE.i=i;RARE.open=si;RARE.err='';
 if(navigator.onLine===false&&!rareHas(si,i)){a.pause();RARE.err='مفيش نت دلوقتي. التسجيلات النادرة بتشتغل بالنت بس.';rarePaint();return}
 const lo=rareHas(si,i)?rareLocal(si,i):'';a.dataset.local=lo?'1':'';a.src=lo||rareUrl(s,t);a.load();const p=a.play();if(p&&p.catch)p.catch(()=>{});rareMediaPush(true);
 try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.t,artist:s.n+(t.k?' · '+t.k:''),album:'تسجيلات نادرة · دليل صلاتك'})}catch(e){}
 if(!same||!$('#rareplayer')){renderRare();return}
 rarePaint();
}
function rareFmt(x){x=Math.max(0,Math.floor(x||0));return ar(Math.floor(x/60))+':'+(x%60<10?'٠':'')+ar(x%60)}
function rareSleepPaint(){const b=$('#rslp');if(!b)return;const on=(typeof sleepUntilMs==='function')&&sleepUntilMs();b.dataset.on=on?'1':'0';b.textContent=on?'مؤقت الإيقاف · '+sleepTxt():'مؤقت الإيقاف'}
function rarePaint(){
 rareSleepPaint();
 const box=$('#rareplayer');if(!box)return;
 const s=RARE_DATA[RARE.cur],t=s&&s.tr[RARE.i],a=RARE.a;
 if(!t){box.classList.add('hidden');return}
 box.classList.remove('hidden');
 const playing=a&&!a.paused&&!a.ended,dur=a&&isFinite(a.duration)?a.duration:0;
 $('#rptitle').textContent=t.t;$('#rpsub').textContent=s.n+(t.k?' · '+t.k:'');
 $('#rppp').textContent=playing?'❚❚':'▶';
 const sk=$('#rpsk');if(sk&&!sk._drag){sk.disabled=!dur;sk.value=dur?Math.min(1000,a.currentTime/dur*1000):0}
 $('#rptime').textContent=dur?rareFmt(a.currentTime)+' / '+rareFmt(dur):'';
 const st=$('#rpst');
 if(RARE.err){st.textContent=RARE.err;st.classList.add('bad')}
 else{st.classList.remove('bad');st.textContent=((!dur&&a&&!a.paused)||(a&&a.readyState<3&&playing))?'بيتحمّل…':''}
 $$('#tab-rare .rtr').forEach(b=>b.classList.toggle('on',+b.dataset.s===RARE.cur&&+b.dataset.i===RARE.i));
}
function rareAv(s,cls){const ini=s.n.replace('الشيخ ','');return '<div class="'+cls+(s.p?' has':'')+'">'+(s.p?'<img src="'+(s.p.indexOf('/')>0?s.p:'img/rare/'+s.p+'.jpg')+'" alt="" loading="lazy">':ini[0])+'</div>'}
function rarePlayerHTML(){
 return '<div id="rareplayer" class="rareplayer hidden"><div class="rpt"><b id="rptitle"></b><small id="rpsub"></small></div>'+
 '<input id="rpsk" type="range" min="0" max="1000" value="0" disabled><div class="rprow"><span id="rptime"></span><button id="rppp" aria-label="تشغيل">▶</button></div>'+
 '<button class="plslp" id="rslp">مؤقت الإيقاف</button><div id="rpst" class="rpst"></div></div>';
}
const RARE_LETTERS=['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
function rareLetterOf(n){const c=(n||'').replace('الشيخ ','').trim().charAt(0);return c.replace(/[أإآٱ]/,'ا')}
function rareMatch(s){
 const q=(RARE.q||'').trim(),L=RARE.l||'';
 const nm=(s.n||'').replace('الشيخ ','');
 if(L&&rareLetterOf(s.n)!==L)return false;
 if(q&&nm.indexOf(q)<0&&(s.n||'').indexOf(q)<0)return false;
 return true;
}
function rareFilter(){
 let shown=0;
 $$('#tab-rare .rcard').forEach(b=>{const ok=rareMatch(RARE_DATA[+b.dataset.i]);b.style.display=ok?'':'none';if(ok)shown++});
 const em=$('#rnone');if(em)em.style.display=shown?'none':'block';
 $$('#tab-rare .rletter').forEach(b=>b.classList.toggle('on',(b.dataset.l||'')===(RARE.l||'')));
}
function rareGrid(){
 const el=$('#tab-rare');if(!el)return;
 const items=RARE_DATA.map((s,i)=>[s,i]);
 el.innerHTML=backBtn('تسجيلات الشيوخ')+
 (RARE.cur>=0?rarePlayerHTML():'')+
 '<div class="qsbox"><input id="rq" type="text" inputmode="search" autocomplete="off" placeholder="ابحث باسم الشيخ" value="'+(RARE.q||'').replace(/"/g,'&quot;')+'"></div>'+
 '<div class="rletters">'+[''].concat(RARE_LETTERS).map(l=>'<button class="chip rletter" data-l="'+l+'">'+(l||'الكل')+'</button>').join('')+'</div>'+
 '<div class="rgrid">'+items.map(([s,i])=>'<button class="rcard" data-i="'+i+'">'+rareAv(s,'rcav')+'<div class="nm">'+s.n.replace('الشيخ ','')+'</div><div class="ty">'+ar(s.tr.length)+' تلاوة</div></button>').join('')+'</div>'+
 '<div class="loc" id="rnone" style="display:none">مفيش شيخ بالاسم ده.</div>'+
 '<div class="loc" style="line-height:1.9;margin-top:14px">التسجيلات من أرشيف الإنترنت (archive.org).</div>';
 wireBack('tab-rare');
 $$('#tab-rare .rcard').forEach(b=>b.onclick=()=>{RARE.open=+b.dataset.i;renderRare();el.scrollTop=0});
 const qi=$('#rq');
 if(qi){qi.oninput=()=>{RARE.q=qi.value;rareFilter()};qi.onkeydown=e=>{if(e.key==='Enter')qi.blur()}}
 $$('#tab-rare .rletter').forEach(b=>b.onclick=()=>{RARE.l=b.dataset.l||'';rareFilter()});
 rareFilter();
 if(RARE.cur>=0){rareWirePlayer();rarePaint()}
}
function rareList(){
 const el=$('#tab-rare');if(!el)return;
 const si=RARE.open,s=RARE_DATA[si];
 el.innerHTML='<button class="back" id="rback">‹ الشيوخ</button>'+
 '<div class="rhead">'+rareAv(s,'rhav')+'<div><b>'+s.n+'</b><small>'+s.b+'</small></div></div>'+
 rarePlayerHTML()+
 '<div class="rlist">'+s.tr.map((t,i)=>{const inmy=(typeof myHas==='function')&&myHas({t:'x',i:si,j:i});return '<div class="rrow"><button class="rtr" data-s="'+si+'" data-i="'+i+'"><span class="rn">'+ar(i+1)+'</span><span class="rt"><b>'+t.t+'</b>'+(t.k?'<small>'+t.k+'</small>':'')+'</span><span class="rm">'+rareMin(t.m)+'</span></button><button class="rmy'+(inmy?' on':'')+'" data-s="'+si+'" data-i="'+i+'" aria-label="ضيف لقائمتي">'+(inmy?'✓':'+')+'</button>'+(rareNat()?'<button class="rdl" data-s="'+si+'" data-i="'+i+'" aria-label="تنزيل"></button>':'')+'</div>'}).join('')+'</div>'+
 '<div class="loc" style="line-height:1.9;margin-top:14px">التسجيلات من أرشيف الإنترنت (archive.org). صور الشيوخ من ويكيميديا كومنز (ملكية عامة)، ما عدا الشعشاعي برخصة CC BY-SA 4.0.</div>';
 $('#rback').onclick=()=>{RARE.open=-1;renderRare();el.scrollTop=0};
 $$('#tab-rare .rtr').forEach(b=>b.onclick=()=>rarePlay(+b.dataset.s,+b.dataset.i));
 try{dlRefresh()}catch(e){}
 $$('#tab-rare .rmy').forEach(b=>b.onclick=e=>{e.stopPropagation();const si2=+b.dataset.s,i2=+b.dataset.i;const added=myToggle({t:'x',i:si2,j:i2});b.textContent=added?'✓':'+';b.classList.toggle('on',added);try{updMsg(added?'ضفتها لقائمتي':'شلتها من قائمتي')}catch(e2){}});
 $$('#tab-rare .rdl').forEach(b=>b.onclick=()=>{const a=+b.dataset.s,i=+b.dataset.i;if(rareHas(a,i)){try{dlDelete([rareKey(a,i)])}catch(e){}rareMarks()}else if(b.dataset.st!=='busy'){rareDl([[a,i]]);rareMarks()}});
 rareWirePlayer();rareMarks();rarePaint();try{if(dlBusy())rareWatch()}catch(e){}
}
function rareWirePlayer(){
 const pp=$('#rppp');if(pp)pp.onclick=()=>{const a=rareAud();if(!a.src)return;if(a.paused){RARE.err='';const p=a.play();if(p&&p.catch)p.catch(()=>{})}else a.pause()};
 const sk=$('#rpsk');
 if(sk){sk.oninput=()=>{sk._drag=1};sk.onchange=()=>{const a=RARE.a;if(a&&isFinite(a.duration))a.currentTime=a.duration*sk.value/1000;sk._drag=0}}
 const sl=$('#rslp');if(sl)sl.onclick=()=>sleepSheet();
 rarePaint();
}
function renderRare(){if(RARE.open<0)return rareGrid();return rareList()}
/* الرجوع جوّه القسم: صفحة الشيخ ← جريد الشيوخ ← المزيد */
function rareBack(){
 const el=$('#tab-rare');
 if(!el||!el.classList.contains('active'))return false;
 if(RARE.open>=0){
  if(RARE.cur>=0){
   rareStopAll();renderRare();el.scrollTop=0;return true
  }
  RARE.open=-1;renderRare();el.scrollTop=0;return true
 }
 return false;
}
function rareLeave(){RARE.open=-1}
try{window.__BACKHOOKS=window.__BACKHOOKS||[];window.__BACKHOOKS.push(rareBack)}catch(e){}

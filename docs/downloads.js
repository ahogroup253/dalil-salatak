/* ---------- offline downloads ---------- */
const DLS={};          // url -> bytes (native HEAD cache)
let DLIX=null,DLT=0;   // [{k,size,path}] files that exist now
let DLJOBS={};         // key -> job from native status
let DLTIMER=null;
const dlWifiOn=()=>localStorage.dlwifi!=='0';
function dlSetWifi(v){localStorage.dlwifi=v?'1':'0'}
function dlSlug(ri){try{const m=/audio\/([^\/]+)\/([^\/]+)\//.exec(RECS[ri].server||'');return m?(m[1]+'_'+m[2]):('r'+ri)}catch(e){return 'r'+ri}}
function dlKey(ri,n){return dlSlug(ri)+'_'+n}
function dlUrl(ri,n){try{return RECS[ri].server+String(n).padStart(3,'0')+'.mp3'}catch(e){return ''}}
function fmtSize(b){if(!b||b<0)return '—';if(b>=1073741824)return ar((b/1073741824).toFixed(1))+' جيجا';if(b>=1048576)return ar(Math.round(b/1048576))+' ميجا';return ar(Math.round(b/1024))+' كيلو'}
function dlRefresh(){
 try{const a=JSON.parse(NB.dlList()||'[]');DLIX={};(a||[]).forEach(x=>{DLIX[x.k]={size:x.size,path:x.path}})}catch(e){DLIX={}}
 DLT=Date.now();
 return DLIX;
}
function dlIdx(){if(!DLIX||Date.now()-DLT>2000)dlRefresh();return DLIX}
function dlHas(ri,n){return !!dlIdx()[dlKey(ri,n)]}
function dlTotalSize(){let t=0;const x=dlIdx();for(const k in x)t+=x[k].size||0;return t}
function dlCount(){return Object.keys(dlIdx()).length}
function dlLocalUrl(ri,n){
 try{
  const k=dlKey(ri,n),e=dlIdx()[k];
  if(!e||!e.path)return '';
  return location.origin+'/_capacitor_file_'+e.path;
 }catch(e){return ''}
}
function dlSizeOf(ri,n){const u=dlUrl(ri,n);return DLS[u]||0}
function dlAskSizes(ri){
 try{
  const urls=RECS[ri].surahs.map(n=>dlUrl(ri,n));
  const r=JSON.parse(NB.dlSizes(JSON.stringify(urls))||'{}');
  let n=0;for(const u in r){DLS[u]=+r[u]||0;n++}
  return n;
 }catch(e){return 0}
}
function dlStartItems(items){
 try{const r=String(NB.dlStart(JSON.stringify(items),dlWifiOn()?'1':'0'));
  if(r==='error:mobile')return 'التنزيل على الواي فاي بس. وصّل الواي فاي أو اسمح بالداتا.';
  if(r==='error:net')return 'مفيش نت دلوقتي.';
  if(r!=='ok')return 'تعذر بدء التنزيل.';
  return '';
 }catch(e){return 'خطأ: '+e}
}
function dlStartSurahs(ri,list){
 const items=list.filter(n=>!dlHas(ri,n)).map(n=>({k:dlKey(ri,n),u:dlUrl(ri,n),n:snm(n)}));
 if(!items.length)return '';
 return dlStartItems(items);
}
function dlDelete(keys){
 try{NB.dlDelete(JSON.stringify(keys))}catch(e){}
 keys.forEach(k=>{try{NB.dlClearFinished()}catch(e){}});
 DLJOBS={};dlRefresh();
}
function dlDeleteSurah(ri,n){dlDelete([dlKey(ri,n)])}
function dlDeleteReciter(ri){const keys=Object.keys(dlIdx()).filter(k=>k.indexOf(dlSlug(ri)+'_')===0);if(keys.length)dlDelete(keys)}
function dlDeleteEverything(){try{NB.dlDeleteAll()}catch(e){}DLJOBS={};dlRefresh()}

/* ---------- polling ---------- */
let DLOPEN=false;
function dlPollStart(){
 if(DLTIMER)return;
 const step=()=>{
  let busy=false;
  try{
   const a=JSON.parse(NB.dlStatus()||'[]');
   DLJOBS={};(a||[]).forEach(j=>{DLJOBS[j.k]=j});
   busy=Object.keys(DLJOBS).some(k=>{const st=DLJOBS[k].state;return st==='downloading'||st==='queued'});
  }catch(e){}
  if(!busy){
   clearInterval(DLTIMER);DLTIMER=null;dlRefresh();
   if(DLOPEN){try{renderDownloads()}catch(e){}}
   try{renderListen()}catch(e){}
   try{if(lv==='player')renderPlayerView()}catch(e){}
   return;
  }
  if(DLOPEN){try{renderDownloads()}catch(e){}}
 };
 DLTIMER=setInterval(step,800);
}
function dlBusy(){return Object.keys(DLJOBS).some(k=>{const st=DLJOBS[k].state;return st==='downloading'||st==='queued'})}

/* ---------- screen ---------- */
function openDownloads(){if(ST[ST.length-1]&&ST[ST.length-1].k==='dl'){DLOPEN=true;renderDownloads();return}DLOPEN=true;ST.push({k:'dl'});ensureSentinel();renderTop()}
function renderDownloads(){
 let el=$('#dlscreen');
 if(!el){el=document.createElement('div');el.id='dlscreen';el.className='reader';document.body.appendChild(el)}
 dlRefresh();
 const ri=cur.r,r=RECS[ri];
 const free=(function(){try{return +NB.dlFree()}catch(e){return -1}})();
 const asked=dlAskSizes(ri);
 const mine=r.surahs.filter(n=>dlHas(ri,n));
 const mineSize=mine.reduce((t,n)=>t+(dlIdx()[dlKey(ri,n)].size||0),0);
 const totalKnown=r.surahs.every(n=>dlSizeOf(ri,n)>0);
 const allSize=r.surahs.reduce((t,n)=>t+dlSizeOf(ri,n),0);
 const rows=r.surahs.map(n=>{
  const k=dlKey(ri,n),j=DLJOBS[k],has=dlHas(ri,n),sz=dlSizeOf(ri,n);
  let st='',cls='';
  if(j&&j.state==='downloading'){const p=j.total>0?Math.min(100,Math.round(j.got/j.total*100)):0;st=ar(p)+'٪';cls='dlrunning'}
  else if(j&&j.state==='queued'){st='في الطابور';cls='dlrunning'}
  else if(j&&j.state==='error'){st=j.err==='space'?'مساحة':j.err==='cut'?'انقطع':'فشل';cls='dlerr'}
  else if(has){st='✓';cls='dlok'}
  else st=sz>0?fmtSize(sz):'—';
  return '<button class="dlr '+cls+'" data-n="'+n+'"><span class="dln">'+snm(n)+'</span><span class="dls">'+st+'</span></button>';
 }).join('');
 el.innerHTML='<div class="bar"><button id="dlback">رجوع ‹</button><button id="dlmus">المصحف</button></div>'+
  '<div class="sname">تنزيل السور</div>'+
  '<div class="date" style="margin-bottom:10px">'+r.name+' · '+r.type+'</div>'+
  '<div class="dlsum"><div><b>'+ar(mine.length)+'</b><span>سورة محفوظة</span></div><div><b>'+(mineSize?fmtSize(mineSize):'٠')+'</b><span>حجمها</span></div><div><b>'+(free>0?fmtSize(free):'—')+'</b><span>مساحة فاضية</span></div></div>'+
  '<button class="pickb" id="dlwifi" style="width:100%;background:none;margin-top:10px">'+(dlWifiOn()?'✓ التنزيل على الواي فاي بس':'○ التنزيل على الواي فاي والداتا')+'</button>'+
  '<div class="manrow" style="margin-top:10px"><button class="conf" id="dlall" style="flex:1'+(totalKnown?'':';opacity:.6')+'"'+(totalKnown?'':' disabled')+'>'+(totalKnown?'تنزيل كل السور ('+fmtSize(allSize)+')':'بنحسب الحجم…')+'</button></div>'+
  (mine.length?'<button class="pickb" id="dlwipe" style="width:100%;background:none;margin-top:8px">مسح المحفوظ للقارئ ده ('+fmtSize(mineSize)+')</button>':'')+
  '<div class="tfs">الملفات بتتحفظ جوه مساحة التطبيق نفسه على الجهاز، ومش بتتشارك ولا بتتبعت لأي حد. حجم السورة في حدود ٥–١٥ ميجا، والقارئ الواحد كله حوالي ١–١.٥ جيجا. لو مسحت التطبيق الملفات بتتمسح معاه.</div>'+
  '<div class="dlgrid">'+rows+'</div>'+
  (dlCount()>mine.length?'<button class="pickb" id="dlallwipe" style="width:100%;background:none;margin-top:14px">مسح كل الملفات المحفوظة ('+ar(dlCount())+' سورة · '+fmtSize(dlTotalSize())+')</button>':'')+
  '<div class="tfs" style="margin-top:14px">التلاوات من mp3quran.net · بتتحفظ على جهازك للاستماع أوفلاين، من غير إعادة نشر.</div>';
 if(DLOPEN)requestAnimationFrame(()=>el.classList.add('open'));else el.classList.remove('open');
 $('#dlback').onclick=()=>{DLOPEN=false;el.classList.remove('open');navBack()};
 $('#dlmus').onclick=()=>{DLOPEN=false;el.classList.remove('open');navBack()};
 $('#dlwifi').onclick=()=>{dlSetWifi(!dlWifiOn());renderDownloads()};
 const all=$('#dlall');
 if(all)all.onclick=()=>{const m=dlStartSurahs(ri,r.surahs);if(m)updMsg(m);renderDownloads();dlPollStart()};
 const aw=$('#dlallwipe');
 if(aw)aw.onclick=()=>{if(aw.dataset.armed){dlDeleteEverything();renderDownloads();try{renderListen()}catch(e){}}else{aw.dataset.armed='1';aw.textContent='متأكد؟ اضغط تاني لمسح كل الملفات'}};
 const wp=$('#dlwipe');
 if(wp)wp.onclick=()=>{if(wp.dataset.armed){dlDeleteReciter(ri);renderDownloads();try{renderListen()}catch(e){}}else{wp.dataset.armed='1';wp.textContent='متأكد؟ اضغط تاني لمسح '+ar(mine.length)+' سورة'}};
 $$('#dlscreen .dlr').forEach(b=>b.onclick=()=>{
  const n=+b.dataset.n,k=dlKey(ri,n),j=DLJOBS[k];
  if(dlHas(ri,n)){dlDeleteSurah(ri,n);renderDownloads();try{renderListen()}catch(e){};return}
  if(j&&(j.state==='downloading'||j.state==='queued'))return;
  const m=dlStartSurahs(ri,[n]);if(m)updMsg(m);
  renderDownloads();dlPollStart();
 });
 if(dlBusy())dlPollStart();
 if(!totalKnown)setTimeout(()=>{try{if($('#dlscreen')&&$('#dlscreen').classList.contains('open'))renderDownloads()}catch(e){}},1400);
}

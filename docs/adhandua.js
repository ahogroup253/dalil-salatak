/* ---------- dua after the adhan ---------- */
function aduaOn(){return localStorage.adua!=='0'}
function aduaSet(v){localStorage.adua=v?'1':'0'}
function aduaData(){
 try{const L=(window.DUAS&&DUAS.daily)||[];for(const x of L){if(x&&x.t==='Prayer After the Adhan')return x}}catch(e){}
 return null;
}
function aduaKey(n){return 'aduad_'+n+'_'+new Date().toDateString()}
function aduaDismissed(n){try{return localStorage[aduaKey(n)]==='1'}catch(e){return false}}
function aduaDismiss(n){try{localStorage[aduaKey(n)]='1'}catch(e){}}
const ADUA_SRC={"Narrated by Abu Dawud (529), at-Tirmidhi (211), an-Nasa'i (2:26), Ibn Majah (722)":"رواه أبو داود (529)، والترمذي (211)، والنسائي (2:26)، وابن ماجه (722)"};
function aduaSrcText(s){try{return ADUA_SRC[s]||s}catch(e){return s}}
let aduaAudio=null;
function aduaStopAudio(){try{if(aduaAudio){aduaAudio.pause();aduaAudio=null}}catch(e){}}
function aduaHasFile(){try{return IS_NATIVE&&NB.duaInfo&&+NB.duaInfo()>0}catch(e){return false}}
function aduaPlay(){try{if(IS_NATIVE&&NB.duaPlay)NB.duaPlay()}catch(e){}}
function aduaClose(){
 const e=$('#adua');if(e)e.classList.remove('open');
 aduaStopAudio();
 try{if(window.__aduaN)aduaDismiss(window.__aduaN)}catch(e){}
 window.__aduaN='';
}
function showAdhanDua(name,prev){
 const d=aduaData();if(!d)return false;
 let el=$('#adua');
 if(!el){el=document.createElement('div');el.id='adua';el.className='aduasheet';document.body.appendChild(el)}
 window.__aduaN=prev?'':(name||'');
 el.innerHTML='<div class="adcard">'+
  '<div class="adt">دعاء بعد الأذان</div>'+
  '<div class="adp">أذان '+(name||'')+'</div>'+
  '<div class="adtx">'+esc2(d.a)+'</div>'+
  '<div class="adsrc">المصدر: '+esc2(aduaSrcText(d.s||''))+'</div>'+
  '<button class="adx" id="adx">إغلاق</button>'+
  (aduaHasFile()?'<div class="adh2">بيتقال بصوت الملف اللي اخترته من تليفونك</div>':'')+
  '<div class="adh">بيظهر بعد ما الأذان يخلص، مرة واحدة لكل صلاة. تقدر تقفله من الإعدادات.</div></div>';
 el.classList.add('open');
 $('#adx').onclick=aduaClose;
 aduaPlay();
 return true;
}
function adhanDuaCheck(){
 try{
  if(!aduaOn())return false;
  if(!IS_NATIVE||!NB.duaTake)return false;
  const raw=String(NB.duaTake()||'');if(!raw)return false;
  let o=null;try{o=JSON.parse(raw)}catch(e){return false}
  if(!o||!o.n)return false;
  if(o.at&&Date.now()-o.at>2*3600*1000)return false;
  if(aduaDismissed(o.n))return false;
  return showAdhanDua(o.n);
 }catch(e){log('adua '+e);return false}
}

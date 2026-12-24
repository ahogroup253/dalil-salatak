/* ---------- مكتبة الصور: النصوص كلها من داخل التطبيق (قرآن / أذكار / أدعية) ---------- */
/* ترتيب الآيات المختارة: [رقم السورة, رقم الآية] */
const IMG_AYAT=[[1,5],[2,152],[2,153],[2,186],[2,255],[2,286],[3,139],[3,159],[3,200],[6,162],[7,55],[7,205],[13,28],[14,7],[16,97],[17,80],[20,114],[25,74],[29,45],[29,69],[31,17],[33,41],[33,56],[35,29],[2,222],[40,60],[49,13],[55,13],[57,4],[62,9],[64,16],[65,3],[66,8],[67,2],[73,8],[87,14],[89,27],[93,5],[94,5],[94,6],[95,4],[68,4],[103,3],[107,4],[109,6],[112,2],[2,45],[33,70]];
const IMG_HOME=['a94-5','a112-2','a93-5','z0','a2-222'];
function imgAll(){
 if(window.IMG_CARDS)return window.IMG_CARDS;
 const out=[],Q=window.QURAN_DATA||[];
 const nmOf=n=>{try{return String(Q[n-1].name||'').replace('سُورَةُ ','').trim()}catch(e){return 'سورة '+n}};
 for(const p of IMG_AYAT){
  const n=p[0],i=p[1],s=Q[n-1];
  if(!s||!s.a||!s.a[i-1])continue;
  out.push({id:'a'+n+'-'+i,cat:'ayah',text:String(s.a[i-1]),src:'سورة '+nmOf(n)+' · آية '+i,label:nmOf(n)});
 }
 const AZ=(typeof AZKAR!=='undefined'&&AZKAR)?AZKAR:{};
 let zi=0;
 ['common','morning','evening'].forEach(k=>{
  (AZ[k]||[]).forEach(it=>{
   if(!it||!it.t)return;
   const t=String(it.t).trim();if(!t||t.length>420)return;
   out.push({id:'z'+(zi++),cat:'zikr',text:t,src:String(it.s||''),label:(k==='morning'?'أذكار الصباح':k==='evening'?'أذكار المساء':'ذكر')});
  });
 });
 const DU=(typeof DUAS!=='undefined'&&DUAS)?DUAS:{};
 const seen={};
 Object.keys(DU).forEach(k=>{
  (DU[k]||[]).forEach(it=>{
   if(!it||!it.a)return;
   const t=String(it.a).trim();if(!t||t.length>420||seen[t])return;seen[t]=1;
   out.push({id:'d'+(out.length),cat:'dua',text:t,src:String(it.s||''),label:'دعاء'});
  });
 });
 window.IMG_CARDS=out;return out;
}
function imgById(id){return imgAll().find(c=>c.id===id)||null}
function imgCat(cat){return imgAll().filter(c=>c.cat===cat)}
function imgRecent(){
 let r=[];try{r=JSON.parse(localStorage.imgrec||'[]')}catch(e){r=[]}
 const ids=r.concat(IMG_HOME),out=[];
 ids.forEach(id=>{if(out.length>=6||out.some(x=>x.id===id))return;const c=imgById(id);if(c)out.push(c)});
 return out;
}
function imgTouch(id){
 let r=[];try{r=JSON.parse(localStorage.imgrec||'[]')}catch(e){r=[]}
 r=[id].concat(r.filter(x=>x!==id)).slice(0,12);
 try{localStorage.imgrec=JSON.stringify(r)}catch(e){}
}

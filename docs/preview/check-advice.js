/* بوابة المصادر: بتفشّل البناء لو أي كارت ناقص مصدره أو النص مش موجود في الملف */
const fs=require('fs'),path=require('path');
const dir=__dirname;
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
const B=JSON.parse(fs.readFileSync(path.join(dir,'hadith/bukhari.json'),'utf8'));
const M=JSON.parse(fs.readFileSync(path.join(dir,'hadith/muslim.json'),'utf8'));
global.HADITH_BUKHARI=B;global.HADITH_MUSLIM=M;
const body=`
let bad=0,seen={};
for(const c of ADVICE){
  const errs=[];
  if(!c.id||seen[c.id])errs.push('id مكرر أو ناقص');
  seen[c.id]=1;
  if(!c.t)errs.push('مفيش عنوان');
  if(!c.idea||c.idea.length<15)errs.push('سطر «خطوة عملية» ناقص');
  if(c.k!=='q'&&c.k!=='h')errs.push('نوع مصدر غير معروف');
  if(c.k==='q'){
    const s=QURAN_DATA[c.r[0]-1];
    if(!s||!s.a||!s.a[c.r[1]-1])errs.push('الآية مش موجودة في ملف القرآن');
  }else{
    const d=c.r[0]==='bukhari'?HADITH_BUKHARI:(c.r[0]==='muslim'?HADITH_MUSLIM:null);
    if(!d)errs.push('مجموعة حديث غير مسموحة');
    else if(!d.h.find(x=>x[0]===c.r[1]))errs.push('رقم الحديث مش موجود في الملف');
  }
  const tx=advText(c);
  if(!tx||tx.length<10)errs.push('النص فاضي');
  if(errs.length){bad++;console.log('FAIL',c.id,errs.join(' | '))}
  else console.log('ok  ',c.id,(c.k==='q'?'قرآن ':'حديث ')+advSrc(c),'| نص',tx.length,'حرف');
}
console.log('---');
console.log('كروت:',ADVICE.length,'| فاشلة:',bad);
if(bad){console.log('البناء اتوقف: في كروت ناقصة المصدر');process.exitCode=1}
else console.log('كل الكروت مصادرها كاملة ومطابقة للملفات');
`;
eval(fs.readFileSync(path.join(dir,'data.js'),'utf8')+'\n'+fs.readFileSync(path.join(dir,'advice.js'),'utf8')+'\n'+body);

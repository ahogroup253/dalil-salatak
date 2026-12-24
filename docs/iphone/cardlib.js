/* ---------- مولّد كروت الصور (مكتبة الصور وكارت الآية) ---------- */
const CARD_BGS=[
 {id:'navy',n:'ليلي',ink:'#ffffff',src:'#f3dc8a',frame:'#d4af37'},
 {id:'ivory',n:'نهاري',ink:'#16223a',src:'#6f5310',frame:'#a8801f'},
 {id:'green',n:'أخضر',ink:'#f7f3e7',src:'#f0d99a',frame:'#c9a227'},
 {id:'mihrab',n:'محراب',ink:'#ffffff',src:'#f3dc8a',frame:'#d4af37'}
];
const CARD_SIZES=[{id:'story',n:'ستوري',w:1080,h:1920},{id:'square',n:'مربع',w:1080,h:1080},{id:'post',n:'بوست',w:1080,h:1350}];
function cardWrap(x,txt,maxW,fs){
 x.font='600 '+fs+'px Amiri, serif';
 const words=String(txt).replace(/\s+/g,' ').trim().split(' '),lines=[];let line='';
 for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}
 if(line)lines.push(line);
 return lines;
}

/* شعار التطبيق محفور جوه الصورة، أعلى الركن، في كل المقاسات */
function cardLogo(x,W,H,bgd){
 const cx=W-108,cy=118,r=26;
 x.save();
 x.fillStyle=bgd.frame;x.globalAlpha=.95;
 x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();
 x.globalCompositeOperation='destination-out';
 x.beginPath();x.arc(cx+11,cy-9,r*.78,0,Math.PI*2);x.fill();
 x.globalCompositeOperation='source-over';
 x.fillStyle=bgd.frame;
 x.beginPath();
 const sx=cx+16,sy=cy+9,sr=9;
 for(let i=0;i<8;i++){const a=Math.PI/4*i-Math.PI/2,rr=i%2?sr*.42:sr;x[i?'lineTo':'moveTo'](sx+Math.cos(a)*rr,sy+Math.sin(a)*rr)}
 x.closePath();x.fill();
 x.globalAlpha=.9;x.fillStyle=bgd.src;
 x.font='700 24px Cairo, sans-serif';x.textAlign='right';x.direction='rtl';
 x.fillText('دليل صلاتك',cx-r-14,cy+9);
 x.restore();
}


/* ---------- خلفيات حقيقية ---------- */
const PHOTO_CACHE={};
function cardPhoto(o){
 return new Promise(res=>{
  const go=im=>{try{res(cardCanvas(Object.assign({},o,{img:im})).toDataURL('image/png'))}catch(e){res('')}};
  const waitFont=fn=>{try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fn).catch(fn);else fn()}catch(e){fn()}};
  const c=PHOTO_CACHE[o.photo];
  if(c&&c.complete&&c.naturalWidth)return waitFont(()=>go(c));
  const im=new Image();
  im.onload=()=>{PHOTO_CACHE[o.photo]=im;waitFont(()=>go(im))};
  im.onerror=()=>res('');
  im.src=o.photo;
 });
}

function cardCanvas(o){
 const sz=CARD_SIZES.find(s=>s.id===(o.size||'post'))||CARD_SIZES[2];
 const W=sz.w,H=sz.h,k=o.scale||1;
 const bgd=CARD_BGS.find(b=>b.id===(o.bg||'navy'))||CARD_BGS[0];
 const bgv=o.img?CARD_BGS[0]:bgd;
 const cv=document.createElement('canvas');
 cv.width=Math.round(W*k);cv.height=Math.round(H*k);
 const x=cv.getContext('2d');x.scale(k,k);
 let g;
 if(o.img){
  const iw=o.img.naturalWidth||o.img.width,ih=o.img.naturalHeight||o.img.height;
  const sc=Math.max(W/iw,H/ih),dw=iw*sc,dh=ih*sc;
  x.drawImage(o.img,(W-dw)/2,(H-dh)/2,dw,dh);
  const ov=x.createLinearGradient(0,0,0,H);
  ov.addColorStop(0,'rgba(6,10,20,.62)');ov.addColorStop(.45,'rgba(6,10,20,.44)');ov.addColorStop(1,'rgba(6,10,20,.70)');
  x.fillStyle=ov;x.fillRect(0,0,W,H);
 }else if(bgd.id==='ivory'){
  g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fdf8ec');g.addColorStop(.55,'#f5ecd8');g.addColorStop(1,'#ece0c7');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  const rg=x.createRadialGradient(W/2,H*.38,40,W/2,H*.38,W*.75);
  rg.addColorStop(0,'rgba(255,255,255,.62)');rg.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=rg;x.fillRect(0,0,W,H);
 }else if(bgd.id==='green'){
  g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#134034');g.addColorStop(.55,'#0a241d');g.addColorStop(1,'#05130f');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  const rg=x.createRadialGradient(W/2,H*.42,60,W/2,H*.42,W*.62);
  rg.addColorStop(0,'rgba(201,162,39,.18)');rg.addColorStop(1,'rgba(201,162,39,0)');
  x.fillStyle=rg;x.fillRect(0,0,W,H);
 }else{
  g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#122a55');g.addColorStop(.55,'#0a1730');g.addColorStop(1,'#060e1d');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  const rg=x.createRadialGradient(W/2,H*.42,60,W/2,H*.42,W*.62);
  rg.addColorStop(0,'rgba(212,175,55,.16)');rg.addColorStop(1,'rgba(212,175,55,0)');
  x.fillStyle=rg;x.fillRect(0,0,W,H);
 }
 /* الإطار الذهبي المزدوج */
 x.strokeStyle=bgv.frame;x.globalAlpha=.60;x.lineWidth=4;x.strokeRect(52,52,W-104,H-104);
 x.globalAlpha=.22;x.lineWidth=2;x.strokeRect(74,74,W-148,H-148);x.globalAlpha=1;
 /* قوس المحراب */
 let maxW=W-260,top=180,bot=H-300,archTop=0;
 if(!o.img&&bgd.id==='mihrab'){
  const ax0=118,aw=W-236,ay0=150,ah=H-150-250,r=aw/2;
  x.strokeStyle=bgd.frame;x.globalAlpha=.55;x.lineWidth=4;
  x.beginPath();x.moveTo(ax0,ay0+ah);x.lineTo(ax0,ay0+r);x.arc(ax0+r,ay0+r,r,Math.PI,0);x.lineTo(ax0+aw,ay0+ah);x.closePath();x.stroke();
  x.globalAlpha=.22;x.lineWidth=2;
  x.beginPath();x.moveTo(ax0+18,ay0+ah);x.lineTo(ax0+18,ay0+r);x.arc(ax0+r,ay0+r,r-18,Math.PI,0);x.lineTo(ax0+aw-18,ay0+ah);x.closePath();x.stroke();
  x.globalAlpha=1;
  maxW=aw-150;top=ay0+r*.55;bot=ay0+ah-60;archTop=ay0+r*.55;
 }
 cardLogo(x,W,H,bgd);
 /* ثلاث نجوم فوق النص */
 x.fillStyle=bgd.frame;x.globalAlpha=.75;x.font='600 34px Cairo, sans-serif';x.textAlign='center';
 const starY=top-56;
 x.fillText('\u2726   \u2726   \u2726',W/2,starY);x.globalAlpha=1;
 /* النص */
 const tTop=top+20,tBot=bot-40;
 let fs=Math.round(W*(o.img?0.074:0.044)),lines=[],lh=0;
 for(;;){
  lines=cardWrap(x,o.text,maxW,fs);lh=Math.round(fs*(o.img?2.45:2.15));
  let widest=0;lines.forEach(l=>{const w2=x.measureText(l).width;if(w2>widest)widest=w2});
  const lastW=lines.length>1?x.measureText(lines[lines.length-1]).width:maxW;
  const fits=(lines.length*lh<=(tBot-tTop))&&(widest<=maxW*1.03)&&(lastW>=maxW*0.34);
  if(fits||fs<=Math.round(W*0.018))break;
  fs-=2;
 }
 const bh=lines.length*lh;
 let sy=tTop+Math.max(0,(tBot-tTop-bh)/2)+fs*.86;
 x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
 x.fillStyle=bgd.ink;x.font='600 '+fs+'px Amiri, serif';
 lines.forEach((ln,k2)=>x.fillText(ln,W/2,sy+k2*lh));
 const afterY=sy+(lines.length-1)*lh;
 /* سطر المصدر */
 if(o.src){
  const srcY=Math.min(H-260,afterY+lh*0.92);
  x.fillStyle=bgd.src;x.globalAlpha=.92;x.font='700 34px Cairo, sans-serif';
  x.fillText(String(o.src),W/2,srcY);x.globalAlpha=1;
 }
 /* التذييل */
 x.fillStyle=bgd.src;x.globalAlpha=.62;x.font='600 26px Cairo, sans-serif';
 x.fillText('تطبيق دليل صلاتك',W/2,H-118);x.globalAlpha=1;
 return cv;
}
function cardURL(o){try{return cardCanvas(o).toDataURL('image/png')}catch(e){return ''}}

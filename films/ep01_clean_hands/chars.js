// ===== NOIR CHARACTER RIG: Distinct silhouettes, jaw shapes, eye/brow geometry, hair, blazers/coats, and 6 emotional presets =====
const INK='#1c1a2b';
const HERO={skin:'#F8E9CC',cloth:'#FF6B5E',hood:'#E4493F',hand:'#F8E9CC',face:INK,leg:'#2C2A49',shoe:'#17141F',finger:INK};
const FRIEND={skin:'#E8C097',cloth:'#D96B27',hood:'#A84A18',hand:'#E8C097',face:INK,leg:'#2A2738',shoe:'#15131D',finger:INK,jaw:'square',hairStyle:'parted',hair:'#2A1F28'};
const WOMAN={skin:'#F2D2B6',cloth:'#1B7F79',hood:'#125854',hand:'#F2D2B6',face:INK,leg:'#252336',shoe:'#15131D',finger:INK,jaw:'soft',hairStyle:'long',hair:'#3C212C',blazer:true,lashes:true};
const STRANGER={skin:'#DFDDD8',cloth:'#262D3F',hood:'#181C28',hand:'#DFDDD8',face:'#141620',leg:'#181B26',shoe:'#0E1018',finger:'#141620',coat:true,jaw:'angular'};
const DETECTIVE=STRANGER;
const OLIVER=FRIEND;
const CLAIRE=WOMAN;
const GUEST_A={skin:'#D9B38C',cloth:'#7A56A0',hood:'#5C3F80',hand:'#D9B38C',face:INK,leg:'#2C2A49',shoe:'#17141F',finger:INK,jaw:'square',hairStyle:'short',hair:'#1F1B24'};
const GUEST_B={skin:'#E9C7A2',cloth:'#3A5C9A',hood:'#223A6C',hand:'#E9C7A2',face:INK,leg:'#2C2A49',shoe:'#17141F',finger:INK,hairStyle:'parted',hair:'#4B3228'};

const UA=102,FA=98,HR=96,TH=235,THIGH=130,SHIN=130,STANDY=TH+250,TW=215;

// Apply one of the 6 explicit emotional states while keeping lip-sync `open` separate from `mouth`.
// States: neutral_cold, fake_calm, defensive_tense, panicked_sweat, shocked, knowing_smirk
// (tense_sweat -> panicked_sweat and smug_reveal -> knowing_smirk kept as aliases).
function applyExpr(p,expr,t,isTalking=false,talkSpeed=11){
 const base=Object.assign({},p);
 if(expr==='neutral_cold'){
  base.brow=-0.22;base.sad=-0.14;base.mouth=-0.04;base.mouthW=21;base.narrow=0.28;
 }else if(expr==='fake_calm'){
  base.brow=0.12;base.sad=0.26;base.mouth=0.17;base.mouthW=16;base.smirk=0.25;
 }else if(expr==='defensive_tense'){
  base.brow=-0.16;base.sad=0.42;base.mouth=-0.26;base.mouthW=22;base.narrow=0.14;
 }else if(expr==='panicked_sweat'||expr==='tense_sweat'){
  base.brow=0.10;base.sad=0.56;base.mouth=-0.38;base.mouthW=22;base.wide=0.75;base.wavyMouth=true;
  base.sweat=0.45+0.55*((t*1.1)%1);
  base.look=(base.look||0)+Math.sin(t*5.2)*0.08;
 }else if(expr==='shocked'){
  base.brow=0.68;base.sad=0.55;base.wide=1.1;base.mouth=-0.30;
  if(!isTalking)base.open=0.46;
 }else if(expr==='knowing_smirk'||expr==='smug_reveal'){
  base.brow=0.30;base.sad=0.14;base.mouth=0.24;base.mouthW=19;base.narrow=0.18;base.smirk=1;
 }
 if(isTalking){
  base.open=0.18+0.44*Math.abs(Math.sin(t*talkSpeed)*Math.sin(t*talkSpeed*0.37+1));
 }
 return base;
}

function drawHeadShape(x,jaw,hr){
 x.beginPath();
 if(jaw==='square'){
  x.moveTo(-hr*.86,-hr*.35);x.quadraticCurveTo(-hr*.88,-hr*.98,0,-hr*.98);x.quadraticCurveTo(hr*.88,-hr*.98,hr*.86,-hr*.35);
  x.lineTo(hr*.78,hr*.58);x.quadraticCurveTo(hr*.58,hr*.95,0,hr*.95);x.quadraticCurveTo(-hr*.58,hr*.95,-hr*.78,hr*.58);x.closePath();
 }else if(jaw==='angular'){
  x.moveTo(-hr*.88,-hr*.30);x.quadraticCurveTo(-hr*.85,-hr,0,-hr);x.quadraticCurveTo(hr*.85,-hr,hr*.88,-hr*.30);
  x.lineTo(hr*.66,hr*.64);x.quadraticCurveTo(hr*.28,hr*1.02,0,hr*1.02);x.quadraticCurveTo(-hr*.28,hr*1.02,-hr*.66,hr*.64);x.closePath();
 }else if(jaw==='soft'){
  x.ellipse(0,2,hr*.88,hr*.98,0,0,7);
 }else{
  x.arc(0,0,hr,0,7);
 }
 x.fill();
}

function drawPerson(x,ch,p){
 x.save();x.translate(p.x,p.y);x.scale(p.s,p.s);
 const br=Math.sin(p.breath||0)*3,face=p.face||1;
 const ft=p.feet||{l:[-48,STANDY],r:[48,STANDY]};
 if(!p.noLegs)for(const k of (face<0?['r','l']:['l','r'])){
  const hip=[k=='l'?-46:46,TH-14],f=ft[k],r=ik(hip,f,THIGH,SHIN,face<0?1:-1);
  limb(x,hip,r.e,62,50,ch.leg);limb(x,r.e,r.h,50,38,ch.leg);
  x.fillStyle=ch.shoe;x.beginPath();x.roundRect(r.h[0]-(face<0?58:20),r.h[1]+6,78,28,13);x.fill();
 }
 if(p.bend){x.translate(0,TH-14);x.rotate(p.bend);x.translate(0,-(TH-14));}
 if(!ch.blazer){x.fillStyle=ch.hood;x.beginPath();x.ellipse(-8,-30+br,98,70,0,0,7);x.fill();}
 if(ch.coat){
  const fl=p.flut||0,fa=Math.sin((p.time||0)*5.5),fb=Math.sin((p.time||0)*4.1+1),hem=TH+150;
  x.fillStyle=ch.cloth;x.beginPath();x.moveTo(-TW/2,70);x.quadraticCurveTo(-TW/2,-5,-TW/2+60,-8+br);x.lineTo(TW/2-60,-8+br);x.quadraticCurveTo(TW/2,-5,TW/2,70);
  x.quadraticCurveTo(TW/2+8,TH,TW/2+34+fl*(20+fa*20),hem+fb*fl*10);x.quadraticCurveTo(50,hem+24+fa*fl*12,0,hem+8);x.quadraticCurveTo(-60,hem+24-fb*fl*12,-TW/2-34-fl*(46+fb*20),hem-fa*fl*12);x.quadraticCurveTo(-TW/2-8,TH,-TW/2,70);x.closePath();x.fill();
  x.strokeStyle=ch.hood;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(0,10);x.lineTo(0,hem);x.stroke();
  x.lineWidth=16;x.beginPath();x.moveTo(-TW/2+6,TH-20);x.lineTo(TW/2-6,TH-20);x.stroke();
  // Crisp upturned trench collar + lapel
  x.fillStyle=ch.hood;x.beginPath();x.moveTo(-82,-18);x.lineTo(-44,58);x.lineTo(0,82);x.lineTo(44,58);x.lineTo(82,-18);x.lineTo(36,-22);x.lineTo(0,18);x.lineTo(-36,-22);x.closePath();x.fill();
 }else if(ch.blazer){
  x.fillStyle=ch.cloth;x.beginPath();x.moveTo(-TW/2+8,TH);x.lineTo(-TW/2+10,56);x.quadraticCurveTo(-TW/2+10,-6,-TW/2+64,-8+br);x.lineTo(TW/2-64,-8+br);x.quadraticCurveTo(TW/2-10,-6,TW/2-10,56);x.lineTo(TW/2-8,TH);x.closePath();x.fill();
  // Blazer V-lapel + inner cream blouse
  x.fillStyle='#EDE4DA';x.beginPath();x.moveTo(-28,-4+br);x.lineTo(0,86);x.lineTo(28,-4+br);x.closePath();x.fill();
  x.fillStyle=ch.hood;x.beginPath();x.moveTo(-56,-6+br);x.lineTo(-10,96);x.lineTo(-32,96);x.lineTo(-70,22);x.closePath();x.fill();
  x.beginPath();x.moveTo(56,-6+br);x.lineTo(10,96);x.lineTo(32,96);x.lineTo(70,22);x.closePath();x.fill();
 }else{
  x.fillStyle=ch.cloth;x.beginPath();x.moveTo(-TW/2,TH);x.lineTo(-TW/2,60);x.quadraticCurveTo(-TW/2,-5,-TW/2+60,-8+br);x.lineTo(TW/2-60,-8+br);x.quadraticCurveTo(TW/2,-5,TW/2,60);x.lineTo(TW/2,TH);x.quadraticCurveTo(0,TH+14,-TW/2,TH);x.closePath();x.fill();
  x.strokeStyle=ch.hood;x.lineWidth=14;x.lineCap='round';x.beginPath();x.arc(0,-8+br,52,.15*Math.PI,.85*Math.PI);x.stroke();
  x.lineWidth=6;x.globalAlpha=.55;x.beginPath();x.moveTo(-60,TH-90);x.lineTo(60,TH-90);x.stroke();x.globalAlpha=1;
 }

 const sh={l:[-TW/2+34,34+br],r:[TW/2-34,34+br]},hd=p.hands||{};p._h={};p._over={};p._e={};
 for(const k of ['l','r']){
  const s=sh[k],tgt=hd[k]||[s[0]+(k=='l'?-24:24),s[1]+UA+FA-14],side=k=='l'?1:-1;
  const dir=(p.tuck&&p.tuck[k])?-side:(p.walk?(face>0?1:-1):side),r=ik(s,tgt,UA,FA,dir);
  limb(x,s,r.e,66,54,ch.hood);limb(x,r.e,r.h,54,44,ch.hood);limb(x,s,r.e,58,48,ch.cloth);limb(x,r.e,r.h,46,38,ch.cloth);
  if(p.showH&&p.showH[k]){const a=Math.atan2(r.h[1]-r.e[1],r.h[0]-r.e[0]);x.save();x.translate(r.h[0],r.h[1]);x.rotate(a);x.fillStyle=ch.hand;x.beginPath();x.roundRect(-4,-12,32,24,12);x.fill();x.restore()}
  p._h[k]=r.h;p._over[k]=r.over;p._e[k]=r.e;
 }

 x.save();x.translate(p.headX||0,-HR-20+br+(p.headY||0));x.rotate(p.tilt||0);
 const hs=ch.hairStyle||(ch.hair?'long':'');
 if(hs==='long'){
  x.fillStyle=ch.hair;x.beginPath();x.moveTo(-HR-14,48);x.quadraticCurveTo(-HR-22,-HR-22,0,-HR-16);x.quadraticCurveTo(HR+22,-HR-22,HR+14,48);x.quadraticCurveTo(HR+8,74,HR-18,68);x.lineTo(-HR+18,68);x.quadraticCurveTo(-HR-8,74,-HR-14,48);x.fill();
 }
 x.fillStyle=ch.skin;drawHeadShape(x,ch.jaw||'round',HR);

 if(hs==='long'){
  x.fillStyle=ch.hair;x.beginPath();x.moveTo(-HR+4,-14);x.quadraticCurveTo(-HR+12,-HR-8,10,-HR-4);x.quadraticCurveTo(HR-4,-HR+6,HR-4,-12);x.quadraticCurveTo(HR-20,-52,36,-56);x.quadraticCurveTo(-28,-46,-HR+4,-14);x.fill();
 }else if(hs==='parted'){
  x.fillStyle=ch.hair;x.beginPath();x.moveTo(-HR*.88,-32);x.quadraticCurveTo(-HR*.86,-HR-14,-4,-HR-12);x.quadraticCurveTo(HR*.86,-HR-14,HR*.88,-34);x.quadraticCurveTo(HR*.55,-64,14,-60);x.quadraticCurveTo(-24,-78,-58,-50);x.closePath();x.fill();
 }else if(hs==='short'){
  x.fillStyle=ch.hair;x.beginPath();x.arc(0,-18,HR*.90,Math.PI*1.05,Math.PI*1.95);x.closePath();x.fill();
 }

 if(!p.noFace){
  const lk=p.look||0,ly=p.lookY||0,fx=lk*46,fy=ly*18+6;
  x.strokeStyle=ch.face;x.fillStyle=ch.face;x.lineCap='round';
  const bl=p.blink||0,nr=p.narrow||0;
  for(let i=0;i<2;i++){
   const e=(i?30:-30)+fx*(i?1.1:.9);x.lineWidth=8;
   if(p.laugh){x.beginPath();x.arc(e,fy+6,13,Math.PI*1.1,Math.PI*1.9);x.stroke();}
   else if(bl>.5){x.beginPath();x.moveTo(e-12,fy);x.lineTo(e+12,fy);x.stroke();}
   else{
    const eh=Math.max(3,(ch.eyeH||13)*(1-bl*1.6)*(1-nr*.45)+2+(p.wide||0)*4);
    x.beginPath();x.ellipse(e,fy,ch.eyeW||7.5,eh,0,0,7);x.fill();
    if(ch.lashes){x.lineWidth=3.5;x.beginPath();x.moveTo(e+(i?5:-5),fy-eh+2);x.lineTo(e+(i?14:-14),fy-eh-4);x.stroke();}
   }
   const by=fy-30-(p.brow||0)*7+(i&&p.smirk?-5:0),sl=(p.sad||0)*8*(i?-1:1);
   x.lineWidth=ch.browW||6.5;x.beginPath();x.moveTo(e-14,by+sl);x.lineTo(e+14,by-sl);x.stroke();
  }
  const m=p.mouth||0,my=fy+44,mx=fx*.95,mw=p.mouthW||24;
  x.lineWidth=6.5;x.beginPath();
  if(p.open>.04){
   x.ellipse(mx,my+5,11+p.open*7,3+p.open*15,0,0,7);x.fill();
  }else if(p.wavyMouth){
   x.moveTo(mx-mw,my+2);x.quadraticCurveTo(mx-mw*.45,my-7,mx,my+2);x.quadraticCurveTo(mx+mw*.45,my+9,mx+mw,my);x.stroke();
  }else if(p.smirk){
   x.moveTo(mx-mw*.85,my+2);x.quadraticCurveTo(mx+mw*.15,my+m*18,mx+mw,my-m*26*(p.smirk||1));x.stroke();
  }else{
   x.moveTo(mx-mw,my-m*5);x.quadraticCurveTo(mx,my+m*22,mx+mw,my-m*5);x.stroke();
  }
  // Animated sweat drop on temple during tense_sweat
  if(p.sweat>0){
   const sx=face<0?-HR*.64:HR*.64,sy=-22+(p.sweat%1)*34,sa=Math.sin((p.sweat%1)*Math.PI);
   x.save();x.globalAlpha=sa*.9;x.fillStyle='#8ED8FF';
   x.beginPath();x.moveTo(sx,sy-12);x.quadraticCurveTo(sx+11,sy+4,sx,sy+12);x.quadraticCurveTo(sx-11,sy+4,sx,sy-12);x.fill();
   x.restore();
  }
  if(p.glasses){
   x.save();x.translate(0,p.glassY||0);x.rotate(p.glassR||0);x.fillStyle='#0d0b14';
   for(const s of [-1,1]){x.beginPath();x.roundRect(fx+s*32-26,fy-15,52,31,12);x.fill();}
   x.strokeStyle='#0d0b14';x.lineWidth=5;x.beginPath();x.moveTo(fx-8,fy-6);x.lineTo(fx+8,fy-6);x.moveTo(fx-58,fy-6);x.lineTo(-92,fy-14);x.moveTo(fx+58,fy-6);x.lineTo(92,fy-14);x.stroke();
   x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=3;x.beginPath();x.moveTo(fx-48,fy+7);x.lineTo(fx-34,fy-7);x.stroke();x.restore();
  }
 }
 if(p.hat){
  x.fillStyle='#14111B';x.beginPath();x.ellipse(0,-68,150,20,0,0,7);x.fill();
  x.beginPath();x.moveTo(-82,-70);x.quadraticCurveTo(-78,-165,-30,-168);x.quadraticCurveTo(0,-154,30,-168);x.quadraticCurveTo(78,-165,82,-70);x.closePath();x.fill();
  x.fillStyle='#8E2F2C';x.fillRect(-81,-94,162,18);
  x.strokeStyle='rgba(255,190,150,.32)';x.lineWidth=3;x.beginPath();x.moveTo(-140,-62);x.quadraticCurveTo(0,-48,140,-62);x.stroke();
 }
 x.restore();x.restore();
}

function personRim(dst,ch,p,rimCol='rgba(255,196,150,1)',dx=4,dy=-1){
 const qr=Object.assign({},p,{noLegs:true}),t2=L.tmp2,tc=t2.getContext('2d');
 tc.setTransform(1,0,0,1,0,0);tc.globalCompositeOperation='source-over';tc.clearRect(0,0,W,H);
 tc.setTransform(dst.getTransform());drawPerson(tc,ch,qr);
 tc.setTransform(1,0,0,1,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle=rimCol;tc.fillRect(0,0,W,H);
 tc.globalCompositeOperation='source-over';dst.save();dst.setTransform(1,0,0,1,0,0);dst.drawImage(t2,dx,dy);dst.restore();
 drawPerson(dst,ch,p);return p;
}
function actor(x,id,ch,p,cam,rim='rgba(255,196,150,1)',side=1){personRim(x,ch,p,rim,side*(3+1.4*(cam?cam.z:1)),-1);report(id,p);return p}
const h2w=(p,k)=>[p.x+p._h[k][0]*p.s,p.y+p._h[k][1]*p.s];
const w2l=(p,w)=>[(w[0]-p.x)/p.s,(w[1]-p.y)/p.s];

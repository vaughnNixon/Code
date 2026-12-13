// CASE #01: THE WET ALIBI (14s, 30 fps) — 2D Noir Stickman Mystery
const SEAT=[440,600],CUP=[596,830],OPEN0=3.0,OPEN1=3.9,STEP=4.5,ARRIVE=7.6,STOP=[1820,868];
const inW=makeWalk({pts:[[DOOR.C,642],[DOOR.C-25,735],STOP],t0:STEP,t1:ARRIVE,steps:7,scale:cafeScale});
const sip=t=>ease(seg(t,1.1,1.6))*(1-ease(seg(t,6.6,7.1)));
const cupAt=t=>{const s=sip(t);return [lerp(CUP[0],SEAT[0]+90,s),lerp(CUP[1],SEAT[1]-26,s)]};

function hero(t){
 const s=sip(t),c=cupAt(t);
 const p={
  x:SEAT[0],y:SEAT[1],s:.86,face:1,noLegs:true,breath:t*2.1,
  look:kf(t,[[0,.5],[3.1,.5],[3.6,.9],[7.2,.9],[10.0,.85],[12.5,.9]]),
  lookY:kf(t,[[0,.45],[3.1,.45],[3.6,.08],[7.4,.1],[9.8,.15]]),
  brow:kf(t,[[0,.15],[3.2,.15],[3.7,.75],[7.5,.45],[10.0,.35]]),
  sad:kf(t,[[0,.05],[7.6,.05],[9.9,.35],[12.0,.25]]),
  mouth:kf(t,[[0,.45],[3.2,.45],[3.8,.12],[9.7,.12],[10.3,.28]]),
  tilt:lerp(.03,-.10,s),
  blink:blinkAt(t,[1.8,5.8,10.9]),
  hands:{},tuck:{r:s>.3}
 };
 p.hands.r=[(c[0]-12-p.x)/p.s,(c[1]-lerp(52,40,s)-p.y)/p.s];
 return p;
}

function stranger(t){
 const w=inW.at(t);
 const p={
  x:w.c[0],y:standY(w.c[1],w.s),s:w.s,face:-1,breath:t*2,
  hat:true,glasses:true,time:t,
  flut:kf(t,[[3,0],[4,1],[6,.65],[8,.15],[10,0]]),
  brow:.1,sad:.2,mouth:.2,mouthW:20,
  look:kf(t,[[0,0],[5.2,0],[5.8,-.65],[8.2,-.7]]),
  lookY:.12,
  blink:blinkAt(t,[6.3,11.6])
 };
 return walkPose(p,w);
}

function wetPrints(x,t){
 const pts=inW.plants();
 x.save();
 x.fillStyle='rgba(14,10,28,0.46)';
 for(let i=0;i<pts.length;i++){
  const pt=pts[i];
  if(t<pt)continue;
  const q=inW.at(pt);
  const fade=ease(seg(t,pt,pt+.25));
  const side=(i%2===0?-18:18)*q.s;
  x.globalAlpha=fade*.55;
  x.beginPath();
  x.ellipse(q.c[0]+side,q.c[1]+6*q.s,24*q.s,6*q.s,-.08,0,Math.PI*2);
  x.fill();
 }
 x.restore();
}

FILM={
 dur:14,
 cuts:[0,75,135,225,294,354,420],
 fadeIn:.5,
 fadeOut:.7,
 cam(s,u,t){
  return [
   {x:lerp(1160,1260,ease(u)),y:600,z:.72,b:[3,.6,0]},
   {x:2150,y:520,z:lerp(1.02,1.12,ease(u)),b:[4,1.2,0]},
   {x:lerp(1920,1480,ease(u)),y:610,z:lerp(.76,.72,ease(u)),b:[3,.6,0]},
   {x:lerp(1940,1830,ease(u)),y:825,z:lerp(1.55,1.82,ease(u)),b:[6,1.2,0]},
   {x:475,y:lerp(512,502,u),z:lerp(2.25,2.45,u),b:[16,10,0]},
   {x:lerp(1220,1150,ease(u)),y:600,z:.72,b:[3,.6,0]}
  ][s];
 },
 draw(t,cam){
  const open=ease(seg(t,OPEN0,OPEN1));
  const ang=open*2.02+Math.sin(t*3.3)*.018*open;
  const sp=sip(t),cw=cupAt(t);

  let x=layer('out',cam,.6);
  cafeOutside(x);
  camT(x,cam,1);
  cafeRain(x,t);

  x=layer('wall',cam);
  cafeWall(x);
  cafeFloor(x);

  const sp_=stranger(t),inside=inW.U(t)>.2;
  const v=layer('vl',cam);
  actor(v,'stranger',STRANGER,sp_,cam,'rgba(255,186,150,1)',-1);

  const a=layer('act',cam);
  doorLight(a,open,sp_);
  wetPrints(a,t);
  for(const lx of [300,860,1500,1950,2680])pendant(a,lx,t,.1+open*.45);
  softShadow(a,sp_.x,sp_.y+(STANDY+28)*sp_.s,120*sp_.s,14*sp_.s);

  const h=layer('hero',cam),hp=actor(h,'hero',HERO,hero(t),cam);
  const f=layer('fg',cam);
  sideTable(f,340,900,830);
  saucer(f,CUP[0],CUP[1],.86);
  drawCup(f,cw[0],cw[1],.86,lerp(0,-.42,sp));
  cupGrip(f,cw[0]-10+6*sp,cw[1]-lerp(26,28,sp),lerp(0,-.42,sp),HERO,.86);
  contact('hand-cup',h2w(hp,'r'),[cw[0]-12,cw[1]-lerp(52,40,sp)]);

  const d=layer('door',cam);
  doorLeaf(d,ang,kf(t,[[1.6,0],[2.2,.75],[2.8,.75],[3.05,0]]));

  comp([['out',cam.b[0]]]);
  if(!inside)blit(ctx,L.vl,0);
  blit(ctx,L.wall,cam.b[1]);
  cafeRefl(open,cam);
  blit(ctx,L.door,cam.b[1]*.7);
  blit(ctx,L.act,cam.b[1]*.45);
  if(inside)blit(ctx,L.vl,0);
  blit(ctx,L.hero,0);
  blit(ctx,L.fg,cam.b[2]);
 },
 plants(){return {stranger:inW.plants()};}
};

say(OPEN0-.13,'latch');
say(OPEN0,'door');
say(OPEN1,'doorstop');
say(7.15,'cupdown');

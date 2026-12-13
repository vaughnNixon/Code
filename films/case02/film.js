// CASE #02: THE DRY GARAGE (37s, 30 fps, 1080x1920 Vertical 9:16) — Noir Casefile Mixed-Media
const HERO_X=670,SUSP_X=1250,SEAT_Y=560;
const EV1_T=11.0,EV2_T=16.5,PUZ_T=22.5,REV_T=29.5,REACT_T=33.7;

function hero(t){
 return {
  x:HERO_X,y:SEAT_Y,s:1,face:1,noLegs:true,breath:t*2.1,
  look:kf(t,[[0,.55],[4.5,.75],[10.5,.75],[33.5,.85]]),
  lookY:kf(t,[[0,.08],[33.5,.05]]),
  brow:kf(t,[[0,.15],[5,.25],[33.5,.55]]),
  sad:kf(t,[[0,.05],[33.5,.28]]),
  mouth:kf(t,[[0,.3],[5,.15],[33.7,.2],[34.3,.45]]),
  blink:blinkAt(t,[2.1,6.4,10.2,34.8]),
  tilt:kf(t,[[0,.02],[33.6,.02],[34.3,-.06]]),
  hands:{l:[-140,210],r:[150,205]}
 };
}

function suspect(t){
 const talking=t>=5.2&&t<=10.6;
 return {
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,breath:t*2.0,noLegs:true,
  hat:true,glasses:true,
  look:kf(t,[[0,-.6],[5.2,-.8],[10.6,-.65]]),
  lookY:.08,
  brow:kf(t,[[0,.1],[5.2,.3],[10.5,.15]]),
  sad:kf(t,[[0,.05],[5.2,.15],[10.5,.05]]),
  mouth:talking?talk(t,5.2,10.6):.18,
  blink:blinkAt(t,[3.0,7.5,9.8]),
  hands:{
   l:[-155,talking?lerp(185,155,Math.sin(t*4)*.5+.5):205],
   r:[140,210]
  },
  tuck:{l:talking}
 };
}

FILM={
 dur:37,
 cuts:[0,150,330,495,675,885,1011,1110],
 fadeIn:.5,
 fadeOut:.7,
 ready(){
  return preloadClues({
   keys:'assets/clues/clue_keys.jpg',
   cctv:'assets/clues/clue_cctv.jpg'
  });
 },
 cam(s,u,t){
  return [
   {x:960,y:lerp(660,640,ease(u)),z:lerp(.94,.98,ease(u)),b:[2,.4,0]},
   {x:lerp(1230,1210,ease(u)),y:575,z:lerp(1.42,1.52,ease(u)),b:[8,2,0]},
   {x:960,y:640,z:lerp(.95,1.0,ease(u)),b:[14,10,0]},
   {x:960,y:640,z:lerp(.95,1.0,ease(u)),b:[14,10,0]},
   {x:960,y:640,z:lerp(.96,1.0,ease(u)),b:[16,12,0]},
   {x:960,y:640,z:1.0,b:[16,12,0]},
   {x:lerp(690,675,ease(u)),y:530,z:lerp(1.85,2.05,ease(u)),b:[16,8,0]}
  ][s];
 },
 draw(t,cam,s,u){
  const bg=layer('bg',cam);
  drawRoom(bg,true,t,t*.4);

  const act=layer('act',cam);
  actor(act,'hero',HERO,hero(t),cam);
  actor(act,'suspect',STRANGER,suspect(t),cam,'rgba(255,186,150,1)',-1);

  const fg=layer('fg',cam);
  drawRoomTable(fg);

  comp([['bg',cam.b[0]],['act',0],['fg',cam.b[1]]]);

  // Evidence #01: Polaroid of dry car keys (11.0s - 16.5s)
  if(s===2){
   const slide=seg(t,EV1_T,EV1_T+.35);
   const flash=1-seg(t,EV1_T,EV1_T+.16);
   drawEvidenceCard(ctx,CLUES.keys,{
    cy:H*.49,cardW:W*.82,style:'polaroid',
    badge:'EVIDENCE #01',caption:'OFFICE DESK — COMPLETELY DRY',
    slide,tilt:-.025,flash
   });
   drawBanner(ctx,'ALIBI CHECK: KEYS DRY',{y:H*.14,accent:'#F6B73C',alpha:slide});
  }

  // Evidence #02: CCTV garage frame (16.5s - 22.5s)
  if(s===3){
   const slide=seg(t,EV2_T,EV2_T+.35);
   const flash=1-seg(t,EV2_T,EV2_T+.16);
   drawEvidenceCard(ctx,CLUES.cctv,{
    cy:H*.50,cardW:W*.86,style:'cctv',
    badge:'CCTV CAM 04',timestamp:'23:42:10',caption:'UNDERGROUND GARAGE',
    slide,tilt:.012,zoom:lerp(1.0,1.03,u),flash
   });
   drawBanner(ctx,'SECURITY FOOTAGE PULLED',{y:H*.14,accent:'#E4493F',alpha:slide});
  }

  // Puzzle Prompt: Freeze & Countdown (22.5s - 29.5s)
  if(s===4){
   drawEvidenceCard(ctx,CLUES.cctv,{
    cy:H*.52,cardW:W*.88,style:'cctv',
    badge:'CCTV CAM 04',timestamp:'23:42:10',caption:'SPOT THE CONTRADICTION',
    slide:1,tilt:0,zoom:lerp(1.0,1.05,u)
   });
   drawBanner(ctx,'SPOT THE LIE BEFORE TIME RUNS OUT',{
    y:H*.15,progress:u,accent:'#F6B73C',alpha:1
   });
  }

  // Clue Reveal: 1.4x zoom onto muddy tire + wet puddle on dry concrete (29.5s - 33.7s)
  if(s===5){
   const z=lerp(1.05,1.42,ease(seg(t,REV_T,REV_T+1.1)));
   const ring=ease(seg(t,REV_T+.45,REV_T+1.35));
   drawEvidenceCard(ctx,CLUES.cctv,{
    cy:H*.50,cardW:W*.88,style:'cctv',
    badge:'LIE EXPOSED',timestamp:'23:42:10',caption:'FRESH MUD ON DRY CONCRETE',
    slide:1,tilt:0,zoom:z,focus:[0.43,0.74],ring,ringRadius:118,ringColor:'#FF3B30'
   });
   drawBanner(ctx,'DRIPPING WET TIRES!',{y:H*.15,accent:'#FF3B30',alpha:1});
  }

  if(s===6){
   drawBanner(ctx,'CASE SOLVED — ALIBI BROKEN',{y:H*.14,accent:'#2DB2AE',alpha:ease(seg(t,REACT_T,REACT_T+.35))});
  }
 }
};

say(EV1_T,'click');
say(EV2_T,'click');
say(REV_T,'reveal');
for(let tk=0;tk<7;tk++)say(PUZ_T+tk,'tick');

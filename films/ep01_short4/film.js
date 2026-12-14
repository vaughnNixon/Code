// LOOK AT THE TRUNK — Native 9:16 Short cut from Episode 1
const DET_X=670,SUSP_X=1250,SEAT_Y=560,VO_AT=0.5;
const LINES=window.VO_LINES||[];

function beatWin(b,fbS,fbE){
 const rows=LINES.filter(l=>l.beat===b);
 if(!rows.length)return [fbS,fbE];
 return [rows[0].start+VO_AT,rows[rows.length-1].end+VO_AT];
}

const B=[beatWin(0,0.5,6.5),beatWin(1,7.5,14.5),beatWin(2,17.5,27.0)];
const T_MID=lerp(B[0][0],B[0][1],0.52);
const DUR_FRAMES=Math.ceil((B[2][1]+1.5)*30);
const TOTAL_DUR=DUR_FRAMES/30;
const CUT_T=[0,T_MID,B[1][0],TOTAL_DUR];
const CUTF=[0,Math.round(T_MID*30),Math.round(B[1][0]*30),DUR_FRAMES];

function activeSpeakerLine(t){
 for(const l of LINES)if(t>=l.start+VO_AT&&t<=l.end+VO_AT)return l;
 return null;
}
function isTalking(t,vid){
 const l=activeSpeakerLine(t);
 return !!(l&&l.voice===vid);
}

function detective(t){
 const spk=isTalking(t,'am_onyx');
 return applyExpr({
  x:DET_X,y:SEAT_Y,s:1,face:1,noLegs:true,breath:t*2.1,hat:true,glasses:true,
  look:.78,lookY:.06,blink:blinkAt(t,[2.1,5.2]),hands:{l:[-145,210],r:[145,205]}
 },'neutral_cold',t,spk,11);
}

function oliverChar(t){
 const spk=isTalking(t,'bm_george');
 return applyExpr({
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*2.5,
  look:-.78,lookY:.08,blink:blinkAt(t,[1.8,4.9]),
  hands:{l:[-150,spk?lerp(195,165,Math.sin(t*3.5)*.5+.5):208],r:[142,210]},tuck:{l:spk}
 },'tense_sweat',t,spk,11.5);
}

FILM={
 dur:TOTAL_DUR,
 cuts:CUTF,
 fadeIn:.4,
 fadeOut:.6,
 ready(){return preloadClues({clue:'assets/clues/clue_06_cctv_trunk.jpg'});},
 cam(s,u,t){
  if(s===0)return {x:960,y:620,z:lerp(.96,1.04,ease(u)),b:[4,1,0]};
  if(s===1)return {x:lerp(1235,1218,ease(u)),y:575,z:lerp(1.52,1.64,ease(u)),b:[10,3,0]};
  return {x:lerp(950,970,u),y:640,z:lerp(1.0,1.06,u),b:[16,12,0]};
 },
 draw(t,cam,s,u){
  const isClue=s===2;
  const st=isClue?CUT_T[2]:t;
  const bg=layer('bg',cam);drawRoom(bg,true,st,st*.4);
  const act=layer('act',cam);
  actor(act,'cole',DETECTIVE,detective(st),cam,'rgba(255,186,150,1)',1);
  actor(act,'oliver',OLIVER,oliverChar(st),cam);
  const fg=layer('fg',cam);drawRoomTable(fg);
  comp([['bg',cam.b[0]],['act',isClue?12:0],['fg',cam.b[1]]]);

  if(isClue){
   const tEnter=B[1][0],tPause0=B[1][1],tRev=B[2][0];
   const slide=seg(t,tEnter,tEnter+.35),flash=1-seg(t,tEnter,tEnter+.16);
   const inPause=t>tPause0&&t<tRev,inRev=t>=tRev;
   const zDrift=lerp(1.0,1.08,seg(t,tEnter,tRev));
   const zRev=lerp(1.08,1.42,ease(seg(t,tRev,tRev+1.0)));
   const zoom=inRev?zRev:zDrift;
   const panX=inRev?0:Math.sin((t-tEnter)*0.9)*14;
   const panY=inRev?0:Math.cos((t-tEnter)*0.7)*8;
   const ring=inRev?ease(seg(t,tRev+.25,tRev+1.1)):0;

   drawEvidenceCard(ctx,CLUES.clue,{
    cy:H*.49,cardW:W*.86,style:'cctv',
    badge:inRev?'CLUE EXPOSED':'CCTV CAM 04',
    caption:'GARAGE — TRUNK AJAR',timestamp:'23:54:12',
    slide,tilt:0,zoom,focus:[0.45, 0.69],ring,ringRadius:112,flash,panX,panY
   });

   if(inPause){
    drawBanner(ctx,"SPOT WHAT HE MISSED",{y:H*.14,progress:seg(t,tPause0,tRev),accent:'#F6B73C',alpha:1});
   }else if(inRev){
    drawBanner(ctx,"HOW DID HE DO IT? FULL CASE ON YOUTUBE",{y:H*.14,accent:'#FF3B30',alpha:ease(seg(t,tRev,tRev+.35))});
   }
  }

  const ln=activeSpeakerLine(t);
  if(ln){
   const spk=ln.voice==='bm_george'?'OLIVER':'COLE';
   const col=spk==='OLIVER'?'#D96B27':'#F6B73C';
   if(spk!=='COLE')drawSpeakerBadge(ctx,spk,col);
   drawSubtitle(ctx,ln.text,{speaker:spk,accent:col});
  }
 }
};

say(B[1][0],'click');
say(B[2][0],'reveal');
for(let k=0;k<Math.floor(B[2][0]-B[1][1]);k++)say(B[1][1]+k+.15,'tick');

// EPISODE 01: THE 11:40 TICKET (16:9 Full Case, 30 fps)
// 3-Layer Noir Casefile: Fixed Interrogation Room + Detective (hat+glasses) + 6 AI Evidence Clues + Synced Captions
const DET_X=670,SUSP_X=1250,SEAT_Y=560,VO_AT=0.5;
const LINES=window.VO_LINES||[];

function beatWin(b,fbStart,fbEnd){
 const rows=LINES.filter(l=>l.beat===b);
 if(!rows.length)return [fbStart,fbEnd];
 return [rows[0].start+VO_AT,rows[rows.length-1].end+VO_AT];
}

// Compute exact beat windows from VO_LINES (or clean fallback timings before TTS runs)
const B=[
 beatWin(0,0.5,8.5),
 beatWin(1,9.5,17.5),
 beatWin(2,18.5,24.5),
 beatWin(3,26.8,34.5),
 beatWin(4,35.5,41.5),
 beatWin(5,42.5,48.0),
 beatWin(6,50.3,58.5),
 beatWin(7,59.5,67.5),
 beatWin(8,68.5,74.5),
 beatWin(9,77.5,86.0),
 beatWin(10,87.0,93.5),
 beatWin(11,96.5,106.5),
 beatWin(12,107.5,113.5),
 beatWin(13,116.5,125.0),
 beatWin(14,126.0,132.5),
 beatWin(15,133.5,141.0),
 beatWin(16,144.5,157.5),
 beatWin(17,158.5,165.0)
];

const DUR_FRAMES=Math.ceil((B[17][1]+1.8)*30);
const TOTAL_DUR=DUR_FRAMES/30;

// Shots:
// 0: Hook (wide) [0..B[1][0]]
// 1: Dev alibi (Dev CU) [B[1][0]..B[2][0]]
// 2: Clue 1 (Cups: clean -> pause -> reveal) [B[2][0]..B[4][0]]
// 3: Meera protest (Meera CU) [B[4][0]..B[5][0]]
// 4: Clue 2 (Keycard/Deadbolt: clean -> pause -> reveal) [B[5][0]..B[7][0]]
// 5: Pivot back to Dev (wide) [B[7][0]..B[8][0]]
// 6: Clue 3 (Umbrella: clean -> 3s pause -> reveal) [B[8][0]..B[10][0]]
// 7: Clue 4 (Windshield: clean -> 3s pause -> reveal) [B[10][0]..B[12][0]]
// 8: Clue 5 (Watch 11:40: clean -> 3s pause -> reveal) [B[12][0]..B[14][0]]
// 9: Dev panic (Dev tight CU) [B[14][0]..B[15][0]]
// 10: Clue 6 (Garage CCTV: clean -> 3.5s puzzle pause -> reveal) [B[15][0]..B[17][0]]
// 11: Final verdict (Detective CU) [B[17][0]..TOTAL_DUR]
const CUT_T=[0,B[1][0],B[2][0],B[4][0],B[5][0],B[7][0],B[8][0],B[10][0],B[12][0],B[14][0],B[15][0],B[17][0],TOTAL_DUR];
const CUTF=CUT_T.map((t,i)=>i===CUT_T.length-1?DUR_FRAMES:Math.round(t*30));

function isTalking(t,voiceId){
 for(const l of LINES){
  if(l.voice===voiceId&&t>=l.start+VO_AT&&t<=l.end+VO_AT)return true;
 }
 return false;
}

function detective(t){
 const spk=isTalking(t,'am_onyx');
 return {
  x:DET_X,y:SEAT_Y,s:1,face:1,noLegs:true,breath:t*2.0,
  hat:true,glasses:true,
  look:kf(t,[[0,.65],[B[1][0],.8],[B[17][0],.85]]),
  lookY:.06,
  brow:kf(t,[[0,.15],[B[7][0],.3],[B[17][0],.45]]),
  sad:kf(t,[[0,.05],[B[17][0],.2]]),
  mouth:spk?talk(t,0,TOTAL_DUR):.18,
  blink:blinkAt(t,[2.4,12.1,36.2,63.5,129.0,160.2]),
  tilt:kf(t,[[0,.02],[B[17][0],-.05]]),
  hands:{l:[-145,210],r:[145,spk?lerp(205,180,Math.sin(t*3)*.5+.5):208]}
 };
}

function devChar(t){
 const spk=isTalking(t,'bm_george');
 const nervous=t>=B[14][0];
 return {
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*(nervous?3.1:2.0),
  look:kf(t,[[0,-.6],[B[1][0],-.78],[B[14][0],-.45]]),
  lookY:nervous?.18:.06,
  brow:nervous?.5:.2,
  sad:nervous?.45:.08,
  mouth:spk?talk(t,0,TOTAL_DUR):.16,
  blink:blinkAt(t,[4.1,10.8,14.2,62.4,127.5,130.4]),
  hands:{l:[-150,spk?lerp(195,165,Math.sin(t*3.5)*.5+.5):208],r:[142,210]},
  tuck:{l:spk}
 };
}

function meeraChar(t){
 const spk=isTalking(t,'af_heart');
 return {
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*2.4,
  look:-.75,lookY:.05,brow:.45,sad:.38,
  mouth:spk?talk(t,0,TOTAL_DUR):.15,
  blink:blinkAt(t,[37.0,39.5]),
  hands:{l:[-145,spk?lerp(188,162,Math.sin(t*3.6)*.5+.5):205],r:[142,210]},
  tuck:{l:spk}
 };
}

const CLUE_SPECS={
 2:{img:'cups',style:'polaroid',badge:'EVIDENCE #01',cap:'STUDY DESK — TWO CUPS',ts:'',focus:[0.50,0.52],r:112,b0:2,b1:3,banner:'SPOT THE DETAIL'},
 4:{img:'keycard',style:'polaroid',badge:'EVIDENCE #02',cap:'SNAPPED CARD & INSIDE DEADBOLT',ts:'',focus:[0.68,0.50],r:118,b0:5,b1:6,banner:'LOCK CHECK'},
 6:{img:'umbrella',style:'polaroid',badge:'EVIDENCE #03',cap:'UMBRELLA & SHOES — BONE DRY',ts:'',focus:[0.31,0.50],r:116,b0:8,b1:9,banner:'SPOT THE CONTRADICTION'},
 7:{img:'windshield',style:'polaroid',badge:'EVIDENCE #04',cap:'SEDAN WINDSHIELD — DRY DUST',ts:'',focus:[0.56,0.58],r:122,b0:10,b1:11,banner:'SPOT THE LIE'},
 8:{img:'watch',style:'polaroid',badge:'EVIDENCE #05',cap:'UNDER SOFA — STOPPED AT 11:40',ts:'',focus:[0.50,0.50],r:118,b0:12,b1:13,banner:'CHECK THE HANDS'},
 10:{img:'cctv',style:'cctv',badge:'CCTV CAM 04',cap:'BASEMENT GARAGE — TRUNK AJAR',ts:'23:54:12',focus:[0.45,0.69],r:112,b0:15,b1:16,banner:'SPOT THE FINAL PROOF BEFORE TIME RUNS OUT'}
};

FILM={
 dur:TOTAL_DUR,
 cuts:CUTF,
 fadeIn:.5,
 fadeOut:.7,
 ready(){
  return preloadClues({
   cups:'assets/clues/clue_01_cups.jpg',
   keycard:'assets/clues/clue_02_keycard.jpg',
   umbrella:'assets/clues/clue_03_umbrella.jpg',
   windshield:'assets/clues/clue_04_windshield.jpg',
   watch:'assets/clues/clue_05_watch.jpg',
   cctv:'assets/clues/clue_06_cctv_trunk.jpg'
  });
 },
 cam(s,u,t){
  const isClue=!!CLUE_SPECS[s];
  if(isClue)return {x:960,y:540,z:lerp(1.0,1.03,u),b:[16,12,0]};
  return [
   {x:960,y:545,z:lerp(.98,1.04,ease(u)),b:[2,.4,0]},              // 0: wide hook
   {x:lerp(1245,1225,ease(u)),y:525,z:lerp(1.65,1.78,ease(u)),b:[10,3,0]}, // 1: Dev CU
   null,
   {x:lerp(1245,1225,ease(u)),y:525,z:lerp(1.65,1.78,ease(u)),b:[10,3,0]}, // 3: Meera CU
   null,
   {x:960,y:545,z:lerp(1.02,.98,ease(u)),b:[2,.4,0]},              // 5: wide pivot
   null,null,null,
   {x:lerp(1235,1220,ease(u)),y:515,z:lerp(1.85,2.05,ease(u)),b:[12,4,0]}, // 9: Dev panic
   null,
   {x:lerp(685,670,ease(u)),y:515,z:lerp(1.85,2.05,ease(u)),b:[12,4,0]}    // 11: Detective verdict
  ][s];
 },
 draw(t,cam,s,u){
  const isClue=!!CLUE_SPECS[s];
  const st=isClue?CUT_T[s]:t;
  const bg=layer('bg',cam);
  drawRoom(bg,true,st,st*.4);

  const act=layer('act',cam);
  actor(act,'detective',STRANGER,detective(st),cam,'rgba(255,186,150,1)',1);
  const useMeera=(s===3||s===4);
  if(useMeera){
   actor(act,'meera',WOMAN,meeraChar(st),cam);
  }else{
   actor(act,'dev',FRIEND,devChar(st),cam);
  }

  const fg=layer('fg',cam);
  drawRoomTable(fg);
  comp([['bg',cam.b[0]],['act',isClue?12:0],['fg',cam.b[1]]]);

  const spec=CLUE_SPECS[s];
  if(spec){
   const tEnter=B[spec.b0][0];
   const tPause0=B[spec.b0][1];
   const tRev=B[spec.b1][0];
   const slide=seg(t,tEnter,tEnter+.35);
   const flash=1-seg(t,tEnter,tEnter+.16);
   const inPause=t>tPause0&&t<tRev;
   const inRev=t>=tRev;
   const zIdle=lerp(1.0,1.06,seg(t,tEnter,tRev));
   const zRev=lerp(1.06,1.42,ease(seg(t,tRev,tRev+1.0)));
   const zoom=inRev?zRev:zIdle;
   const ring=inRev?ease(seg(t,tRev+.25,tRev+1.1)):0;

   drawEvidenceCard(ctx,CLUES[spec.img],{
    cy:H*.47,cardW:W*.46,style:spec.style,
    badge:inRev?'CLUE EXPOSED':spec.badge,
    caption:spec.cap,timestamp:spec.ts,
    slide,tilt:spec.style==='cctv'?0:-.016,
    zoom,focus:spec.focus,ring,ringRadius:spec.r,flash
   });

   if(inPause){
    const pu=seg(t,tPause0,tRev);
    drawBanner(ctx,spec.banner,{y:92,progress:pu,accent:'#F6B73C',alpha:1});
   }else if(inRev){
    drawBanner(ctx,spec.cap,{y:82,accent:'#FF3B30',alpha:ease(seg(t,tRev,tRev+.35))});
   }
  }

  // Speaker badge + Synced bottom captions during narration (hidden during puzzle pauses)
  const ln=getActiveLine(t,VO_AT);
  if(ln){
   let spk='DETECTIVE',col='#F6B73C';
   if(ln.voice==='bm_george'){spk='DEV';col='#F6B73C';}
   else if(ln.voice==='af_heart'){spk='MEERA';col='#2DB2AE';}
   if(spk!=='DETECTIVE')drawSpeakerBadge(ctx,spk,col);
   drawSubtitle(ctx,ln.text,{speaker:spk,accent:col});
  }
 }
};

// Audio event timeline synced directly to VO_LINES beat transitions
for(const sIdx of Object.keys(CLUE_SPECS)){
 const sp=CLUE_SPECS[sIdx];
 const tEnter=B[sp.b0][0],tPause0=B[sp.b0][1],tRev=B[sp.b1][0];
 say(tEnter,'click');
 say(tRev,'reveal');
 const pauseDur=tRev-tPause0;
 const nTicks=Math.floor(pauseDur);
 for(let k=0;k<nTicks;k++)say(tPause0+k+.15,'tick');
}

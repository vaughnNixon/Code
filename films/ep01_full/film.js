// EPISODE 01: THE 11:40 TICKET (16:9 Full Case, 30 fps)
// Distinct Character Rigs + 5 Expression Presets + 2-3s Shot/Reverse-Shot + Continuous Drift/Pan
const DET_X=670,SUSP_X=1250,SEAT_Y=560,VO_AT=0.5;
const LINES=window.VO_LINES||[];

function beatWin(b,fbStart,fbEnd){
 const rows=LINES.filter(l=>l.beat===b);
 if(!rows.length)return [fbStart,fbEnd];
 return [rows[0].start+VO_AT,rows[rows.length-1].end+VO_AT];
}
function lineStart(b,idx,fb){
 const rows=LINES.filter(l=>l.beat===b);
 return rows.length>idx?(rows[idx].start+VO_AT):fb;
}

const B=[
 beatWin(0,0.5,11.0),   // 0: Cafe opener (Cole)
 beatWin(1,12.0,26.0),  // 1: Interrogation intro (Cole + Oliver)
 beatWin(2,27.0,33.5),  // 2: Clue 1 Story (Cups)
 beatWin(3,36.0,44.0),  // 3: [pause 2.4] Clue 1 Logic
 beatWin(4,45.0,61.0),  // 4: Claire interrogation (Claire + Cole)
 beatWin(5,62.0,71.0),  // 5: Clue 2 Reveal (Keycard + Deadbolt)
 beatWin(6,72.0,83.0),  // 6: Pivot back to Oliver (Cole + Oliver)
 beatWin(7,84.0,90.0),  // 7: Clue 3 Story (Umbrella)
 beatWin(8,93.0,102.0), // 8: [pause 3.0] Clue 3 Logic
 beatWin(9,103.0,115.0),// 9: Oliver excuse + Clue 4 Story (Windshield)
 beatWin(10,118.0,128.0),//10: [pause 3.0] Clue 4 Logic
 beatWin(11,129.0,134.0),//11: Clue 5 Story (Watch)
 beatWin(12,137.0,147.0),//12: [pause 3.0] Clue 5 Logic
 beatWin(13,148.0,157.0),//13: Oliver panic + Cole trap
 beatWin(14,158.0,165.0),//14: Clue 6 Story (CCTV Trunk)
 beatWin(15,168.5,184.0),//15: [pause 3.5] Clue 6 Reveal
 beatWin(16,185.0,191.0) //16: Closing line (Cole)
];

// Shot / Reverse-Shot split points inside interrogation beats (every ~2.5-3.5s)
const T_B1_OLIVER=lineStart(1,1,B[1][0]+2.2);
const T_B1_COLE2=lineStart(1,5,B[1][1]-3.2);
const T_B4_COLE=lineStart(4,2,B[4][0]+3.8);
const T_B4_CLAIRE2=lineStart(4,4,B[4][0]+8.2);
const T_B6_OLIVER=lineStart(6,2,B[6][0]+3.0);
const T_B6_COLE2=lineStart(6,4,B[6][1]-1.5);
const T_B9_COLE=lineStart(9,2,B[9][0]+5.2);
const T_B13_COLE=lineStart(13,3,B[13][1]-2.4);

const DUR_FRAMES=Math.ceil((B[16][1]+1.8)*30);
const TOTAL_DUR=DUR_FRAMES/30;

// Shots (25 shots total with rapid 2-3s Shot/Reverse-Shot during questioning):
// 0: Cafe opener [0..B[1][0]]
// 1: Interrogation Wide [B[1][0]..T_B1_OLIVER]
// 2: Oliver CU [T_B1_OLIVER..T_B1_COLE2]
// 3: Cole CU [T_B1_COLE2..B[2][0]]
// 4: Clue 1 (Cups) [B[2][0]..B[4][0]]
// 5: Claire CU (stressed) [B[4][0]..T_B4_COLE]
// 6: Cole CU (pressing) [T_B4_COLE..T_B4_CLAIRE2]
// 7: Claire CU (defensive) [T_B4_CLAIRE2..B[5][0]]
// 8: Clue 2 (Keycard & Deadbolt) [B[5][0]..B[6][0]]
// 9: Wide pivot [B[6][0]..T_B6_OLIVER]
// 10: Oliver CU (fake calm) [T_B6_OLIVER..T_B6_COLE2]
// 11: Cole CU ("Oh, I did.") [T_B6_COLE2..B[7][0]]
// 12: Clue 3 (Umbrella) [B[7][0]..B[9][0]]
// 13: Oliver CU (cracking -> tense_sweat) [B[9][0]..T_B9_COLE]
// 14: Clue 4 (Windshield) [T_B9_COLE..B[11][0]]
// 15: Clue 5 (11:40 Watch) [B[11][0]..B[13][0]]
// 16: Oliver tight CU (shocked/sweat) [B[13][0]..T_B13_COLE]
// 17: Cole CU (smug_reveal 1.15x punch) [T_B13_COLE..B[14][0]]
// 18: Clue 6 (Garage CCTV) [B[14][0]..B[16][0]]
// 19: Cole closing verdict (smug_reveal) [B[16][0]..TOTAL_DUR]
const CUT_T=[
 0,
 B[1][0], T_B1_OLIVER, T_B1_COLE2,
 B[2][0],
 B[4][0], T_B4_COLE, T_B4_CLAIRE2,
 B[5][0],
 B[6][0], T_B6_OLIVER, T_B6_COLE2,
 B[7][0],
 B[9][0], T_B9_COLE,
 B[11][0],
 B[13][0], T_B13_COLE,
 B[14][0],
 B[16][0],
 TOTAL_DUR
];
const CUTF=CUT_T.map((t,i)=>i===CUT_T.length-1?DUR_FRAMES:Math.round(t*30));

function activeSpeakerLine(t){
 for(const l of LINES)if(t>=l.start+VO_AT&&t<=l.end+VO_AT)return l;
 return null;
}
function isTalking(t,voiceId){
 const l=activeSpeakerLine(t);
 return !!(l&&l.voice===voiceId);
}

const CAFE_SEAT=[440,600],CAFE_CUP=[596,830];
const cafeSip=t=>ease(seg(t,0.8,1.4))*(1-ease(seg(t,3.4,4.0)));
const cafeCupAt=t=>{const s=cafeSip(t);return [lerp(CAFE_CUP[0],CAFE_SEAT[0]+90,s),lerp(CAFE_CUP[1],CAFE_SEAT[1]-26,s)]};

function cafeCole(t){
 const s=cafeSip(t),c=cafeCupAt(t);
 const spk=isTalking(t,'am_onyx');
 let p={
  x:CAFE_SEAT[0],y:CAFE_SEAT[1],s:.86,face:1,noLegs:true,breath:t*2.0,
  hat:true,glasses:true,
  look:kf(t,[[0,.5],[3.5,.5],[4.2,.8]]),lookY:kf(t,[[0,.35],[4.2,.1]]),
  tilt:lerp(.03,-.10,s),blink:blinkAt(t,[2.1,6.8]),hands:{},tuck:{r:s>.3}
 };
 p.hands.r=[(c[0]-12-p.x)/p.s,(c[1]-lerp(52,40,s)-p.y)/p.s];
 return applyExpr(p,'neutral_cold',t,spk,11);
}

function detective(t,s){
 const spk=isTalking(t,'am_onyx');
 const expr=(s===17||s===19)?'smug_reveal':'neutral_cold';
 const p={
  x:DET_X,y:SEAT_Y,s:1,face:1,noLegs:true,breath:t*2.0,
  hat:true,glasses:true,
  look:kf(t,[[0,.68],[B[1][0],.82],[B[16][0],.86]]),
  lookY:.06,
  blink:blinkAt(t,[15.1,48.2,75.4,132.0,152.2,187.0]),
  tilt:expr==='smug_reveal'?-0.04:0.01,
  hands:{l:[-145,210],r:[145,spk?lerp(205,180,Math.sin(t*3)*.5+.5):208]}
 };
 return applyExpr(p,expr,t,spk,11);
}

function oliverChar(t,s){
 const spk=isTalking(t,'bm_george');
 let expr='fake_calm';
 if(s===16)expr='shocked';
 else if(t>=B[9][0])expr='tense_sweat';
 const p={
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*(expr==='fake_calm'?2.0:3.2),
  look:kf(t,[[0,-.62],[B[1][0],-.78],[B[13][0],-.45]]),
  lookY:expr==='tense_sweat'?.16:.06,
  blink:blinkAt(t,[16.8,21.2,79.4,106.5,150.5,154.4]),
  hands:{l:[-150,spk?lerp(195,165,Math.sin(t*3.5)*.5+.5):208],r:[142,210]},
  tuck:{l:spk}
 };
 return applyExpr(p,expr,t,spk,11.5);
}

function claireChar(t){
 const spk=isTalking(t,'af_heart');
 const p={
  x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*2.8,
  look:-.72,lookY:.08,
  blink:blinkAt(t,[47.0,53.5]),
  hands:{l:[-145,spk?lerp(188,162,Math.sin(t*3.6)*.5+.5):205],r:[142,210]},
  tuck:{l:spk}
 };
 return applyExpr(p,'tense_sweat',t,spk,12);
}

const CLUE_SPECS={
 4:{img:'cups',style:'polaroid',badge:'EVIDENCE #01',cap:'STUDY DESK — TWO CUPS',ts:'',focus:[0.50,0.52],r:112,tEnter:B[2][0],tPause0:B[2][1],tRev:B[3][0],banner:'LOOK CLOSER',revBanner:'TWO MIDNIGHT ESPRESSOS'},
 8:{img:'keycard',style:'polaroid',badge:'EVIDENCE #02',cap:'KEYCARD & INSIDE DEADBOLT',ts:'',focus:[0.68,0.50],r:118,tEnter:B[5][0],tPause0:B[5][0]+2.2,tRev:B[5][0]+2.2,banner:'CHECK THE LOCK',revBanner:'LOCKS ONLY FROM INSIDE'},
 12:{img:'umbrella',style:'polaroid',badge:'EVIDENCE #03',cap:'UMBRELLA & SHOES — BONE DRY',ts:'',focus:[0.31,0.50],r:116,tEnter:B[7][0],tPause0:B[7][1],tRev:B[8][0],banner:'SPOT THE LIE',revBanner:'BONE DRY AFTER A STORM?'},
 14:{img:'windshield',style:'polaroid',badge:'EVIDENCE #04',cap:'WINDSHIELD — DRY DUST',ts:'',focus:[0.56,0.58],r:122,tEnter:T_B9_COLE,tPause0:B[9][1],tRev:B[10][0],banner:"WHAT'S WRONG HERE?",revBanner:'WIPERS NEVER MOVED'},
 15:{img:'watch',style:'polaroid',badge:'EVIDENCE #05',cap:'UNDER SOFA — STOPPED AT 11:40',ts:'',focus:[0.50,0.50],r:118,tEnter:B[11][0],tPause0:B[11][1],tRev:B[12][0],banner:'CHECK THE HANDS',revBanner:'STOPPED AT 11:40 PM'},
 18:{img:'cctv',style:'cctv',badge:'CCTV CAM 04',cap:'GARAGE — TRUNK AJAR',ts:'23:54:12',focus:[0.45,0.69],r:112,tEnter:B[14][0],tPause0:B[14][1],tRev:B[15][0],banner:'SPOT WHAT HE MISSED BEFORE TIME RUNS OUT',revBanner:'SOAKED RAINCOAT & DRIPPING PUDDLE'}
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
  if(s===0)return {x:lerp(820,760,ease(u)),y:600,z:lerp(.84,.94,ease(u)),b:[4,.8,0]};
  if(CLUE_SPECS[s])return {x:lerp(950,970,u),y:540,z:lerp(1.0,1.05,u),b:[16,12,0]};
  return {
   1:{x:960,y:545,z:lerp(.98,1.04,ease(u)),b:[2,.4,0]},             // Wide 2-shot
   2:{x:lerp(1245,1228,ease(u)),y:515,z:lerp(1.82,1.94,ease(u)),b:[11,3,0]}, // Oliver CU ~1.9x
   3:{x:lerp(680,668,ease(u)),y:515,z:lerp(1.68,1.76,ease(u)),b:[11,3,0]},   // Cole CU ~1.7x
   5:{x:lerp(1245,1228,ease(u)),y:515,z:lerp(1.85,1.96,ease(u)),b:[11,3,0]}, // Claire CU ~1.9x
   6:{x:lerp(680,668,ease(u)),y:515,z:lerp(1.68,1.76,ease(u)),b:[11,3,0]},   // Cole CU ~1.7x
   7:{x:lerp(1242,1225,ease(u)),y:515,z:lerp(1.88,1.98,ease(u)),b:[11,3,0]}, // Claire defensive ~1.9x
   9:{x:960,y:545,z:lerp(1.02,.98,ease(u)),b:[2,.4,0]},             // Wide pivot
   10:{x:lerp(1245,1228,ease(u)),y:515,z:lerp(1.85,1.94,ease(u)),b:[11,3,0]},// Oliver fake_calm ~1.9x
   11:{x:lerp(680,668,ease(u)),y:515,z:lerp(1.68,1.78,ease(u)),b:[11,3,0]},  // Cole "Oh, I did." ~1.7x
   13:{x:lerp(1245,1228,ease(u)),y:515,z:lerp(1.88,1.98,ease(u)),b:[11,3,0]},// Oliver tense_sweat ~1.9x
   16:{x:lerp(1238,1222,ease(u)),y:512,z:lerp(1.90,2.04,ease(u)),b:[12,4,0]},// Oliver shocked ~1.95x
   17:{x:lerp(680,666,ease(u)),y:512,z:lerp(1.72,1.98,ease(u)),b:[12,4,0]},  // Cole smug_reveal punch-in 1.15x
   19:{x:lerp(680,665,ease(u)),y:512,z:lerp(1.75,2.02,ease(u)),b:[12,4,0]}   // Cole closing smug_reveal 1.15x
  }[s];
 },
 draw(t,cam,s,u){
  if(s===0){
   const cw=cafeCupAt(t),sp=cafeSip(t);
   let x=layer('out',cam,.6);cafeOutside(x);camT(x,cam,1);cafeRain(x,t);
   x=layer('wall',cam);cafeWall(x);cafeFloor(x);
   const a=layer('act',cam);for(const lx of [300,860,1500,1950])pendant(a,lx,t,.1);
   const h=layer('hero',cam),hp=actor(h,'cole',DETECTIVE,cafeCole(t),cam);
   const f=layer('fg',cam);sideTable(f,340,900,830);saucer(f,CAFE_CUP[0],CAFE_CUP[1],.86);
   drawCup(f,cw[0],cw[1],.86,lerp(0,-.42,sp));
   cupGrip(f,cw[0]-10+6*sp,cw[1]-lerp(26,28,sp),lerp(0,-.42,sp),DETECTIVE,.86);
   contact('hand-cup',h2w(hp,'r'),[cw[0]-12,cw[1]-lerp(52,40,sp)]);
   comp([['out',cam.b[0]],['wall',cam.b[1]],['act',cam.b[1]*.45],['hero',0],['fg',cam.b[2]]]);
  }else{
   const isClue=!!CLUE_SPECS[s];
   const st=isClue?CUT_T[s]:t;
   const bg=layer('bg',cam);drawRoom(bg,true,st,st*.4);
   const act=layer('act',cam);
   actor(act,'cole',DETECTIVE,detective(st,s),cam,'rgba(255,186,150,1)',1);
   if(s>=5&&s<=8){
    actor(act,'claire',CLAIRE,claireChar(st),cam);
   }else{
    actor(act,'oliver',OLIVER,oliverChar(st,s),cam);
   }
   const fg=layer('fg',cam);drawRoomTable(fg);
   comp([['bg',cam.b[0]],['act',isClue?12:0],['fg',cam.b[1]]]);

   const spec=CLUE_SPECS[s];
   if(spec){
    const slide=seg(t,spec.tEnter,spec.tEnter+.35);
    const flash=1-seg(t,spec.tEnter,spec.tEnter+.16);
    const inPause=t>spec.tPause0&&t<spec.tRev;
    const inRev=t>=spec.tRev;
    const zDrift=lerp(1.0,1.08,seg(t,spec.tEnter,spec.tRev));
    const zRev=lerp(1.08,1.42,ease(seg(t,spec.tRev,spec.tRev+1.0)));
    const zoom=inRev?zRev:zDrift;
    const panX=inRev?0:Math.sin((t-spec.tEnter)*0.9)*14;
    const panY=inRev?0:Math.cos((t-spec.tEnter)*0.7)*8;
    const ring=inRev?ease(seg(t,spec.tRev+.2,spec.tRev+1.0)):0;

    drawEvidenceCard(ctx,CLUES[spec.img],{
     cy:H*.51,cardW:W*.43,style:spec.style,
     badge:inRev?'CLUE EXPOSED':spec.badge,
     caption:spec.cap,timestamp:spec.ts,
     slide,tilt:spec.style==='cctv'?0:-.016,
     zoom,focus:spec.focus,ring,ringRadius:spec.r,flash,panX,panY
    });

    if(inPause){
     drawBanner(ctx,spec.banner,{y:82,progress:seg(t,spec.tPause0,spec.tRev),accent:'#F6B73C',alpha:1});
    }else if(inRev){
     drawBanner(ctx,spec.revBanner,{y:76,accent:'#FF3B30',alpha:ease(seg(t,spec.tRev,spec.tRev+.35))});
    }
   }
  }

  const ln=activeSpeakerLine(t);
  if(ln){
   let spk='COLE',col='#F6B73C';
   if(ln.voice==='bm_george'){spk='OLIVER';col='#D96B27';}
   else if(ln.voice==='af_heart'){spk='CLAIRE';col='#2DB2AE';}
   if(spk!=='COLE')drawSpeakerBadge(ctx,spk,col);
   drawSubtitle(ctx,ln.text,{speaker:spk,accent:col});
  }
 }
};

for(const sIdx of Object.keys(CLUE_SPECS)){
 const sp=CLUE_SPECS[sIdx];
 say(sp.tEnter,'click');
 say(sp.tRev,'reveal');
 const pauseDur=sp.tRev-sp.tPause0;
 for(let k=0;k<Math.floor(pauseDur);k++)say(sp.tPause0+k+.15,'tick');
}
say(0.1,'rain');
say(CUT_T[1],'rain_end');

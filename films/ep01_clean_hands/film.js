// EPISODE 01 (SERIES PREMIERE): CLEAN HANDS — CBI: MAJOR CRIMES (16:9, 30 fps)
// Features: 0-3s + 3-7s hooks, CBI Major Crimes full-body team (Cole, Vance, Hayes),
// open-leg interrogation room, bold 1.72x+ evidence zooms + cardScale pop, 6 fair-play clues.

const VO_AT=0.4;
const LINES=window.VO_LINES||[];

function lineStart(i,fb){return LINES.length>i?(LINES[i].start+VO_AT):fb;}
function lineEnd(i,fb){return LINES.length>i?(LINES[i].end+VO_AT):fb;}
const TOTAL_VO_END=LINES.length?(LINES[LINES.length-1].end+VO_AT):296.0;

// Enforce strictly increasing cut timestamps cleanly against any TTS rhythm variation
const RAW_CUTS=[
 0,                        //  0: 0-3s Hook — Locked Surgical Suite 4
 lineStart(3,4.8),         //  1: 3-7s Escalation Hook — $40M motive tease
 lineStart(5,11.2),        //  2: CBI Office Wide (Vance & Hayes + Cole full-body walk-in)
 lineStart(7,17.0),        //  3: Vance CU (suicide theory)
 lineStart(9,23.5),        //  4: Hayes CU ($40M buyout report)
 lineStart(11,29.5),       //  5: Cole CU ("surgeons don't stage...")
 lineStart(13,34.5),       //  6: Clue 1 (Steel Tray + 3.5s Pause + 1.72x Reveal)
 lineStart(23,58.0),       //  7: CBI Office 2-Shot (Nora locker hit)
 lineStart(27,66.0),       //  8: Interrogation Wide Open-Table (Vance fast press vs Nora)
 lineStart(29,72.0),       //  9: Nora Tight CU (panicked_sweat + temple sweat drop)
 lineStart(31,79.0),       // 10: Vance Pressing CU ("explain two missing bottles")
 lineStart(32,84.0),       // 11: Clue 2 (Nora's Med Drawer + 3.5s Pause + Reveal)
 lineStart(38,101.0),      // 12: Interrogation Reverse (Cole clears murder charge)
 lineStart(42,107.0),      // 13: CBI Office (Hayes clears badge, Cole calls partner)
 lineStart(46,115.0),      // 14: Clue 3 ($40M Audit Desk + 3.5s Pause + Reveal)
 lineStart(50,132.0),      // 15: CBI Office Full-Body 3-Agent Shot ("watch his cadence")
 lineStart(54,142.0),      // 16: Interrogation Wide (Thorne burgundy wingtips visible!)
 lineStart(57,151.0),      // 17: Cole CU ("long drive back")
 lineStart(58,155.5),      // 18: Thorne Tight CU (fake_calm -> Cole asks about CCTV)
 lineStart(62,164.0),      // 19: Clue 4 (East Wing CCTV 01:42 + 3.5s Pause + Reveal)
 lineStart(65,180.0),      // 20: Thorne CU (fake_calm smooth shrug)
 lineStart(67,187.0),      // 21: Cole & Vance 2-Shot (Silent Rope — let him talk)
 lineStart(70,195.0),      // 22: Clue 5 (Biohazard Bin Size 8.0 vs 6.5 + Reveal)
 lineStart(75,213.0),      // 23: Thorne Tight CU (fake_calm blames afternoon shift)
 lineStart(78,221.0),      // 24: Interrogation Wide (Cole locks Thorne into the excuse)
 lineStart(81,229.0),      // 25: Cole CU (neutral_cold -> knowing_smirk)
 lineStart(84,237.0),      // 26: CBI Office Quick Cut (Hayes pulls 9:15 PM sanitation sheet)
 lineStart(86,243.0),      // 27: Clue 6 (Threshold Wax Seal & Burgundy Scuff + Reveal)
 lineStart(94,268.0),      // 28: Thorne Tight CU (shocked -> panicked_sweat)
 lineStart(95,273.0),      // 29: Cole 1.15x Punch-In CU (knowing_smirk final takedown)
 lineStart(96,282.0),      // 30: Interrogation Wide (Vance "Bag those wingtips, Hayes")
 lineStart(98,288.0)       // 31: CBI Office Dawn Finale (Full-body 3-agent close)
];
const CUT_T=[];
for(let i=0;i<RAW_CUTS.length;i++){
 const prev=i>0?CUT_T[i-1]+0.4:0;
 CUT_T.push(i===0?0:Math.max(prev,RAW_CUTS[i]));
}
const TOTAL_DUR=Math.max(CUT_T[CUT_T.length-1]+2.5,TOTAL_VO_END+1.8);
const CUTF=[...CUT_T.map(t=>Math.round(t*30)),Math.round(TOTAL_DUR*30)];

// ===== DISTINCT ZERO-CLONE CAST =====
const COLE=DETECTIVE;
const VANCE={
 skin:'#E7C4A2',cloth:'#1E2B45',hood:'#121B2E',hand:'#E7C4A2',
 face:'#141724',leg:'#182032',shoe:'#10131C',finger:'#141724',
 jaw:'square',hairStyle:'short',hair:'#343946',blazer:true,eyeW:7.5,eyeH:12,browW:8
};
const HAYES={
 skin:'#F0CFB6',cloth:'#384E68',hood:'#24354B',hand:'#F0CFB6',
 face:INK,leg:'#22293A',shoe:'#141720',finger:INK,
 jaw:'soft',hairStyle:'long',hair:'#5C2B25',blazer:true,lashes:true,eyeW:7.5,eyeH:14,browW:5.5
};
const NORA={
 skin:'#F4D7C0',cloth:'#2A7B88',hood:'#1B5761',hand:'#F4D7C0',
 face:INK,leg:'#264652',shoe:'#D8DDE4',finger:INK,
 jaw:'soft',hairStyle:'long',hair:'#462F29',lashes:true,eyeW:8,eyeH:15,browW:5.5
};
const THORNE={
 skin:'#EAD1BA',cloth:'#2F283D',hood:'#1E1929',hand:'#EAD1BA',
 face:'#181522',leg:'#221F2D',shoe:'#6B1826',finger:'#181522',
 jaw:'angular',hairStyle:'parted',hair:'#7A808D',blazer:true,eyeW:6.5,eyeH:11,browW:6.5
};

// Full-body CBI walk-in for Cole during Beat 1
const COLE_WALK=makeWalk({
 pts:[[340,900],[690,900]],
 t0:CUT_T[2],t1:CUT_T[2]+2.8,steps:6,s:0.72
});

const CLUE_SPECS={
 6:{img:'tray',style:'polaroid',badge:'EVIDENCE #01',cap:'SUITE 4 — INSTRUMENT TRAY',ts:'',
    focus:[0.43,0.51],r:132,tEnter:CUT_T[6],tPause0:Math.max(CUT_T[6]+1.2,lineEnd(15,38.0)),
    tRev:Math.max(CUT_T[6]+2.5,lineStart(16,42.0)),
    banner:'SPOT WHAT DOES NOT FIT A PANIC',revBanner:'ALIGNED VIALS & RECAPPED NEEDLE'},
 11:{img:'locker',style:'polaroid',badge:'EVIDENCE #02',cap:'3RD FLOOR — MED DRAWER',ts:'',
     focus:[0.64,0.38],r:122,tEnter:CUT_T[11],tPause0:Math.max(CUT_T[11]+1.2,lineEnd(34,88.0)),
     tRev:Math.max(CUT_T[11]+2.5,lineStart(35,92.0)),
     banner:'CHECK BOTH SLOTS & PAPERWORK',revBanner:'MIDAZOLAM SEDATIVES — NOT POTASSIUM'},
 14:{img:'audit',style:'polaroid',badge:'EVIDENCE #03',cap:"MERCER'S DESK — 01:00 AM",ts:'',
     focus:[0.61,0.54],r:132,tEnter:CUT_T[14],tPause0:Math.max(CUT_T[14]+1.2,lineEnd(46,119.0)),
     tRev:Math.max(CUT_T[14]+2.5,lineStart(47,123.0)),
     banner:'WHO HAD $40M AT STAKE?',revBanner:'$40M BUYOUT DIES AT 8:00 AM'},
 19:{img:'cctv',style:'cctv',badge:'CCTV CAM 07',cap:'EAST WING FREIGHT ELEVATOR',ts:'01:42:18',
     focus:[0.39,0.89],r:112,tEnter:CUT_T[19],tPause0:Math.max(CUT_T[19]+1.2,lineEnd(63,169.0)),
     tRev:Math.max(CUT_T[19]+2.5,lineStart(64,173.0)),
     banner:'LOOK CLOSELY NEAR HIS HEELS',revBanner:'TORN BOOTIE — BURGUNDY WINGTIP'},
 22:{img:'gloves',style:'polaroid',badge:'EVIDENCE #05',cap:'SUITE 4 — BIOHAZARD BIN',ts:'',
     focus:[0.68,0.50],r:138,tEnter:CUT_T[22],tPause0:Math.max(CUT_T[22]+1.2,lineEnd(72,200.0)),
     tRev:Math.max(CUT_T[22]+2.5,lineStart(73,204.0)),
     banner:'COMPARE BOTH GLOVE SIZES',revBanner:'SIZE 8.0 IN BIN VS MERCER 6.5'},
 27:{img:'scuff',style:'polaroid',badge:'EVIDENCE #06',cap:'SUITE 4 — DOORWAY THRESHOLD',ts:'',
     focus:[0.45,0.63],r:128,tEnter:CUT_T[27],tPause0:Math.max(CUT_T[27]+1.2,lineEnd(87,248.0)),
     tRev:Math.max(CUT_T[27]+2.5,lineStart(88,252.0)),
     banner:'CHECK THE FLOOR BELOW THE SEAL',revBanner:'9:15 PM SEAL BROKEN — BURGUNDY SCUFF'}
};

function activeLine(t){
 for(const l of LINES)if(t>=l.start+VO_AT&&t<=l.end+VO_AT)return l;
 return null;
}

// Standing CBI character helper (head-to-toe with full legs visible on y=900 floor)
function standChar(xPos,sScale,face,expr,t,voiceTag,opts={}){
 const ln=activeLine(t);
 const isTalking=!!(ln&&ln.voice===voiceTag);
 const p={
  x:xPos,y:standY(900,sScale),s:sScale,face,time:t,
  breath:t*2.1+(opts.ph||0),blink:blinkAt(t,opts.blinks||[4.2,9.8,15.5,22.0,31.2]),
  tilt:opts.tilt||0,look:opts.look||0,hat:!!opts.hat,glasses:!!opts.glasses,
  hands:opts.hands||{l:[-92,232],r:[92,232]},
  tuck:opts.tuck||{l:false,r:false}
 };
 return applyExpr(p,expr,t,isTalking,11.5);
}

// Seated Interrogation character helper (feet cleanly grounded under open glass table)
function seatChar(xPos,face,expr,t,voiceTag,opts={}){
 const ln=activeLine(t);
 const isTalking=!!(ln&&ln.voice===voiceTag);
 const p={
  x:xPos,y:532,s:0.80,face,time:t,
  breath:t*1.9+(opts.ph||0),blink:blinkAt(t,opts.blinks||[3.6,8.9,14.4,20.5,29.1]),
  tilt:opts.tilt||0,look:opts.look||0,hat:!!opts.hat,glasses:!!opts.glasses,
  feet:{l:[-48,STANDY-52],r:[48,STANDY-52]},
  hands:opts.hands||{l:[-92,226],r:[92,226]}
 };
 return applyExpr(p,expr,t,isTalking,11.5);
}

function getExpr(t,s,who){
 if(who==='cole'){
  if(s===25||s===29||s===31)return 'knowing_smirk';
  return 'neutral_cold';
 }
 if(who==='vance'){
  if(s===21)return 'defensive_tense';
  return 'neutral_cold';
 }
 if(who==='hayes')return 'neutral_cold';
 if(who==='nora'){
  if(s===9||s===10)return t>CUT_T[9]+1.5?'panicked_sweat':'defensive_tense';
  if(s===12)return 'defensive_tense';
  return 'defensive_tense';
 }
 if(who==='thorne'){
  if(s===28)return t>CUT_T[28]+2.0?'panicked_sweat':'shocked';
  if(s===30)return 'panicked_sweat';
  return 'fake_calm';
 }
 return 'neutral_cold';
}

function sceneType(s){
 if(s<=1)return 'or';
 if(s===2||s===3||s===4||s===5||s===7||s===13||s===15||s===26||s===31)return 'cbi';
 return 'int';
}

FILM={
 dur:TOTAL_DUR,
 cuts:CUTF,
 fadeIn:0.35,
 fadeOut:0.75,
 warm(t){return t>=CUT_T[31]?0.42:0;},
 ready(){
  return preloadClues({
   tray:'assets/clues/clue_01_tray_vials.jpg',
   locker:'assets/clues/clue_02_med_locker.jpg',
   audit:'assets/clues/clue_03_audit_desk.jpg',
   cctv:'assets/clues/clue_04_cctv_corridor.jpg',
   gloves:'assets/clues/clue_05_glove_bin.jpg',
   scuff:'assets/clues/clue_06_threshold_scuff.jpg'
  });
 },
 cam(s,u,t){
  if(s===0)return {x:lerp(960,940,ease(u)),y:540,z:lerp(1.0,1.16,ease(u)),b:[2,0.5,0]};
  if(s===1)return {x:lerp(920,980,ease(u)),y:510,z:lerp(1.18,1.38,ease(u)),b:[3,0.6,0]};
  if(CLUE_SPECS[s])return {x:lerp(948,972,u),y:540,z:lerp(1.0,1.06,u),b:[16,12,0]};

  return {
   2:{x:960,y:545,z:lerp(0.98,1.03,ease(u)),b:[2,0.4,0]},                       // CBI Wide full-body walk-in
   3:{x:lerp(965,952,ease(u)),y:485,z:lerp(1.72,1.82,ease(u)),b:[8,2,0]},        // Vance CU
   4:{x:lerp(1235,1220,ease(u)),y:490,z:lerp(1.72,1.82,ease(u)),b:[8,2,0]},      // Hayes CU
   5:{x:lerp(690,680,ease(u)),y:490,z:lerp(1.72,1.82,ease(u)),b:[8,2,0]},        // Cole CU
   7:{x:960,y:545,z:lerp(1.0,1.06,ease(u)),b:[2,0.4,0]},                         // CBI Office 2-Shot
   8:{x:960,y:555,z:lerp(0.98,1.04,ease(u)),b:[2,0.4,0]},                        // Interrogation Wide (legs visible)
   9:{x:lerp(1245,1230,ease(u)),y:495,z:lerp(1.88,2.00,ease(u)),b:[11,3,0]},     // Nora Tight CU (sweat)
   10:{x:lerp(680,668,ease(u)),y:495,z:lerp(1.72,1.80,ease(u)),b:[10,3,0]},      // Vance Press CU
   12:{x:lerp(680,668,ease(u)),y:495,z:lerp(1.72,1.80,ease(u)),b:[10,3,0]},      // Cole Clears Nora CU
   13:{x:1080,y:525,z:lerp(1.18,1.26,ease(u)),b:[4,1,0]},                       // CBI Office Hayes + Cole
   15:{x:960,y:545,z:lerp(0.98,1.04,ease(u)),b:[2,0.4,0]},                       // CBI Office Full-Body 3-Agent Shot
   16:{x:960,y:560,z:lerp(0.97,1.03,ease(u)),b:[2,0.4,0]},                       // Interrogation Wide (Thorne wingtips visible!)
   17:{x:lerp(680,668,ease(u)),y:495,z:lerp(1.72,1.80,ease(u)),b:[10,3,0]},      // Cole CU
   18:{x:lerp(1242,1230,ease(u)),y:495,z:lerp(1.82,1.92,ease(u)),b:[11,3,0]},     // Thorne CU (fake_calm)
   20:{x:lerp(1242,1230,ease(u)),y:495,z:lerp(1.82,1.92,ease(u)),b:[11,3,0]},     // Thorne CU (CCTV shrug)
   21:{x:lerp(720,690,ease(u)),y:500,z:lerp(1.45,1.55,ease(u)),b:[7,2,0]},        // Cole & Vance Silent Rope
   23:{x:lerp(1242,1230,ease(u)),y:495,z:lerp(1.82,1.92,ease(u)),b:[11,3,0]},     // Thorne CU (blames afternoon shift)
   24:{x:960,y:560,z:lerp(1.0,1.05,ease(u)),b:[2,0.4,0]},                        // Interrogation Wide (locked in)
   25:{x:lerp(680,666,ease(u)),y:495,z:lerp(1.72,1.84,ease(u)),b:[10,3,0]},      // Cole CU (knowing_smirk tease)
   26:{x:lerp(1210,1200,ease(u)),y:510,z:lerp(1.45,1.55,ease(u)),b:[6,2,0]},      // Hayes CU (sanitation sheet)
   28:{x:lerp(1240,1225,ease(u)),y:492,z:lerp(1.90,2.04,ease(u)),b:[12,3,0]},     // Thorne Tight CU (shocked->sweat)
   29:{x:lerp(680,664,ease(u)),y:492,z:lerp(1.76,2.02,ease(u)),b:[12,3,0]},      // Cole 1.15x Punch-In Smirk
   30:{x:960,y:560,z:lerp(0.98,1.04,ease(u)),b:[2,0.4,0]},                       // Interrogation Wide Takedown
   31:{x:960,y:545,z:lerp(0.98,1.10,ease(u)),b:[2,0.4,0]}                        // CBI Office Dawn Finale
  }[s];
 },
 draw(t,cam,s,u){
  const stype=sceneType(s);
  const spec=CLUE_SPECS[s];
  const st=spec?CUT_T[s]:t;

  if(stype==='or'){
   const bg=layer('bg',cam);
   drawSurgicalSuite(bg,t);
   comp([['bg',cam.b[0]]]);
   if(s===0){
    drawBanner(ctx,'SUITE 4  //  LOCKED FROM INSIDE',{y:86,accent:'#E4493F',alpha:ease(seg(t,0.1,0.45))});
   }else{
    drawBanner(ctx,'$40,000,000 MOTIVE  •  TWO SUSPECTS',{y:86,accent:'#F6B73C',alpha:ease(seg(t,CUT_T[1],CUT_T[1]+0.3))});
   }
  }else if(stype==='cbi'){
   const bg=layer('bg',cam);
   drawCbiOffice(bg,t);
   const act=layer('act',cam);
   if(s===2){
    const w=COLE_WALK.at(t);
    const cp=walkPose({
     x:w.c[0],y:standY(w.c[1],w.s),s:w.s,face:1,time:t,breath:t*2,
     blink:blinkAt(t,[3.1,8.5]),hat:true,glasses:true
    },w);
    const cpTalk=applyExpr(cp,'neutral_cold',t,activeLine(t)?.voice==='am_onyx');
    actor(act,'cole',COLE,cpTalk,cam);
    actor(act,'vance',VANCE,standChar(960,0.73,-1,'neutral_cold',t,'bm_george',{ph:1.1}),cam);
    actor(act,'hayes',HAYES,standChar(1220,0.71,-1,'neutral_cold',t,'af_bella',{ph:2.2}),cam);
   }else if(s===7){
    actor(act,'cole',COLE,standChar(740,0.73,1,'neutral_cold',t,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'vance',VANCE,standChar(1140,0.74,-1,'neutral_cold',t,'bm_george',{ph:1.2}),cam);
   }else if(s===13){
    actor(act,'cole',COLE,standChar(840,0.73,1,'neutral_cold',t,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'hayes',HAYES,standChar(1220,0.72,-1,'neutral_cold',t,'af_bella',{ph:1.8}),cam);
   }else if(s===26){
    actor(act,'cole',COLE,standChar(800,0.73,1,'knowing_smirk',t,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'hayes',HAYES,standChar(1210,0.72,-1,'neutral_cold',t,'af_bella',{ph:0.8}),cam);
   }else{
    actor(act,'cole',COLE,standChar(690,0.73,1,getExpr(t,s,'cole'),t,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'vance',VANCE,standChar(965,0.74,-1,getExpr(t,s,'vance'),t,'bm_george',{ph:1.1}),cam);
    actor(act,'hayes',HAYES,standChar(1235,0.71,-1,'neutral_cold',t,'af_bella',{ph:2.3}),cam);
   }
   comp([['bg',cam.b[0]],['act',0]]);
  }else{
   const isClue=!!spec;
   const bg=layer('bg',cam);
   drawInterrogationOpen(bg,st);
   const act=layer('act',cam);

   if(s>=8&&s<=12){
    actor(act,'vance',VANCE,seatChar(585,1,'neutral_cold',st,'bm_george',{ph:0.6}),cam);
    actor(act,'cole',COLE,seatChar(745,1,getExpr(st,s,'cole'),st,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'nora',NORA,seatChar(1245,-1,getExpr(st,s,'nora'),st,'af_heart',{ph:1.9,look:-0.12}),cam);
   }else if(s===21||s===25){
    actor(act,'vance',VANCE,seatChar(590,1,getExpr(st,s,'vance'),st,'bm_george',{ph:0.9}),cam);
    actor(act,'cole',COLE,seatChar(740,1,getExpr(st,s,'cole'),st,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'thorne',THORNE,seatChar(1245,-1,getExpr(st,s,'thorne'),st,'bm_fable',{ph:2.1}),cam);
   }else{
    actor(act,'cole',COLE,seatChar(680,1,getExpr(st,s,'cole'),st,'am_onyx',{hat:true,glasses:true}),cam);
    actor(act,'thorne',THORNE,seatChar(1245,-1,getExpr(st,s,'thorne'),st,'bm_fable',{ph:1.7}),cam);
   }

   const fg=layer('fg',cam);
   drawOpenInterrogationTable(fg);
   comp([['bg',cam.b[0]],['act',isClue?12:0],['fg',isClue?12:cam.b[1]]]);

   if(spec){
    const slide=seg(t,spec.tEnter,spec.tEnter+0.35);
    const flash=1-seg(t,spec.tEnter,spec.tEnter+0.16);
    const inPause=t>spec.tPause0&&t<spec.tRev;
    const inRev=t>=spec.tRev;
    // Fixed: start pre-zoomed >=1.08 so panX/panY visually glide across Clean + Pause,
    // then push decisively to 1.74x + 1.12x whole-card pop on Clue Reveal!
    const zDrift=lerp(1.08,1.24,seg(t,spec.tEnter,spec.tRev));
    const zRev=lerp(1.24,1.74,ease(seg(t,spec.tRev,spec.tRev+1.1)));
    const zoom=inRev?zRev:zDrift;
    const cardScale=inRev?lerp(1.0,1.12,ease(seg(t,spec.tRev,spec.tRev+0.6))):lerp(0.98,1.02,seg(t,spec.tEnter,spec.tRev));
    const panX=inRev?0:Math.sin((t-spec.tEnter)*0.95)*15;
    const panY=inRev?0:Math.cos((t-spec.tEnter)*0.75)*10;
    const ring=inRev?ease(seg(t,spec.tRev+0.2,spec.tRev+0.95)):0;

    drawEvidenceCard(ctx,CLUES[spec.img],{
     cy:H*0.50,cardW:W*0.43,style:spec.style,
     badge:inRev?'CLUE EXPOSED':spec.badge,
     caption:spec.cap,timestamp:spec.ts,
     slide,tilt:spec.style==='cctv'?0:-0.015,
     zoom,cardScale,focus:spec.focus,ring,ringRadius:spec.r,flash,panX,panY
    });

    if(inPause){
     drawBanner(ctx,spec.banner,{y:80,progress:seg(t,spec.tPause0,spec.tRev),accent:'#F6B73C',alpha:1});
    }else if(inRev){
     drawBanner(ctx,spec.revBanner,{y:76,accent:'#FF3B30',alpha:ease(seg(t,spec.tRev,spec.tRev+0.35))});
    }
   }
  }

  const ln=activeLine(t);
  if(ln){
   let spk='COLE',col='#F6B73C';
   if(ln.voice==='am_michael'){spk='';col='#9DB2CE';}
   else if(ln.voice==='bm_george'){spk='VANCE';col='#5B8DEF';}
   else if(ln.voice==='af_bella'){spk='HAYES';col='#7AD4C9';}
   else if(ln.voice==='af_heart'){spk='NORA';col='#E67E5A';}
   else if(ln.voice==='bm_fable'){spk='THORNE';col='#D95F76';}
   if(spk&&spk!=='COLE')drawSpeakerBadge(ctx,spk,col);
   drawSubtitle(ctx,ln.text,{speaker:spk,accent:col});
  }
 }
};

for(const sIdx of Object.keys(CLUE_SPECS)){
 const sp=CLUE_SPECS[sIdx];
 say(sp.tEnter,'click');
 say(sp.tRev,'reveal');
 const pauseDur=sp.tRev-sp.tPause0;
 for(let k=0;k<Math.floor(pauseDur);k++)say(sp.tPause0+k+0.15,'tick');
}
say(0.1,'click');

#!/usr/bin/env python3
"""Generate 4 native 9:16 cliffhanger Shorts from Episode 1 assets."""

import shutil
from pathlib import Path

ROOT = Path("/root/Code")
SRC = ROOT / "films" / "ep01_full"
CASE02 = ROOT / "films" / "case02"

SHORTS = [
    {
        "slug": "ep01_short1",
        "title": "THE DRY UMBRELLA LIE",
        "clue_file": "clue_03_umbrella.jpg",
        "style": "polaroid",
        "badge": "EVIDENCE #03",
        "cap": "UMBRELLA & SHOES — BONE DRY",
        "ts": "",
        "focus": "[0.31, 0.50]",
        "radius": 116,
        "banner_pause": "SPOT THE LIE BEFORE TIME RUNS OUT",
        "banner_end": "FULL CASE ON YOUTUBE",
        "script": (
            "Dev: Detective, I walked three blocks through the midnight downpour from the Grand Rex cinema.\n\n"
            "Detective: Dev swore his midnight walk proved he was forty kilometers away. Look at his umbrella and shoes from that same night.\n\n"
            "Detective: [pause 3.0] In a heavy storm, how do you walk three blocks and return with a strapped, bone-dry umbrella? Watch the full case on YouTube.\n"
        ),
    },
    {
        "slug": "ep01_short2",
        "title": "40 KM IN A STORM?",
        "clue_file": "clue_04_windshield.jpg",
        "style": "polaroid",
        "badge": "EVIDENCE #04",
        "cap": "SEDAN WINDSHIELD — DRY DUST",
        "ts": "",
        "focus": "[0.56, 0.58]",
        "radius": 122,
        "banner_pause": "SPOT THE CONTRADICTION",
        "banner_end": "FULL CASE ON YOUTUBE",
        "script": (
            "Dev: My highway toll and dashcam prove I drove forty kilometers through pouring rain at eleven forty.\n\n"
            "Detective: That sounded airtight... until forensics photographed his sedan windshield under the streetlamp.\n\n"
            "Detective: [pause 3.0] If he drove forty kilometers in a storm, why are dry leaves and dust sitting undisturbed across both wipers? Full case on YouTube.\n"
        ),
    },
    {
        "slug": "ep01_short3",
        "title": "THE 11:40 WATCH",
        "clue_file": "clue_05_watch.jpg",
        "style": "polaroid",
        "badge": "EVIDENCE #05",
        "cap": "UNDER SOFA — STOPPED AT 11:40",
        "ts": "",
        "focus": "[0.50, 0.50]",
        "radius": 118,
        "banner_pause": "CHECK THE HANDS",
        "banner_end": "WHO IS LYING? FULL CASE ON YOUTUBE",
        "script": (
            "Dev: Look at my movie ticket. The Grand Rex midnight show started at eleven forty sharp.\n\n"
            "Detective: Then forensics slid a flashlight under the penthouse sofa and pulled out a shattered silver watch.\n\n"
            "Detective: [pause 3.0] Its glass broke during a struggle right at eleven forty—the exact minute his movie began. Who faked their alibi? Full case on YouTube.\n"
        ),
    },
    {
        "slug": "ep01_short4",
        "title": "LOOK AT THE TRUNK",
        "clue_file": "clue_06_cctv_trunk.jpg",
        "style": "cctv",
        "badge": "CCTV CAM 04",
        "cap": "GARAGE — TRUNK AJAR",
        "ts": "23:54:12",
        "focus": "[0.45, 0.69]",
        "radius": 112,
        "banner_pause": "SPOT THE PROOF BEFORE TIME RUNS OUT",
        "banner_end": "HOW DID HE FAKE HIS PHONE? FULL CASE ON YOUTUBE",
        "script": (
            "Dev: How could I stage a penthouse if my sedan never even left the underground garage?\n\n"
            "Detective: So we pulled the basement garage camera from nineteen minutes after the struggle. Look closely.\n\n"
            "Detective: [pause 3.2] An unlatched trunk, a soaked raincoat pinched in the gap, and water dripping onto dry concrete. How did he fake being across town? Full case on YouTube.\n"
        ),
    },
]

FILM_TMPL = """// {title} — Native 9:16 Short cut from Episode 1
const DET_X=670,SUSP_X=1250,SEAT_Y=560,VO_AT=0.5;
const LINES=window.VO_LINES||[];

function beatWin(b,fbS,fbE){{
 const rows=LINES.filter(l=>l.beat===b);
 if(!rows.length)return [fbS,fbE];
 return [rows[0].start+VO_AT,rows[rows.length-1].end+VO_AT];
}}

const B=[beatWin(0,0.5,6.5),beatWin(1,7.5,14.5),beatWin(2,17.5,27.0)];
const DUR_FRAMES=Math.ceil((B[2][1]+1.5)*30);
const TOTAL_DUR=DUR_FRAMES/30;
const CUT_T=[0,B[1][0],B[2][1]+1.5];
const CUTF=[0,Math.round(B[1][0]*30),DUR_FRAMES];

function isTalking(t,vid){{
 for(const l of LINES)if(l.voice===vid&&t>=l.start+VO_AT&&t<=l.end+VO_AT)return true;
 return false;
}}

function detective(t){{
 const spk=isTalking(t,'am_onyx');
 return {{x:DET_X,y:SEAT_Y,s:1,face:1,noLegs:true,breath:t*2.1,hat:true,glasses:true,
  look:.75,lookY:.06,brow:.3,sad:.1,mouth:spk?talk(t,0,TOTAL_DUR):.18,
  blink:blinkAt(t,[2.1,5.2]),hands:{{l:[-145,210],r:[145,205]}}}};
}}

function devChar(t){{
 const spk=isTalking(t,'bm_george');
 return {{x:SUSP_X,y:SEAT_Y,s:1,face:-1,noLegs:true,breath:t*2.2,
  look:-.78,lookY:.08,brow:.3,sad:.18,mouth:spk?talk(t,0,TOTAL_DUR):.16,
  blink:blinkAt(t,[1.8,4.9]),hands:{{l:[-150,spk?lerp(195,165,Math.sin(t*3.5)*.5+.5):208],r:[142,210]}},tuck:{{l:spk}}}};
}}

FILM={{
 dur:TOTAL_DUR,
 cuts:CUTF,
 fadeIn:.4,
 fadeOut:.6,
 ready(){{return preloadClues({{clue:'assets/clues/{clue_file}'}});}},
 cam(s,u,t){{
  if(s===0)return {{x:lerp(1235,1215,ease(u)),y:575,z:lerp(1.42,1.52,ease(u)),b:[8,2,0]}};
  return {{x:960,y:640,z:lerp(1.0,1.04,u),b:[16,12,0]}};
 }},
 draw(t,cam,s,u){{
  const isClue=s===1;
  const st=isClue?CUT_T[1]:t;
  const bg=layer('bg',cam);drawRoom(bg,true,st,st*.4);
  const act=layer('act',cam);
  actor(act,'detective',STRANGER,detective(st),cam,'rgba(255,186,150,1)',1);
  actor(act,'dev',FRIEND,devChar(st),cam);
  const fg=layer('fg',cam);drawRoomTable(fg);
  comp([['bg',cam.b[0]],['act',isClue?12:0],['fg',cam.b[1]]]);

  if(isClue){{
   const tEnter=B[1][0],tPause0=B[1][1],tRev=B[2][0];
   const slide=seg(t,tEnter,tEnter+.35),flash=1-seg(t,tEnter,tEnter+.16);
   const inPause=t>tPause0&&t<tRev,inRev=t>=tRev;
   const zIdle=lerp(1.0,1.06,seg(t,tEnter,tRev));
   const zRev=lerp(1.06,1.42,ease(seg(t,tRev,tRev+1.0)));
   const zoom=inRev?zRev:zIdle;
   const ring=inRev?ease(seg(t,tRev+.25,tRev+1.1)):0;

   drawEvidenceCard(ctx,CLUES.clue,{{
    cy:H*.49,cardW:W*.86,style:'{style}',
    badge:inRev?'CLUE EXPOSED':'{badge}',
    caption:'{cap}',timestamp:'{ts}',
    slide,tilt:{tilt},zoom,focus:{focus},ring,ringRadius:{radius},flash
   }});

   if(inPause){{
    drawBanner(ctx,'{banner_pause}',{{y:H*.14,progress:seg(t,tPause0,tRev),accent:'#F6B73C',alpha:1}});
   }}else if(inRev){{
    drawBanner(ctx,'{banner_end}',{{y:H*.14,accent:'#FF3B30',alpha:ease(seg(t,tRev,tRev+.35))}});
   }}
  }}

  const ln=getActiveLine(t,VO_AT);
  if(ln){{
   const spk=ln.voice==='bm_george'?'DEV':'DETECTIVE';
   const col='#F6B73C';
   if(spk!=='DETECTIVE')drawSpeakerBadge(ctx,spk,col);
   drawSubtitle(ctx,ln.text,{{speaker:spk,accent:col}});
  }}
 }}
}};

say(B[1][0],'click');
say(B[2][0],'reveal');
for(let k=0;k<Math.floor(B[2][0]-B[1][1]);k++)say(B[1][1]+k+.15,'tick');
"""

MIX_TMPL = """\"\"\"Sound mix for {slug}.\"\"\"
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=31)
SFX, MUSIC, VOICE = True, True, "vo.wav"
if SFX:
    m.room_bed([(0, .85), (7, .6), (info["dur"], .25)])
    m.drone([(0, .08), (7, .35), (info["dur"] - 3, .6), (info["dur"], .2)])
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k == "click":
            m.sfx("metallatch", t, 1.35, 5500, .38, 0)
            m.nb(t + .015, 1800, 5200, .055, .003, .045, .20, 0)
        elif k == "tick":
            m.tick(t, pan=0)
        elif k == "reveal":
            m.sfx("impactsoft-heavy-000", t, .55, 700, .48, 0, .4)
if MUSIC:
    m.music(mood="tense", bpm=70, gain=0.58)
if VOICE:
    m.voice(VOICE, at=.5, gain_db=-3.5)
m.write("audio.wav")
"""

for s in SHORTS:
    d = ROOT / "films" / s["slug"]
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True)
    for fname in ("chars.js", "motion.js", "props.js"):
        shutil.copy(SRC / fname, d / fname)
    shutil.copytree(CASE02 / "sets", d / "sets")
    shutil.copy(CASE02 / "core.js", d / "core.js")
    shutil.copy(ROOT / "shared" / "evidence.js", d / "evidence.js")
    (d / "vo_lines_data.js").write_text("window.VO_LINES = window.VO_LINES || [];\n", encoding="utf-8")
    (d / "index.html").write_text(
        "<!doctype html><meta charset=utf8><body style=\"margin:0;background:#000\"><canvas id=c width=1080 height=1920></canvas>\n"
        "<script src=core.js></script><script src=chars.js></script><script src=motion.js></script><script src=props.js></script>\n"
        "<script src=sets/street.js></script><script src=sets/cafe.js></script><script src=sets/room.js></script><script src=sets/symbolic.js></script>\n"
        "<script src=evidence.js></script><script src=vo_lines_data.js></script>\n"
        "<script src=film.js></script><script>bootFilm()</script>\n",
        encoding="utf-8",
    )
    clues_dir = d / "assets" / "clues"
    clues_dir.mkdir(parents=True)
    shutil.copy(SRC / "assets" / "clues" / s["clue_file"], clues_dir / s["clue_file"])
    (d / "script.txt").write_text(s["script"], encoding="utf-8")
    (d / "audio_mix.py").write_text(MIX_TMPL.format(slug=s["slug"]), encoding="utf-8")
    tilt = "0" if s["style"] == "cctv" else "-0.016"
    (d / "film.js").write_text(FILM_TMPL.format(tilt=tilt, **s), encoding="utf-8")
    print("created", d)

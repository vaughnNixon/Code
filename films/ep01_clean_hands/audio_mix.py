"""Sound mix for Episode 01 (Series Premiere): Clean Hands."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=73)

SFX, MUSIC, VOICE = True, True, "vo.wav"

if SFX:
    m.room_bed([(0, .75), (info["dur"] - 8, .55), (info["dur"], .25)])
    m.drone([(0, .14), (info["dur"] * .55, .36), (info["dur"] - 6, .52), (info["dur"], .20)])
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k == "click":
            m.sfx("metallatch", t, 1.35, 5500, .42, 0)
            m.nb(t + .015, 1800, 5200, .055, .003, .045, .22, 0)
        elif k == "tick":
            m.tick(t, pan=0)
        elif k == "reveal":
            m.sfx("impactsoft-heavy-000", t, .55, 700, .52, 0, .42)
if MUSIC:
    m.music(mood="tense", bpm=68, gain=0.52)
if VOICE:
    m.voice(VOICE, at=.4, gain_db=-3.5)

m.write("audio.wav")

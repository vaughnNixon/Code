"""Sound mix for Case #02: The Dry Garage."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=21)

# ---- EDIT FROM HERE: set this from the sound brief ----
SFX, MUSIC, VOICE = True, True, "vo.wav"

if SFX:
    m.room_bed([(0, .9), (11, .7), (22.5, .4), (info["dur"], .3)])
    m.drone([(0, .05), (5, .15), (16.5, .45), (29.5, .7), (info["dur"], .25)])
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k == "click":
            m.sfx("metallatch", t, 1.35, 5500, .38, 0)
            m.nb(t + .015, 1800, 5200, .055, .003, .045, .20, 0)
        elif k == "tick":
            m.tick(t, pan=0)
        elif k == "reveal":
            m.sfx("impactsoft-heavy-000", t, .55, 700, .5, 0, .4)
if MUSIC:
    m.music(mood="tense", bpm=68, gain=0.6)
if VOICE:
    m.voice(VOICE, at=.5, gain_db=-3.5)
# ---- TO HERE ----
m.write("audio.wav")

"""Sound mix for Case #01: The Wet Alibi."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
SFX, MUSIC, VOICE = True, True, "vo.wav"

if SFX:
    m.room_bed([(0, 1), (3, 1), (4.5, .35), (info["dur"], .3)])
    m.rain_bed([(0, .14), (3, .14), (3.9, 1), (info["dur"], .9)])
    m.drone([(0, .05), (3, .1), (4, .55), (8.5, .65), (info["dur"], .25)])
    for t in info["plants"].get("stranger", []):
        m.boots(t - .03, pan=.35)
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k == "latch": m.sfx("metallatch", t, .68, 2800, .32, .35)
        elif k == "door": m.door_open(t, pan=.35)
        elif k == "doorstop": m.door_stop(t, pan=.35)
        elif k == "cupdown": m.cup_down(t, pan=-.4)
if MUSIC:
    m.music(mood="tense", bpm=64, gain=0.65)
if VOICE:
    m.voice(VOICE, at=.5, gain_db=-3.5)
# ---- TO HERE ----
m.write("audio.wav")

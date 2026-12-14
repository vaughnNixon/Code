"""Sound mix for Episode 01: The 11:40 Ticket."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=42)

# ---- EDIT FROM HERE: set this from the sound brief ----
SFX, MUSIC, VOICE = True, True, "vo.wav"

if SFX:
    rain_end = next((e["t"] for e in info["events"] if e["k"] == "rain_end"), 11.5)
    m.room_bed([(0, .85), (rain_end, .75), (info["dur"] - 8, .5), (info["dur"], .25)])
    m.rain_bed([(0, .75), (rain_end, .75), (rain_end + 1.0, 0.0), (info["dur"], 0.0)])
    m.drone([(0, .05), (rain_end, .15), (info["dur"] * .65, .45), (info["dur"] - 4, .55), (info["dur"], .2)])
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
    m.music(mood="tense", bpm=68, gain=0.55)
if VOICE:
    m.voice(VOICE, at=.5, gain_db=-3.5)
# ---- TO HERE ----
m.write("audio.wav")

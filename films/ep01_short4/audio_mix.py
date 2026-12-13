"""Sound mix for ep01_short4."""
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

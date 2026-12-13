#!/usr/bin/env python3
"""Aspect-aware Stickman builder and auditor (supports both 16:9 1920x1080 and 9:16 1080x1920)."""

import argparse
import base64
import glob
import json
import math
import multiprocessing as mp
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SCRIPTS = Path(os.environ.get("STICKMAN_SCRIPTS", "/tmp/stickman-skill/skills/stickman/scripts")).resolve()
sys.path.insert(0, str(SCRIPTS))
from common import FRAME_JS, browser_args, ffmpeg, is_3d, page_url  # noqa: E402


def info(folder: Path) -> dict:
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch(args=browser_args(is_3d(folder)))
        g = b.new_page()
        errs = []
        g.on("pageerror", lambda e: errs.append(str(e)))
        g.goto(page_url(folder))
        try:
            g.wait_for_function("window.READY", timeout=120000)
        except Exception:
            sys.exit("film did not load: " + "; ".join(errs))
        d = g.evaluate(
            "({dur:DUR,cuts:CUTF,events:EVENTS,plants:PLANTS,w:document.getElementById('c').width,h:document.getElementById('c').height})"
        )
        b.close()
    return d


def worker(a):
    folder, shots, cuts, tmp, w, h = a
    from playwright.sync_api import sync_playwright

    os.chdir(folder)
    with sync_playwright() as p:
        b = p.chromium.launch(args=browser_args(is_3d(".")))
        g = b.new_page(viewport={"width": w, "height": h})
        g.goto(page_url("."))
        g.wait_for_function("window.READY", timeout=120000)
        for sh in shots:
            t_ = Path(tmp) / f"tmp_{sh:03d}.mp4"
            ff = subprocess.Popen(
                [
                    ffmpeg(),
                    "-y",
                    "-loglevel",
                    "error",
                    "-f",
                    "image2pipe",
                    "-framerate",
                    "30",
                    "-c:v",
                    "mjpeg",
                    "-i",
                    "-",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    "-crf",
                    "18",
                    "-pix_fmt",
                    "yuv420p",
                    "-g",
                    "30",
                    str(t_),
                ],
                stdin=subprocess.PIPE,
            )
            st = []
            for i in range(cuts[sh], cuts[sh + 1]):
                r = g.evaluate(FRAME_JS, i)
                st.append(json.loads(r[0]))
                ff.stdin.write(base64.b64decode(r[1].split(",")[1]))
            ff.stdin.close()
            if ff.wait() == 0:
                os.replace(t_, Path(tmp) / f"shot_{sh:03d}.mp4")
                json.dump(st, open(Path(tmp) / f"st_{sh:03d}.json", "w"))
                print("shot", sh, "done", flush=True)
        b.close()


def run_audit(folder: Path, out_name: str, w: int, h: int) -> None:
    os.chdir(folder)
    S = []
    for f in sorted(glob.glob("shots/st_*.json")):
        S.extend(json.load(open(f)))
    S.sort(key=lambda s: s.get("f", 0))
    dinfo = json.load(open("film.json"))
    CUT = dinfo["cuts"]
    iss = []
    print("frames in state files", len(S), "expected", CUT[-1])
    if len(S) != CUT[-1]:
        iss.append("frame count mismatch")
    if S and "people" in S[0]:
        for s in S:
            for name, p in s["people"].items():
                for k, v in (p.get("over") or {}).items():
                    if v > 1:
                        iss.append(f"f{s['f']} {name}.{k} out of reach by {v:.1f}")
                if p.get("walk") and p.get("elbow"):
                    for k, sx in (("l", -73.5), ("r", 73.5)):
                        if (p.get("tuck") or {}).get(k):
                            continue
                        if (p["elbow"][k][0] - (sx + p["hand"][k][0]) / 2) * p["face"] > 1:
                            iss.append(f"f{s['f']} {name}.{k} elbow bends forward")
            for n, a, b in s["contacts"]:
                dist = math.dist(a, b)
                if dist > 3:
                    iss.append(f"f{s['f']} contact {n} off by {dist:.1f}px")
        sk = hs = 0
        for a, b in zip(S, S[1:]):
            if b["f"] in CUT:
                continue
            for name, p in b["people"].items():
                q = a["people"].get(name)
                if not q:
                    continue
                if p.get("hand") and q.get("hand"):
                    for k in "lr":
                        dist = math.dist(
                            [p["x"] + p["hand"][k][0] * p["s"], p["y"] + p["hand"][k][1] * p["s"]],
                            [q["x"] + q["hand"][k][0] * q["s"], q["y"] + q["hand"][k][1] * q["s"]],
                        )
                        hs = max(hs, dist)
                        if dist > 40:
                            iss.append(f"f{b['f']} {name}.{k} hand jump {dist:.0f}px")
                if p.get("world") and q.get("world"):
                    for k in "lr":
                        o = "r" if k == "l" else "l"
                        if (
                            p["world"][k][1] >= p["world"][o][1] - 0.2
                            and q["world"][k][1] >= q["world"][o][1] - 0.2
                            and abs(p["world"][k][1] - q["world"][k][1]) < 0.2
                        ):
                            sk = max(sk, abs(p["world"][k][0] - q["world"][k][0]))
        print("max hand step", round(hs, 1), "foot skate max", round(sk, 2))
        if sk > 3:
            iss.append(f"foot skate {sk:.1f}px")

    sw, sh = (320, 180) if w >= h else (180, 320)
    raw = subprocess.run(
        [ffmpeg(), "-v", "error", "-i", out_name, "-vf", f"scale={sw}:{sh},format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
    ).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, sh, sw).astype(float)
    print("decoded", len(fr))
    diffs = np.abs(np.diff(fr, axis=0)).mean((1, 2))
    fades = 20
    for i, v in enumerate(diffs):
        f = i + 1
        if v > 6 and f not in CUT and fades < f < len(fr) - fades:
            iss.append(f"pop at frame {f} ({v:.1f})")
    lo = 1e9
    for s in range(15, max(16, len(diffs) - 45), 15):
        win = diffs[s : s + 30]
        m = float(win.mean())
        fz = float((win < 0.05).mean())
        lo = min(lo, m)
        sym = np.mean([S[i].get("sym", 0) for i in range(s, min(s + 30, len(S)))]) > 0.5 if S else False
        if m < (0.3 if sym else 0.2) or fz > 0.1:
            iss.append(f"still window at {s / 30:.1f}s mean {m:.2f} frozen {fz:.0%}")
    print("lowest 1 s motion", round(lo, 2), "brightness", fr.mean((1, 2)).min().round(1), fr.mean((1, 2)).max().round(1))

    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch(args=browser_args(is_3d(".")))
        g = b.new_page(viewport={"width": w, "height": h})
        g.goto(page_url("."))
        g.wait_for_function("window.READY", timeout=120000)
        js = "f=>{renderAt(f/30);return document.getElementById('c').toDataURL('image/png')}"
        n = CUT[-1]
        for f in (n // 5, n // 2, n * 4 // 5):
            a_ = g.evaluate(js, f)
            g.evaluate("n=>{renderAt(n*.11);renderAt(n*.031)}", n / 30)
            c_ = g.evaluate(js, f)
            if a_ != c_:
                iss.append(f"not deterministic at frame {f}")
        b.close()

    r = subprocess.run(
        [ffmpeg(), "-hide_banner", "-i", out_name, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
    ).stderr
    tail = r[r.rfind("Summary:") :]
    grab = lambda pat: (re.findall(pat, tail) or ["?"])[0]
    print(f"sound: {grab(r'I:\s+(-?[\d.]+)')} LUFS, range {grab(r'LRA:\s+([\d.]+)')} LU, peak {grab(r'Peak:\s+(-?[\d.]+)')} dBFS. Target about -17 LUFS, peak under -1.")

    cw, ch = (640, 360) if w >= h else (360, 640)
    times = np.linspace(0.5, dinfo["dur"] - 0.5, 12)
    for i, t in enumerate(times):
        subprocess.run(
            [ffmpeg(), "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", out_name, "-frames:v", "1", "-vf", f"scale={cw}:{ch}", f"shots/sheet_{i:02d}.jpg"],
            check=False,
        )
    sheet = Image.new("RGB", (cw * 3, ch * 4))
    for i in range(12):
        sheet.paste(Image.open(f"shots/sheet_{i:02d}.jpg"), ((i % 3) * cw, (i // 3) * ch))
        os.remove(f"shots/sheet_{i:02d}.jpg")
    sheet.save("contact_sheet.jpg", quality=88)
    print("ISSUES", len(iss))
    kinds = {}
    for i in iss:
        kinds.setdefault(re.sub(r"[\d.]+", "#", i), []).append(i)
    for _, v in kinds.items():
        print(f"  {len(v)} x {v[0]}" + (f" ... {v[-1]}" if len(v) > 1 else ""))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("--out", default="film.mp4")
    ap.add_argument("--shots", nargs="*", type=int)
    ap.add_argument("--audio-only", action="store_true")
    ap.add_argument("--jobs", type=int, default=0)
    ap.add_argument("--crf", type=int, default=23)
    o = ap.parse_args()

    folder = Path(o.folder).resolve()
    parts = folder / "shots"
    parts.mkdir(exist_ok=True)
    d = info(folder)
    json.dump(d, open(folder / "film.json", "w"))
    cuts = d["cuts"]
    w, h = int(d["w"]), int(d["h"])
    n = len(cuts) - 1

    env = dict(os.environ, STICKMAN_SCRIPTS=str(SCRIPTS))
    subprocess.run([sys.executable, "audio_mix.py"], cwd=folder, env=env, check=True)

    if not o.audio_only:
        todo = list(o.shots) if o.shots else [s for s in range(n) if not (parts / f"shot_{s:03d}.mp4").exists()]
        for s in todo:
            (parts / f"shot_{s:03d}.mp4").unlink(missing_ok=True)
        jobs = o.jobs or min(os.cpu_count() or 2, 1 if is_3d(folder) else 4, max(len(todo), 1))
        buckets = [[] for _ in range(jobs)]
        load = [0] * jobs
        for s in sorted(todo, key=lambda s: cuts[s] - cuts[s + 1]):
            k = load.index(min(load))
            buckets[k].append(s)
            load[k] += cuts[s + 1] - cuts[s]
        if todo:
            with mp.get_context("spawn").Pool(jobs) as pool:
                pool.map(worker, [(str(folder), sorted(b), cuts, str(parts), w, h) for b in buckets if b])

    missing = [s for s in range(n) if not (parts / f"shot_{s:03d}.mp4").exists()]
    if missing:
        sys.exit(f"shots not rendered: {missing}")

    (folder / "list.txt").write_text("".join(f"file 'shots/shot_{s:03d}.mp4'\n" for s in range(n)))
    f = ffmpeg()
    subprocess.run([f, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "silent.mp4"], cwd=folder, check=True)
    subprocess.run(
        [
            f,
            "-y",
            "-loglevel",
            "error",
            "-i",
            "silent.mp4",
            "-i",
            "audio.wav",
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            str(o.crf),
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            o.out,
        ],
        cwd=folder,
        check=True,
    )
    run_audit(folder, o.out, w, h)
    print("OUTPUT", folder / o.out)


if __name__ == "__main__":
    main()

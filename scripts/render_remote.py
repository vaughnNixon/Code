#!/usr/bin/env python3
"""Push film changes to GitHub, trigger Actions render, and download output MP4."""

import argparse
import io
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

REPO = "vaughnNixon/Code"
WORKFLOW_FILE = "render-stickman.yml"
TOKEN_PATH = Path("/root/.config/stickman-gh/token")
ASKPASS_PATH = Path("/root/.config/stickman-gh/askpass.sh")
REPO_DIR = Path("/root/Code")
TG_ENV_PATH = Path("/root/tg-agy-bot/.env")


def load_token() -> str:
    if not TOKEN_PATH.exists():
        sys.exit(f"Missing GitHub token at {TOKEN_PATH}")
    return TOKEN_PATH.read_text(encoding="utf-8").strip()


def gh_api(method: str, path: str, token: str, payload: dict | None = None) -> tuple[int, bytes]:
    url = path if path.startswith("https://") else f"https://api.github.com{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "stickman-remote",
    }
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"GitHub API {method} {url} -> HTTP {exc.code}: {body}") from exc


def git_push(commit_msg: str) -> None:
    env = {**os.environ, "GIT_ASKPASS": str(ASKPASS_PATH), "GIT_TERMINAL_PROMPT": "0"}
    subprocess.run(["git", "add", "-A"], cwd=REPO_DIR, check=True, env=env)
    diff = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=REPO_DIR, env=env)
    if diff.returncode != 0:
        subprocess.run(["git", "commit", "-m", commit_msg], cwd=REPO_DIR, check=True, env=env)
    subprocess.run(["git", "push", "-u", "origin", "main"], cwd=REPO_DIR, check=True, env=env)


def send_telegram_file(file_path: Path, caption: str = "") -> None:
    if not TG_ENV_PATH.exists():
        print(f"[warn] {TG_ENV_PATH} not found; skipping Telegram upload.")
        return
    env_cfg = {}
    for line in TG_ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env_cfg[k.strip()] = v.strip().strip('"').strip("'")
    tg_token = env_cfg.get("TELEGRAM_BOT_TOKEN")
    chat_id = env_cfg.get("ALLOWED_USER_ID")
    if not tg_token or not chat_id:
        print("[warn] Missing Telegram credentials in .env; skipping upload.")
        return
    method = "sendVideo" if file_path.suffix.lower() == ".mp4" else "sendPhoto" if file_path.suffix.lower() in (".jpg", ".jpeg", ".png") else "sendDocument"
    field = "video" if method == "sendVideo" else "photo" if method == "sendPhoto" else "document"
    cmd = [
        "curl", "-sS", "-f",
        "-F", f"chat_id={chat_id}",
        "-F", f"{field}=@{file_path}",
    ]
    if method == "sendVideo":
        try:
            probe = json.loads(subprocess.check_output([
                "ffprobe", "-v", "error", "-select_streams", "v:0",
                "-show_entries", "stream=width,height:format=duration",
                "-of", "json", str(file_path),
            ]).decode())
            st = (probe.get("streams") or [{}])[0]
            dur = int(float((probe.get("format") or {}).get("duration") or 0))
            if st.get("width") and st.get("height"):
                cmd.extend(["-F", f"width={st['width']}", "-F", f"height={st['height']}"])
            if dur:
                cmd.extend(["-F", f"duration={dur}"])
            cmd.extend(["-F", "supports_streaming=true"])
        except Exception:
            pass
    if caption:
        cmd.extend(["-F", f"caption={caption}"])
    cmd.append(f"https://api.telegram.org/bot{tg_token}/{method}")
    subprocess.run(cmd, check=True)
    print(f"[tg] sent {file_path.name}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("film_dir", help="Relative film folder in /root/Code (e.g. films/case01)")
    ap.add_argument("--out", default="film.mp4")
    ap.add_argument("--voice", default="am_onyx")
    ap.add_argument("--cast", default="")
    ap.add_argument("--speed", default="0.9")
    ap.add_argument("--crf", default="23")
    ap.add_argument("--storyboard-only", action="store_true")
    ap.add_argument("--no-push", action="store_true")
    ap.add_argument("--fetch-run", type=int, default=0, help="Skip dispatch and fetch/send an existing run ID")
    ap.add_argument("--no-wait", action="store_true", help="Dispatch workflow, print run URL, and exit without waiting")
    ap.add_argument("--keep-artifact", action="store_true", help="Keep GitHub Actions artifact after download instead of deleting it")
    ap.add_argument("--send-tg", action="store_true")
    ap.add_argument("--msg", default="Update stickman film for remote render")
    args = ap.parse_args()

    token = load_token()
    if args.fetch_run:
        run_id = args.fetch_run
    else:
        if not args.no_push:
            git_push(args.msg)

        before = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() - 5))
        inputs = {
            "film_dir": args.film_dir,
            "out_name": args.out,
            "voice": args.voice,
            "cast": args.cast,
            "speed": str(args.speed),
            "crf": str(args.crf),
            "storyboard_only": "true" if args.storyboard_only else "false",
        }
        gh_api("POST", f"/repos/{REPO}/actions/workflows/{WORKFLOW_FILE}/dispatches", token, {"ref": "main", "inputs": inputs})
        print("[gh] workflow dispatched, waiting for run ID...")

        run_id = None
        for _ in range(24):
            time.sleep(3)
            _, raw = gh_api("GET", f"/repos/{REPO}/actions/workflows/{WORKFLOW_FILE}/runs?event=workflow_dispatch&per_page=5", token)
            runs = json.loads(raw).get("workflow_runs", [])
            for r in runs:
                if r.get("created_at", "") >= before:
                    run_id = r["id"]
                    print(f"[gh] run started: {r['html_url']}")
                    break
            if run_id:
                break

        if not run_id:
            sys.exit("Could not find dispatched GitHub Actions run.")
        if args.no_wait:
            print(f"[gh] dispatched run_id={run_id}")
            return

    conclusion = None
    while True:
        _, raw = gh_api("GET", f"/repos/{REPO}/actions/runs/{run_id}", token)
        r = json.loads(raw)
        status = r.get("status")
        conclusion = r.get("conclusion")
        print(f"[gh] status={status} conclusion={conclusion}", flush=True)
        if status == "completed":
            break
        time.sleep(10)

    if conclusion != "success":
        sys.exit(f"Workflow failed with conclusion={conclusion}: {r.get('html_url')}")

    _, raw = gh_api("GET", f"/repos/{REPO}/actions/runs/{run_id}/artifacts", token)
    artifacts = json.loads(raw).get("artifacts", [])
    if not artifacts:
        sys.exit("No artifacts uploaded by workflow.")

    dest_dir = REPO_DIR / "renders" / Path(args.film_dir).name
    dest_dir.mkdir(parents=True, exist_ok=True)
    zip_bytes = subprocess.check_output(
        ["curl", "-sSL", "-f", "-H", f"Authorization: Bearer {token}", "-H", "Accept: application/vnd.github+json", artifacts[0]["archive_download_url"]]
    )
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
        zf.extractall(dest_dir)
    print(f"[done] extracted artifacts to {dest_dir}")
    for p in sorted(dest_dir.iterdir()):
        print(" -", p, f"({p.stat().st_size} bytes)")

    if not args.keep_artifact:
        for art in artifacts:
            try:
                gh_api("DELETE", f"/repos/{REPO}/actions/artifacts/{art['id']}", token)
                print(f"[gh] deleted remote artifact {art['id']} ({art['name']})")
            except Exception as exc:
                print(f"[warn] could not delete artifact {art['id']}: {exc}")

    if args.send_tg:
        target = dest_dir / ("storyboard.jpg" if args.storyboard_only else args.out)
        if target.exists():
            send_telegram_file(target, f"{Path(args.film_dir).name}: {target.name}")


if __name__ == "__main__":
    main()

# Stickman Studio (`vaughnNixon/Code`)

Automated stickman & Noir Casefile mixed-media rendering using GitHub Actions + [stickman-skill](https://github.com/krishnagoswami52/stickman-skill).

## Structure
- `.github/workflows/render-stickman.yml` — Renders a film folder into `.mp4` (16:9 or 9:16) on GitHub Actions and uploads artifacts (`film.mp4`, `contact_sheet.jpg`, `vo.mp3`).
- `scripts/build_film.py` — Aspect-aware builder & frame auditor (`1920x1080` and `1080x1920`).
- `scripts/render_remote.py` — Pushes changes, dispatches the workflow, waits for completion, downloads rendered artifacts to `renders/`, deletes the remote Actions artifact by default, and optionally sends the `.mp4` to Telegram (`--send-tg`).
- `shared/evidence.js` — Noir Casefile helpers for preloading AI clue photos, rendering Polaroid/CCTV evidence cards, shutter flashes, puzzle countdown banners, and 1.4x zoom clue highlights.
- `films/<episode>/` — Self-contained film folders (`film.js`, `audio_mix.py`, optional `script.txt`, `assets/clues/`).

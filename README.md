# Stickman Studio (`vaughnNixon/Code`)

Automated stickman film rendering using GitHub Actions + [stickman-skill](https://github.com/krishnagoswami52/stickman-skill).

## Structure
- `.github/workflows/render-stickman.yml` — Renders a film folder into `.mp4` on a GitHub Actions runner and uploads artifacts (`film.mp4`, `contact_sheet.jpg`, `vo.mp3`).
- `films/<episode>/` — Self-contained film folders (`film.js`, `audio_mix.py`, optional `script.txt` / `vo.mp3`, engine files).
- `scripts/render_remote.py` — Pushes changes, triggers the workflow, polls until done, and downloads rendered `.mp4` artifacts to `renders/`.

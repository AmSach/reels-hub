# Poppy's Garden (Her Garden 2D)

Interactive 8-biome 16-bit side-scrolling love-story game, promoted to the primary root application.

- **Live:** https://poppysgarden.vercel.app/ (old `reels-hub-two.vercel.app` and `/her-garden-2d/` bookmarks redirect permanently to `https://poppysgarden.vercel.app/`)
- **Modes:** default Prom-posal (`/`), Proposal (`/?mode=proposal`)

## Structure
- `index.html`, `game.css` - Entry shell, handheld 8-button console deck, modals & Journal
- `game/` - 37 ES modules (`engine.js`, `story_pack.js`, `level.js`, `world_entities.js`, `story_bridges.js`, chapters, physics, audio)
- `assets/` - Locked-palette 270p pixel sprite sheets & parallax strips (`assets/world/`, `assets/phase0/`)
- `data/palette.json` - Locked 48-color palette
- `tools/` - Asset builders & optional real-photo importer (`import_real_photos.py`)
- `docs/` - `FIRST_PRINCIPLES_GUIDE.md`, `DUAL_VOICE_DNA.md`, `USER_REQUESTS_LEDGER.md` (earlier reels remain recoverable in git history prior to `REQ-266`)

## Controls
- Move / Jump: `W A S D` or Arrow keys
- Act / Confirm: `E` (`A`)
- Dash / Back / Exit modal: `Shift` (`B`)
- Tool (umbrella / stone / broom): `Q` (`L`) (`S + Q` Journal)
- Throw / Guiding Wind: `F` (`R`) (`S + F` sky mood)

## Optional 4 Real Photos
Replace placeholder frames anytime with 4 real photos (`4:3`, `1:1`, `3:4`, `16:10`):
```bash
python tools/import_real_photos.py p1.jpg p2.jpg p3.jpg p4.jpg
```
Then set `customSrc` for `p1`..`p4` in `game/photo_slots_config.js`.

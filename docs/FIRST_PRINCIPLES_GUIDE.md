# First Principles Guide - Creative Code Reels Hub

Plain-English, zero-jargon handbook for `E:\creative-code-reels` and its unified single-page cinematic host (`hub/`).

## 1. Purpose and What You Built
This project takes all 11 creative coding reels from `Argupta99/creative-code-reels` and hosts them from one single home page (`hub/index.html`). Instead of opening 11 separate folders, you get one dark cinema screening room with:
- A live **3D camera-moving hero stage** where the selected reel runs inside a perspective glass frame with subtle orbital drift and cursor parallax.
- A **bottom preview filmstrip scroller** so you can glide across all 11 reels with mouse wheel, drag, arrows, or keyboard (`ArrowLeft` / `ArrowRight`), and switch reels with a smooth whip-pan transition.
- **Interactive mode** (`I` or click the stage) that flattens the camera so you can orbit, drag, and click directly inside the live Three.js/Canvas reel.
- **Cinema fullscreen mode** (`F`) that hides the navigation chrome for distraction-free viewing.

## 2. Everyday Analogy
Think of this hub like a **film festival projector room**:
- `hub/index.html` is the room itself (screen, floating pill controller, bottom filmstrip tray).
- The `<iframe>` inside `#viewportFrame` is the **projector lens**. When you pick a different reel card, it smoothly slides a new reel into the lens without leaving the page.
- `hub/app.js` is the **camera operator** using smooth weighted springs (`lerp`) so the screen gently breathes and follows your pointer instead of snapping rigidly.
- `hub/server.py` (local) and `vercel.json` (cloud) simply hand the browser each HTML/JS/font/video file with the right label (`MIME type`) and map `/` to `/hub/index.html`.

## 3. End-to-End Wiring (Who Calls Whom)
```text
Browser visits "/"
  -> Local: hub/server.py rewrites "/" -> "/hub/index.html"
  -> Vercel: vercel.json rewrites "/" -> "/hub/index.html"
       -> Loads /hub/styles.css (obsidian theme, glass pill nav, 3D stage, filmstrip)
       -> Loads /hub/app.js (REELS catalog of all 11 items + camera physics loop)
            -> Renders 11 preview cards into #scrollerTrack
            -> Loads selected reel URL into <iframe id="reelFrame">
            -> Runs requestAnimationFrame(animateCamera) at 60 fps
```

### Reel Catalog Mapping (All 11)
| # | Title | Live URL Served | Source Folder |
| :- | :--- | :--- | :--- |
| 01 | Code Sakura | `/code-sakura/code-sakura.html` | `code-sakura/` |
| 02 | Language of Love | `/love-words-flower/love-flower-standalone.html` | `love-words-flower/` |
| 03 | Rose Bouquet | `/particle-rose-bouquet/rose-bouquet-standalone.html` | `particle-rose-bouquet/` |
| 04 | Love Heart · TD | `/love-heart-td/index.html` | `love-heart-td/` |
| 05 | Four Seasons | `/one-tree-four-seasons/index.html` | `one-tree-four-seasons/` |
| 06 | Her Garden | `/her-garden/dist/index.html` | `her-garden/` (Vite build) |
| 07 | I Miss You Universe | `/i-miss-you-universe/index.html` | `i-miss-you-universe/` |
| 08 | Krishna · Embers | `/hub/reels/krishna-beats/index.html` | `krishna-beats/` (media showcase) |
| 09 | Sorry Teddy | `/hub/reels/sorry-teddy/index.html` | `sorry-teddy/` (Canvas 2D port of `sorry_teddy.py`) |
| 10 | Love Portrait | `/love-letter-portrait/index.html` | `love-letter-portrait/` |
| 11 | Sorry Portrait | `/sorry-portrait/index.html` | `sorry-portrait/` |

## 4. Exact Formulas Used
- **Damped camera follow (`lerp` in `hub/app.js`):**
  ```text
  # Exact formula: current = current + (target - current) * factor
  # With factor = 0.065, each frame closes 6.5% of the remaining gap,
  # creating a smooth weighted cinema gimbal feel with zero jerky snaps.
  ```
- **Sorry Teddy heartbeat pulse (`hub/reels/sorry-teddy/index.html`):**
  ```text
  # Exact formula: pulse = 1 + 0.15 * max(exp(-((t - 2.8) / 0.12)^2), exp(-((t - 3.25) / 0.12)^2))
  # Two narrow Gaussian peaks simulate a double-beat pulse on the envelope heart.
  ```

## 5. Run Commands (Copy-Paste)
- **Run locally:**
  ```powershell
  E:\Python312\python.exe E:\creative-code-reels\hub\server.py
  # Open http://127.0.0.1:8765/
  ```
- **Rebuild `her-garden` after editing its React source:**
  ```powershell
  Set-Location E:\creative-code-reels\her-garden
  npx vite build --base=./
  ```
- **Deploy to Vercel:**
  ```powershell
  Set-Location E:\creative-code-reels
  vercel --prod --yes --name reels-hub
  ```

## 6. Quick Q&A (`Say out loud:`)
- **Q: How do all 11 reels run from a single page?**
  **Say out loud:** "The home page acts like a cinema screening room. A lightweight catalog lists all 11 reels, and clicking any preview card swaps that reel live into the central 3D perspective stage using an isolated iframe so styles and Three.js loops never collide."
- **Q: Why did `sorry-teddy` and `krishna-beats` get wrapper pages?**
  **Say out loud:** "Those two originally ran in Python (`pygame` and `OpenCV`), so browsers cannot execute them directly. We ported `sorry-teddy` into a faithful HTML5 Canvas 2D animation and wrapped `krishna-beats` with its Kling clip, high-res artwork plates, floating golden embers, and downloadable source links."

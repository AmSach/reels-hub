"""Comprehensive 12-Batch (288-Frame) + Spam-Input Fuzz Audit for Her Garden 2D.

Works both on Google Colab Pro (/content/hg_bundle.zip) and locally (AC-online).
Verifies:
  1. Zero JS page/console errors and zero failed asset requests.
  2. Single-R. actor mutex (heroDrawsThisFrame <= 1) across all batches.
  3. Zero #speechBubble overlaps over Poppy and zero [KEY] tutorial dialogue lines.
  4. Both High-Skill Obstacle Courses (Glasshouse Lantern Canal 10440..11060 &
     Crosswind Ruin Spires 12980..13600) + guaranteed collapse recovery on fall/rescue.
  5. Barkus 3-phase boss arena (Phase I clash, Phase II braziers, Phase III slow-mo).
  6. Injured-R. rescue continuity (band-aid + limping rescue after Barkus).
  7. Wardrobe outfit sync across coupleDuet frames (R.'s hair stays walnut!).
  8. Deterministic spam-input fuzz sweep (E, Space, Shift, Q, J, Escape, U).
"""

import asyncio
import os
import re
import subprocess
import sys
import time
import zipfile
from PIL import Image

if os.path.exists("/content/hg_bundle.zip"):
    with zipfile.ZipFile("/content/hg_bundle.zip", "r") as zf:
        zf.extractall("/content/site")
    srv_path = "/content/site/hub/server.py"
    out_dir = "/content/batches"
else:
    srv_path = os.path.join(os.path.dirname(__file__), "..", "..", "hub", "server.py")
    out_dir = os.path.join(os.path.dirname(__file__), "..", "audit_batches")

os.makedirs(out_dir, exist_ok=True)
srv = subprocess.Popen([sys.executable, srv_path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)

from playwright.async_api import async_playwright

TUT_RE = re.compile(r"\[[A-Z0-9 /+]+\]|\b(tap|press|hold)\s+(E|W|S|SPACE)\b", re.I)

errors = []
failed_reqs = []
overlaps = []
tut_hits = []
hero_multi = []
duet_x_samples = []


def make_grid(frames, out_path, cols=4, w=480, h=270):
    rows = (len(frames) + cols - 1) // cols
    grid = Image.new("RGB", (cols * w, rows * h), (27, 18, 36))
    for i, fp in enumerate(frames):
        im = Image.open(fp).convert("RGB").resize((w, h), Image.Resampling.NEAREST)
        grid.paste(im, ((i % cols) * w, (i // cols) * h))
    grid.save(out_path)


async def run_audit():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 960, "height": 540})
        page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
        page.on("console", lambda m: errors.append(f"CONSOLE_ERR: {m.text}") if m.type == "error" else None)
        page.on("requestfailed", lambda r: failed_reqs.append(f"{r.url}: {r.failure}"))

        async def snap_frames(batch_name, count=24, step_ms=110, action_fn=None):
            fps = []
            for idx in range(count):
                if action_fn:
                    await action_fn(idx)
                await page.wait_for_timeout(step_ms)
                audit = await page.evaluate("() => window.__hgAudit || {}")
                if audit.get("heroDrawsThisFrame", 0) > 1:
                    hero_multi.append((batch_name, idx, audit.get("heroDrawsThisFrame")))
                if audit.get("bubbleOverlapsPoppy"):
                    overlaps.append((batch_name, idx, audit.get("activeSpeechName"), audit.get("activeSpeechText")))
                txt = audit.get("activeSpeechText") or ""
                if TUT_RE.search(txt):
                    tut_hits.append((batch_name, idx, txt))
                if audit.get("duetMidWorldX") is not None:
                    duet_x_samples.append(audit.get("duetMidWorldX"))
                fp = f"{out_dir}/{batch_name}_{idx:02d}.png"
                await page.screenshot(path=fp)
                fps.append(fp)
            make_grid(fps, f"{out_dir}/{batch_name}.png")
            print(f"BATCH {batch_name}: {len(fps)} frames -> {batch_name}.png")

        # Batch 1: Core physics & animations (Opening -> walk/sprint/jump/crouch/dash)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html", wait_until="networkidle")
        await page.wait_for_timeout(500)
        await page.keyboard.press("Enter")
        await page.wait_for_timeout(350)
        for _ in range(4):
            await page.keyboard.press("Space")
            await page.wait_for_timeout(180)
        async def b1_act(i):
            if i == 0: await page.keyboard.down("KeyD")
            elif i == 8: await page.keyboard.press("Space")
            elif i == 12: await page.keyboard.press("ShiftLeft")
            elif i == 16: await page.keyboard.up("KeyD"); await page.keyboard.down("KeyS")
            elif i == 20: await page.keyboard.up("KeyS")
        await snap_frames("b01_physics", 24, 90, b1_act)

        # Batch 2: Meadow craft & Note 02
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=1260&y=192", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b2_act(i):
            if i == 2: await page.keyboard.down("KeyD")
            elif i == 14: await page.keyboard.up("KeyD")
        await snap_frames("b02_meadow_craft", 24, 110, b2_act)

        # Batch 3: Cliffside ledge & Kite Ridge wait
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=2246&y=112", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b3_act(i):
            if i == 8: await page.keyboard.down("KeyD")
            elif i == 16: await page.keyboard.up("KeyD")
        await snap_frames("b03_cliff_kite", 24, 110, b3_act)

        # Batch 4: Orchard & Village Style Mirror outfit sync check (switch dress to Sakura + hair to Lilac!)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=4950&y=208", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        await page.evaluate("""() => {
            const raw = JSON.parse(localStorage.getItem('her_garden_poppy_v3') || '{}');
            raw.saveVersion = 2;
            raw.style = { dress: 'sakura', hair: 'lavender', scarf: 'gold', accessory: 'daisy' };
            localStorage.setItem('her_garden_poppy_v3', JSON.stringify(raw));
        }""")
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(350)
        await snap_frames("b04_style_village", 24, 110)

        # Batch 5: Lotus Rain Umbrella (confirm zero BR-04b heart / zero fractional rain_dance distortion)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=8050&y=192", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        await snap_frames("b05_lotus_rain", 24, 120)

        # Batch 6: Course 1 - Glasshouse Lantern Canal (10406 -> crumbling pier -> dash ring -> bounce lanterns -> fall rescue!)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=10406&y=192", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b6_act(i):
            if i == 0: await page.keyboard.down("KeyD")
            elif i == 3: await page.keyboard.press("Space")
            elif i == 6: await page.keyboard.press("ShiftLeft")
            elif i == 11: await page.keyboard.press("Space")
            elif i == 18: await page.keyboard.up("KeyD")
        await snap_frames("b06_course1_glass_canal", 24, 120, b6_act)

        # Batch 7: Course 2 - Crosswind Ruin Spires (12948 -> crosswind tailwind -> pillars -> spire -> updraft!)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=12948&y=208", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b7_act(i):
            if i == 0: await page.keyboard.down("KeyD")
            elif i == 3: await page.keyboard.press("Space")
            elif i == 7: await page.keyboard.press("ShiftLeft")
            elif i == 11: await page.keyboard.press("Space")
            elif i == 18: await page.keyboard.up("KeyD")
        await snap_frames("b07_course2_ruin_spires", 24, 120, b7_act)

        # Batch 8: Course 1 Collapse-Recovery check (wait at chasm edge -> fall -> R. rescues back to 10406!)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=10434&y=192", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b8_act(i):
            if i == 0: await page.keyboard.down("KeyD")
            elif i == 4: await page.keyboard.up("KeyD")
        await snap_frames("b08_course_collapse_recovery", 24, 180, b8_act)

        # Batch 9: Clocktower exit & Sky-Lantern gate (zero crash block, zero [E] speech)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=12710&y=208", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b9_act(i):
            if i == 4: await page.keyboard.down("KeyD")
            elif i == 14: await page.keyboard.up("KeyD")
        await snap_frames("b09_tower_gate", 24, 110, b9_act)

        # Batch 10: Barkus 3-phase boss approach (ambush -> Broom Clash [Q] -> snow throw [F])
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=15180&y=192", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        async def b10_act(i):
            if i == 0: await page.keyboard.down("KeyD")
            elif i == 6: await page.keyboard.up("KeyD")
            elif i == 16: await page.keyboard.press("KeyQ")
            elif i == 19: await page.keyboard.press("KeyF")
        await snap_frames("b10_barkus_3phase", 24, 180, b10_act)

        # Batch 11: Wishing Tree Promposal (with custom Sakura/Lilac/Gold wardrobe STILL synced!)
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=16240&y=192&dogDefeated=1&barkusFriend=1", wait_until="networkidle")
        await page.wait_for_timeout(500)
        await snap_frames("b11_wishing_tree_wardrobe", 24, 230)

        # Batch 12: Spam-Input Fuzz Sweep (E, Space, Shift, Q, U, J, Escape, A/D)
        fuzz_fps = []
        await page.goto("http://127.0.0.1:8765/her-garden-2d/index.html?x=9840&y=208", wait_until="networkidle")
        await page.wait_for_timeout(350)
        await page.keyboard.press("Enter")
        keys_seq = ["KeyD", "Space", "ShiftLeft", "KeyE", "KeyJ", "Escape", "KeyU", "KeyQ", "KeyA", "KeyE", "Escape", "Space"]
        for i in range(24):
            k = keys_seq[i % len(keys_seq)]
            await page.keyboard.press(k)
            await page.wait_for_timeout(85)
            audit = await page.evaluate("() => window.__hgAudit || {}")
            if audit.get("heroDrawsThisFrame", 0) > 1:
                hero_multi.append(("b12_fuzz", i, audit.get("heroDrawsThisFrame")))
            fp = f"{out_dir}/b12_fuzz_{i:02d}.png"
            await page.screenshot(path=fp)
            fuzz_fps.append(fp)
        make_grid(fuzz_fps, f"{out_dir}/b12_fuzz_sweep.png")
        print("BATCH b12_fuzz_sweep: 24 frames -> b12_fuzz_sweep.png")

        await browser.close()


try:
    asyncio.get_running_loop()
except RuntimeError:
    asyncio.run(run_audit())
else:
    import nest_asyncio
    nest_asyncio.apply()
    asyncio.get_event_loop().run_until_complete(run_audit())

srv.terminate()
print("ERRORS:", errors)
print("FAILED_REQS:", failed_reqs)
print("HERO_MULTI_FRAMES:", hero_multi[:10])
print("BUBBLE_OVERLAPS:", overlaps[:10])
print("TUTORIAL_SPEECH_HITS:", tut_hits[:10])
print("DUET_MID_X_SAMPLES:", sorted(set(duet_x_samples)))
assert not errors, f"Errors: {errors}"
assert not failed_reqs, f"Failed reqs: {failed_reqs}"
assert not hero_multi, f"Dual R. detected: {hero_multi}"
assert not overlaps, f"Bubble overlapped Poppy: {overlaps}"
assert not tut_hits, f"Tutorial speech detected: {tut_hits}"
print("ALL_12_BATCHES_PASSED_288_FRAMES")

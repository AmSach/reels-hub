# Poppy's Garden (Her Garden 2D) - Canonical Project Rules

1. **Consistent Character Design & Rig Preservation:**
   - New animations, poses, and working props ARE allowed and encouraged, provided they strictly preserve the existing character designs, proportions, shading, and world aesthetic:
   - **Poppy:** Must use the canonical 48x48 rig (`tools/build_poppy_sheet.py` / `tools/build_festival_animations.py` `render_poppy_orig`) and `couple_duet_poppy_mask.png` silhouette parity so wardrobe colors work.
   - **R.:** Must use the canonical 48x48 rig (`tools/build_companion_action_sheet.py` `render_hero_orig`).
   - **Barkus:** Must use the canonical shaggy wolf-hound / mountain-shepherd rig (`tools/build_dog_boss_sheet.py` & `tools/build_festival_animations.py`: `soil_deep`/`soil_mid`/`soil_lit` coat, `cream_paper` chest ruff, `poppy_red` studded collar with `gold_glow` studs, tapered dark snout, bushy tail).
2. **Locked 270p Pixel-Art Aesthetic:**
   - Use ONLY the locked 48-color `data/palette.json`, crisp 1px 4-neighbor `#1b1224` (`ink_deep`) pixel outlines, and 270p 1:1 square pixel canvas (`image-rendering: pixelated`).
   - Never introduce off-model AI raster images, unoutlined vector gradients, or mismatched fonts.
3. **Repo Hygiene & Deployment:**
   - Keep `docs/STORY_AND_DIALOGUE_EDITOR_GUIDE.md` local-only (never commit or push).
   - Push strictly to `amsach` (`git push amsach main`, never `origin`).
   - Always follow `docs/DUAL_VOICE_DNA.md` (Say-It-Out-Loud Human Filter + Metaphor Cap) when touching dialogue or letters.

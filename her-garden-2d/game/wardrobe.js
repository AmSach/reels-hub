// Live Wardrobe, Hair Color, Scarf & Ear-Flower Customizer for Poppy!
// Re-palettes poppy_sheet.png ONCE per style change onto an offscreen canvas (~1.5ms),
// keeping 100% crisp pixel outlines, skin tones & animations across Poppy, water reflection,
// dash afterimages, cutscenes, AND letter/finale portraits!

export const DRESS_STYLES = [
  { id: "cream", label: "Cream", swatch: "#f7ecd8", main: [247, 236, 216], shade: [242, 214, 204] },
  { id: "sakura", label: "Sakura", swatch: "#f8c6d4", main: [248, 198, 212], shade: [228, 152, 180] },
  { id: "sky", label: "Sky", swatch: "#bfe3f4", main: [191, 227, 244], shade: [132, 184, 218] },
  { id: "sage", label: "Sage", swatch: "#c8e0c2", main: [200, 224, 194], shade: [134, 178, 140] },
  { id: "peach", label: "Peach", swatch: "#fdd2b4", main: [253, 210, 180], shade: [232, 160, 134] },
  { id: "velvet", label: "Midnight", swatch: "#54487e", main: [84, 72, 126], shade: [54, 44, 92] },
];

export const HAIR_STYLES = [
  { id: "walnut", label: "Walnut", swatch: "#4f2e2b", main: [79, 46, 43], mid: [134, 79, 59], hi: [167, 101, 72] },
  { id: "espresso", label: "Jet", swatch: "#261c26", main: [38, 28, 38], mid: [66, 52, 68], hi: [98, 82, 104] },
  { id: "auburn", label: "Auburn", swatch: "#8a4232", main: [138, 66, 50], mid: [182, 98, 68], hi: [216, 138, 92] },
  { id: "honey", label: "Honey", swatch: "#b88248", main: [184, 130, 72], mid: [218, 168, 98], hi: [244, 206, 134] },
  { id: "silver", label: "Silver", swatch: "#a6b4c8", main: [132, 146, 172], mid: [176, 192, 216], hi: [222, 232, 248] },
  { id: "lavender", label: "Lilac", swatch: "#7e68a2", main: [112, 86, 148], mid: [158, 128, 196], hi: [204, 180, 232] },
];

export const SCARF_STYLES = [
  { id: "poppy", label: "Poppy", swatch: "#d83e3b", main: [216, 62, 59], accent: [219, 128, 162], shade: [159, 80, 116] },
  { id: "gold", label: "Gold", swatch: "#e5a038", main: [229, 160, 56], accent: [250, 214, 114], shade: [178, 108, 36] },
  { id: "teal", label: "Teal", swatch: "#3d8ea8", main: [61, 142, 168], accent: [148, 214, 232], shade: [40, 92, 118] },
  { id: "lilac", label: "Lilac", swatch: "#9874c8", main: [152, 116, 200], accent: [218, 188, 244], shade: [104, 70, 148] },
  { id: "cream", label: "Silk", swatch: "#fff4e2", main: [246, 236, 222], accent: [248, 188, 200], shade: [204, 184, 176] },
];

export const EAR_ACCESSORIES = [
  { id: "bow", label: "Classic Bow" },
  { id: "poppy", label: "Poppy by Ear" },
  { id: "sakura", label: "Sakura Ear" },
  { id: "daisy", label: "Daisy Crown" },
  { id: "star", label: "Star Clip" },
  { id: "lantern", label: "Lantern Pin" },
];

export const DEFAULT_STYLE = {
  dress: "cream",
  hair: "walnut",
  scarf: "poppy",
  accessory: "poppy", // Show lovely scarlet poppy behind ear right out of the box? Default "bow" so player sees instant change!
};
DEFAULT_STYLE.accessory = "bow";

// Cozy gilded Vanity Mirror stations spread across the valley (+ Forever Pier!).
export const WARDROBE_MIRRORS = [
  { id: "wm-meadow", x: 286, y: 208, label: "Morning Mirror" },
  { id: "wm-orchard", x: 5018, y: 208, label: "Florist's Style Mirror" },
  { id: "wm-bamboo", x: 6816, y: 192, label: "Bamboo Mirror" },
  { id: "wm-glass", x: 9298, y: 208, label: "Glasshouse Vanity" },
  { id: "wm-pier", x: 16642, y: 192, label: "Pier Mirror" },
];

// Fast cached pixel-palette swap (takes ~1.5ms once per outfit change, 0ms per frame!).
export function buildStyledPoppySheet(baseImg, style) {
  const dress = DRESS_STYLES.find((d) => d.id === style.dress) || DRESS_STYLES[0];
  const hair = HAIR_STYLES.find((h) => h.id === style.hair) || HAIR_STYLES[0];
  const scarf = SCARF_STYLES.find((s) => s.id === style.scarf) || SCARF_STYLES[0];

  if (dress.id === "cream" && hair.id === "walnut" && scarf.id === "poppy") {
    return baseImg;
  }

  const off = document.createElement("canvas");
  off.width = baseImg.width;
  off.height = baseImg.height;
  const octx = off.getContext("2d");
  octx.imageSmoothingEnabled = false;
  octx.drawImage(baseImg, 0, 0);
  const imgData = octx.getImageData(0, 0, off.width, off.height);
  const px = imgData.data;

  const matchRgb = (r, g, b, tr, tg, tb) =>
    Math.abs(r - tr) <= 3 && Math.abs(g - tg) <= 3 && Math.abs(b - tb) <= 3;

  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 128) continue;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (matchRgb(r, g, b, 247, 236, 216)) { [px[i], px[i + 1], px[i + 2]] = dress.main; }
    else if (matchRgb(r, g, b, 242, 214, 204)) { [px[i], px[i + 1], px[i + 2]] = dress.shade; }
    else if (matchRgb(r, g, b, 79, 46, 43)) { [px[i], px[i + 1], px[i + 2]] = hair.main; }
    else if (matchRgb(r, g, b, 134, 79, 59)) { [px[i], px[i + 1], px[i + 2]] = hair.mid; }
    else if (matchRgb(r, g, b, 167, 101, 72)) { [px[i], px[i + 1], px[i + 2]] = hair.hi; }
    else if (matchRgb(r, g, b, 216, 62, 59)) { [px[i], px[i + 1], px[i + 2]] = scarf.main; }
    else if (matchRgb(r, g, b, 219, 128, 162)) { [px[i], px[i + 1], px[i + 2]] = scarf.accent; }
    else if (matchRgb(r, g, b, 159, 80, 116)) { [px[i], px[i + 1], px[i + 2]] = scarf.shade; }
  }
  octx.putImageData(imgData, 0, 0);
  return off;
}

// Step 1: Masked palette swap for couple_duet_sheet.png so Poppy keeps her custom dress,
// hair, and scarf in EVERY hug, rain dance, skate, lantern paint, chapter, and promposal
// without ever dyeing R.'s walnut hair!
export function buildStyledDuetSheet(baseImg, maskImg, style) {
  if (!baseImg) return baseImg;
  const dress = DRESS_STYLES.find((d) => d.id === style.dress) || DRESS_STYLES[0];
  const hair = HAIR_STYLES.find((h) => h.id === style.hair) || HAIR_STYLES[0];
  const scarf = SCARF_STYLES.find((s) => s.id === style.scarf) || SCARF_STYLES[0];

  if (!maskImg || (dress.id === "cream" && hair.id === "walnut" && scarf.id === "poppy")) {
    return baseImg;
  }

  const w = baseImg.width;
  const h = baseImg.height;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");
  octx.imageSmoothingEnabled = false;
  octx.drawImage(baseImg, 0, 0);

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext("2d");
  mctx.imageSmoothingEnabled = false;
  mctx.drawImage(maskImg, 0, 0, w, h);

  const imgData = octx.getImageData(0, 0, w, h);
  const maskData = mctx.getImageData(0, 0, w, h).data;
  const px = imgData.data;

  const matchRgb = (r, g, b, tr, tg, tb) =>
    Math.abs(r - tr) <= 3 && Math.abs(g - tg) <= 3 && Math.abs(b - tb) <= 3;

  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 128 || maskData[i] < 128) continue;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (matchRgb(r, g, b, 247, 236, 216)) { [px[i], px[i + 1], px[i + 2]] = dress.main; }
    else if (matchRgb(r, g, b, 242, 214, 204)) { [px[i], px[i + 1], px[i + 2]] = dress.shade; }
    else if (matchRgb(r, g, b, 79, 46, 43)) { [px[i], px[i + 1], px[i + 2]] = hair.main; }
    else if (matchRgb(r, g, b, 134, 79, 59)) { [px[i], px[i + 1], px[i + 2]] = hair.mid; }
    else if (matchRgb(r, g, b, 167, 101, 72)) { [px[i], px[i + 1], px[i + 2]] = hair.hi; }
    else if (matchRgb(r, g, b, 216, 62, 59)) { [px[i], px[i + 1], px[i + 2]] = scarf.main; }
    else if (matchRgb(r, g, b, 219, 128, 162)) { [px[i], px[i + 1], px[i + 2]] = scarf.accent; }
    else if (matchRgb(r, g, b, 159, 80, 116)) { [px[i], px[i + 1], px[i + 2]] = scarf.shade; }
  }
  octx.putImageData(imgData, 0, 0);
  return off;
}

// Draw live cute pixel flower/clip/crown tucked cleanly behind Poppy's ear (far left of her face)!
export function drawEarAccessory(targetCtx, accessoryId, crouch, time) {
  if (!accessoryId || accessoryId === "bow") return;
  const oy = (crouch ? 5 : 0) - 2;
  // Step 1: Soften accessory bob to a gentle breeze rhythm (~2.2 rad/s).
  const bob = Math.sin(time * 2.2) > 0.7 ? -1 : 0;
  if (accessoryId === "poppy") {
    // Lush scarlet poppy tucked softly behind Poppy's ear on the side hair (clear of eyes!).
    targetCtx.fillStyle = "#1b1224";
    targetCtx.fillRect(-10, -31 + oy, 7, 7);
    targetCtx.fillStyle = "#d83e3b";
    targetCtx.fillRect(-9, -30 + oy, 5, 5);
    targetCtx.fillStyle = "#f26b4a";
    targetCtx.fillRect(-9, -30 + oy, 3, 3);
    targetCtx.fillStyle = "#fad672";
    targetCtx.fillRect(-7, -28 + oy, 2, 2);
    targetCtx.fillStyle = "#5c8c42";
    targetCtx.fillRect(-11, -26 + oy, 2, 2);
  } else if (accessoryId === "sakura") {
    targetCtx.fillStyle = "#1b1224";
    targetCtx.fillRect(-10, -31 + oy, 7, 6);
    targetCtx.fillStyle = "#f8bcc8";
    targetCtx.fillRect(-9, -30 + oy, 5, 4);
    targetCtx.fillStyle = "#fff4e2";
    targetCtx.fillRect(-8, -29 + oy, 2, 2);
    targetCtx.fillStyle = "#db80a2";
    targetCtx.fillRect(-7, -28 + oy, 1, 1);
  } else if (accessoryId === "daisy") {
    // Delicate full headband crown of tiny white daisies across the top of her hair!
    for (const [dx, dy] of [[-7, -34], [-2, -36], [3, -34]]) {
      targetCtx.fillStyle = "#5c8c42";
      targetCtx.fillRect(dx - 2, dy + 1 + oy, 5, 1);
      targetCtx.fillStyle = "#fff4e2";
      targetCtx.fillRect(dx - 1, dy - 1 + oy, 3, 3);
      targetCtx.fillStyle = "#fad672";
      targetCtx.fillRect(dx, dy + oy, 1, 1);
    }
  } else if (accessoryId === "star") {
    targetCtx.fillStyle = "#1b1224";
    targetCtx.fillRect(-9, -31 + oy + bob, 5, 5);
    targetCtx.fillStyle = "#fad672";
    targetCtx.fillRect(-7, -31 + oy + bob, 1, 5);
    targetCtx.fillRect(-9, -29 + oy + bob, 5, 1);
    targetCtx.fillStyle = "#fff4e2";
    targetCtx.fillRect(-7, -29 + oy + bob, 1, 1);
  } else if (accessoryId === "lantern") {
    // Secret glowing golden firefly hairpin + soft halo behind ear!
    targetCtx.fillStyle = "rgba(250, 214, 114, 0.35)";
    targetCtx.fillRect(-11, -33 + oy + bob, 8, 8);
    targetCtx.fillStyle = "#e59638";
    targetCtx.fillRect(-8, -30 + oy + bob, 3, 4);
    targetCtx.fillStyle = "#fad672";
    targetCtx.fillRect(-8, -29 + oy + bob, 3, 2);
    targetCtx.fillStyle = "#fff4e2";
    targetCtx.fillRect(-7, -29 + oy + bob, 1, 1);
  }
}

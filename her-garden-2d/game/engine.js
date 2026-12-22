import {
  BIOMES,
  LANTERN_WHISPERS,
  LETTERS,
  MEMORY_STARS,
  PERSONAL_CONFIG,
  SECRET_LETTER_13,
  WORLD_WIDTH,
  biomeAt,
  buildPathSummary,
  detectStoryMode,
  getClimaxPayload,
  getReactivePostscript,
} from "./story_pack.js";
import {
  CRUMBLING_BRIDGES,
  INITIAL_BUNNIES,
  LANDMARKS,
  LANTERNS,
  LILYPADS,
  MOVING_PLATFORMS,
  MUSHROOMS,
  SCATTER,
  SHRINE_FINALE_X,
  STATIC_PLATFORMS,
  TERRAIN_SPANS,
  THORNS,
  WATER_ZONES,
  groundYAt,
  waterZoneAt,
} from "./level.js";
import { GardenAudio } from "./audio.js";

// Step 1: Virtual SNES-era resolution, palette, and crisp 3x5 bitmap font.
const VIRTUAL_W = 480;
const VIRTUAL_H = 270;
const TILE = 16;
const DOLL_SIZE = 48;
const SAVE_KEY = "her_garden_poppy_v2";
const STORY_MODE = detectStoryMode();

const PAL = {
  inkDeep: "#1b1224",
  inkPlum: "#2c1b33",
  skyCream: "#fce4bc",
  cloudShadow: "#c99cae",
  cloudLit: "#fff4e2",
  creamPaper: "#f7ecd8",
  sakuraMid: "#db80a2",
  sakuraLit: "#f8bcc8",
  poppyRed: "#d83e3b",
  goldAmber: "#e59638",
  goldGlow: "#fad672",
  waterDeep: "#1e3b68",
  waterMid: "#316794",
  waterBright: "#58a0c4",
  waterFoam: "#c9ebf2",
  midPine: "#2e5c5c",
};

// Map symbolic expression names to exact [col, row] inside assets/world/poppy_sheet.png.
const POPPY_EXPRS = {
  happy: [0, 5],
  blush: [1, 5],
  surprised: [2, 5],
  thoughtful: [3, 5],
  ouch: [4, 5],
  sad: [5, 5],
  sparkle: [6, 5],
  proposal_yes: [7, 5],
  pickup: [5, 4],
  bouquet: [6, 4],
  celebrate: [7, 4],
  sit: [4, 6],
  hug_letter: [5, 6],
  look_back: [6, 6],
  wave: [5, 0],
  yawn: [4, 0],
  soft_smile: [2, 0],
};

const FONT_3X5 = {
  A: [".#.", "#.#", "###", "#.#", "#.#"],
  B: ["##.", "#.#", "##.", "#.#", "##."],
  C: [".##", "#..", "#..", "#..", ".##"],
  D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"],
  F: ["###", "#..", "##.", "#..", "#.."],
  G: [".##", "#..", "#.#", "#.#", ".##"],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  J: ["..#", "..#", "..#", "#.#", ".#."],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"],
  L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"],
  N: ["#.#", "###", "###", "###", "#.#"],
  O: [".#.", "#.#", "#.#", "#.#", ".#."],
  P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", ".##", "..#"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"],
  S: [".##", "#..", ".#.", "..#", "##."],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"],
  V: ["#.#", "#.#", "#.#", "#.#", ".#."],
  W: ["#.#", "#.#", "###", "###", "#.#"],
  X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."],
  Z: ["###", "..#", ".#.", "#..", "###"],
  "0": [".#.", "#.#", "#.#", "#.#", ".#."],
  "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["##.", "..#", ".#.", "#..", "###"],
  "3": ["##.", "..#", ".#.", "..#", "##."],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "5": ["###", "#..", "##.", "..#", "##."],
  "6": [".##", "#..", "###", "#.#", ".#."],
  "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": [".#.", "#.#", ".#.", "#.#", ".#."],
  "9": [".#.", "#.#", ".##", "..#", "##."],
  "/": ["..#", "..#", ".#.", "#..", "#.."],
  "-": ["...", "...", "###", "...", "..."],
  ":": ["...", ".#.", "...", ".#.", "..."],
  ".": ["...", "...", "...", "...", ".#."],
  " ": ["...", "...", "...", "...", "..."],
};

function drawPixelText(targetCtx, x, y, text, color, shadowColor) {
  let cursor = Math.round(x);
  const pyBase = Math.round(y);
  const upper = String(text).toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    const glyph = FONT_3X5[upper[i]] || FONT_3X5[" "];
    for (let row = 0; row < 5; row++) {
      const bits = glyph[row];
      for (let col = 0; col < 3; col++) {
        if (bits[col] !== "#") continue;
        if (shadowColor) {
          targetCtx.fillStyle = shadowColor;
          targetCtx.fillRect(cursor + col + 1, pyBase + row + 1, 1, 1);
        }
        targetCtx.fillStyle = color;
        targetCtx.fillRect(cursor + col, pyBase + row, 1, 1);
      }
    }
    cursor += 4;
  }
}

// Step 2: Load preserved Phase 0 assets + upgraded Poppy sprite/emotes + Phase 1 world assets.
const ASSET_MANIFEST = {
  skyMorning: "./assets/phase0/parallax_0_sky.png",
  skySunset: "./assets/world/sky_sunset.png",
  skyTwilight: "./assets/world/sky_twilight.png",
  skyMoonlit: "./assets/world/sky_moonlit.png",
  clouds: "./assets/phase0/parallax_1_clouds.png",
  horizon: "./assets/phase0/parallax_2_horizon.png",
  midHills: "./assets/phase0/parallax_3_mid_hills.png",
  nearTerrace: "./assets/phase0/parallax_4_near_terrace.png",
  foreground: "./assets/phase0/parallax_6_foreground.png",
  tiles: "./assets/world/tiles_world.png",
  poppy: "./assets/world/poppy_sheet.png",
  emotes: "./assets/world/poppy_emotes.png",
  windmill: "./assets/phase0/windmill.png",
  windmillBlades8: "./assets/world/windmill_blades_8.png",
  sakura: "./assets/phase0/sakura_tree.png",
  mailbox: "./assets/phase0/mailbox.png",
  lantern: "./assets/phase0/stone_lantern.png",
  torii: "./assets/phase0/torii_gate.png",
  bunny: "./assets/phase0/bunny_sheet.png",
  envelope: "./assets/phase0/envelope_glow.png",
  boat: "./assets/phase0/paper_boat.png",
  wishingTree: "./assets/world/wishing_tree.png",
  shrineArch: "./assets/world/shrine_arch.png",
  willow: "./assets/world/willow_tree.png",
  bamboo: "./assets/world/bamboo_cluster.png",
  ruinArch: "./assets/world/ruin_arch.png",
  koi: "./assets/world/koi_sheet.png",
  bird: "./assets/world/bird_sheet.png",
  hearts: "./assets/world/heart_hud.png",
};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Missing asset: " + url));
    img.src = url;
  });
}

// Step 3: Canvases, audio, portrait renderers, and state.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const reflectCanvas = document.createElement("canvas");
reflectCanvas.width = VIRTUAL_W;
reflectCanvas.height = VIRTUAL_H;
const reflectCtx = reflectCanvas.getContext("2d");
reflectCtx.imageSmoothingEnabled = false;

const flipCanvas = document.createElement("canvas");
flipCanvas.width = VIRTUAL_W;
flipCanvas.height = 76;
const flipCtx = flipCanvas.getContext("2d");
flipCtx.imageSmoothingEnabled = false;

const lightCanvas = document.createElement("canvas");
lightCanvas.width = VIRTUAL_W;
lightCanvas.height = VIRTUAL_H;
const lightCtx = lightCanvas.getContext("2d");
lightCtx.imageSmoothingEnabled = false;

const letterPortraitCtx = document.getElementById("letterPortrait").getContext("2d");
letterPortraitCtx.imageSmoothingEnabled = false;
const climaxPortraitCtx = document.getElementById("climaxPortrait").getContext("2d");
climaxPortraitCtx.imageSmoothingEnabled = false;

const audio = new GardenAudio();
const imgs = {};
const keys = new Set();

function makeDefaultStats() {
  return {
    foundIds: new Set(),
    skippedIds: new Set(),
    returnedIds: new Set(),
    bookmarkedIds: new Set(),
    litLanternIds: new Set(["l-meadow-1"]),
    memoryIds: new Set(),
    choices: {},
    answer: null, // null | "yes" | "talk"
    thornHits: 0,
    ripplesCount: 0,
    windCalls: 0,
    finaleShown: false,
    finaleDismissed: false,
  };
}

const runtime = {
  time: 0,
  cloudDrift: 0,
  camX: 0,
  hitstop: 0,
  shake: 0,
  crt: false,
  modalOpen: false,
  activeLetterId: null,
  drawerOpen: false,
  lastBiomeId: "meadow",
  whisperTimer: 0,
  toastTimer: 0,
  respawnFade: 0,
  deathSeq: null, // null | { phase: 'tumble'|'iris_close'|'iris_open', timer, reason, fullReset, cx, cy }
  climaxStage: "ask", // ask | oneMore | yes | talk
  climaxExpr: "blush",
  stats: makeDefaultStats(),
  checkpoint: { x: 152, y: 208, id: "l-meadow-1" },
  player: {
    x: 152,
    y: 208,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    inWater: false,
    wasInWater: false,
    wallSlideDir: 0,
    airJumps: 1,
    coyote: 0,
    jumpBuffer: 0,
    crouch: false,
    twirlTimer: 0,
    pickupTimer: 0,
    landTimer: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    hearts: 3,
    animTime: 0,
    idleTime: 0,
    ridingId: null,
    scaleX: 1,
    scaleY: 1,
    deathSpin: 0,
    // Poppy's live facial expression & floating emote bubble!
    expr: null,
    exprTimer: 0,
    emoteIdx: -1,
    emoteTimer: 0,
    celebrating: false,
  },
  lanterns: LANTERNS.map((l) => ({ ...l })),
  bridges: CRUMBLING_BRIDGES.map((b) => ({ ...b, state: "idle", timer: 0 })),
  mushrooms: MUSHROOMS.map((m) => ({ ...m, squash: 0 })),
  lilypads: LILYPADS.map((lp, idx) => ({ ...lp, dip: 0, phase: idx * 0.7 })),
  moving: MOVING_PLATFORMS.map((mp) => ({ ...mp, x: mp.x0, y: mp.y0, prevX: mp.x0, prevY: mp.y0 })),
  bunnies: INITIAL_BUNNIES.map((b, i) => ({ ...b, hopTimer: i * 0.9 })),
  scatterBend: SCATTER.map(() => 0),
  koiFish: [],
  swallows: [],
  petals: [],
  fireflies: [],
  dust: [],
  ripples: [],
  skyLanterns: [],
  windRibbons: [],
  confetti: [],
  bubbleTimer: 0,
  lanternSpawnTimer: 0,
};

for (const wz of WATER_ZONES) {
  if (!wz.koi) continue;
  runtime.koiFish.push({
    x: wz.x0 + 48,
    homeX: wz.x0 + (wz.x1 - wz.x0) * 0.5,
    span: (wz.x1 - wz.x0) * 0.36,
    surfaceY: wz.surfaceY,
    timer: Math.random() * 3.5,
    active: false,
    vy: 0,
    y: wz.surfaceY + 6,
    dir: 1,
  });
}
for (let i = 0; i < 6; i++) {
  runtime.swallows.push({
    x: Math.random() * VIRTUAL_W,
    y: 26 + Math.random() * 54,
    speed: 14 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
  });
}
for (let i = 0; i < 38; i++) {
  runtime.petals.push({
    x: Math.random() * VIRTUAL_W,
    y: Math.random() * VIRTUAL_H,
    vx: 10 + Math.random() * 14,
    vy: 12 + Math.random() * 12,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? PAL.sakuraLit : i % 3 === 1 ? PAL.sakuraMid : PAL.creamPaper,
    transient: false,
  });
}
for (let i = 0; i < 42; i++) {
  runtime.fireflies.push({
    x: Math.random() * WORLD_WIDTH,
    y: 96 + Math.random() * 106,
    phase: Math.random() * Math.PI * 2,
    speed: 0.9 + Math.random() * 1.4,
  });
}

function setPoppyMood(expr, emoteIdx = -1, duration = 1.8) {
  const p = runtime.player;
  p.expr = expr;
  p.exprTimer = duration;
  if (emoteIdx >= 0) {
    p.emoteIdx = emoteIdx;
    p.emoteTimer = Math.max(1.4, duration);
  }
}

function drawPortrait(targetCtx, exprName) {
  if (!imgs.poppy) return;
  const [col, row] = POPPY_EXPRS[exprName] || POPPY_EXPRS.happy;
  targetCtx.clearRect(0, 0, 96, 96);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(imgs.poppy, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, 0, 0, 96, 96);
}

// Step 4: Persistence helpers.
function saveProgress() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        foundIds: Array.from(runtime.stats.foundIds),
        skippedIds: Array.from(runtime.stats.skippedIds),
        returnedIds: Array.from(runtime.stats.returnedIds),
        bookmarkedIds: Array.from(runtime.stats.bookmarkedIds),
        litLanternIds: Array.from(runtime.stats.litLanternIds),
        memoryIds: Array.from(runtime.stats.memoryIds),
        choices: runtime.stats.choices,
        answer: runtime.stats.answer,
        thornHits: runtime.stats.thornHits,
        ripplesCount: runtime.stats.ripplesCount,
        windCalls: runtime.stats.windCalls,
      })
    );
  } catch (_err) {
    // Optional storage.
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    runtime.stats.foundIds = new Set(d.foundIds || []);
    runtime.stats.skippedIds = new Set(d.skippedIds || []);
    runtime.stats.returnedIds = new Set(d.returnedIds || []);
    runtime.stats.bookmarkedIds = new Set(d.bookmarkedIds || []);
    runtime.stats.litLanternIds = new Set(d.litLanternIds || ["l-meadow-1"]);
    runtime.stats.memoryIds = new Set(d.memoryIds || []);
    runtime.stats.choices = d.choices || {};
    runtime.stats.answer = d.answer || null;
    runtime.stats.thornHits = Number(d.thornHits || 0);
    runtime.stats.ripplesCount = Number(d.ripplesCount || 0);
    runtime.stats.windCalls = Number(d.windCalls || 0);
    for (const l of runtime.lanterns) l.lit = runtime.stats.litLanternIds.has(l.id);
  } catch (_err) {
    // Corrupt save ignored cleanly.
  }
}

// Step 5: UI overlays (Whisper, Toast, Letter w/ Interactive Choices, Journal, Prom-posal/Proposal Climax).
function showWhisper(text, duration = 4.4) {
  runtime.whisperTimer = duration;
  const el = document.getElementById("whisperBar");
  el.textContent = text;
  el.classList.add("on");
}

function showToast(text, duration = 2.4) {
  runtime.toastTimer = duration;
  const el = document.getElementById("toast");
  el.textContent = text;
  el.classList.add("on");
}

function syncHeaderCounters() {
  document.getElementById("waxCount").textContent = `${runtime.stats.foundIds.size}/${LETTERS.length}`;
  document.getElementById("starCount").textContent = `${runtime.stats.memoryIds.size}/${MEMORY_STARS.length}`;
  const kept = runtime.stats.bookmarkedIds.size;
  document.getElementById("journalBtn").textContent = kept > 0 ? `Journal (${kept})` : "Journal [J]";
}

function renderLetterChoices(_letter) {
  // Letters stay pure clean stationery (no quiz pill boxes inside envelopes).
  const box = document.getElementById("choiceBox");
  if (box) {
    box.innerHTML = "";
    box.hidden = true;
  }
}

function applyAtmosphereChoice(choiceId) {
  if (choiceId === "lanterns") {
    for (let i = 0; i < 10; i++) {
      runtime.skyLanterns.push({
        x: runtime.player.x + (Math.random() - 0.3) * 320,
        y: 190 - Math.random() * 60,
        vy: 14 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
      });
    }
  } else if (choiceId === "petals") {
    for (let i = 0; i < 22; i++) {
      runtime.petals.push({
        x: Math.random() * VIRTUAL_W,
        y: Math.random() * VIRTUAL_H,
        vx: 16 + Math.random() * 16,
        vy: 16 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? PAL.sakuraLit : PAL.sakuraMid,
        transient: false,
      });
    }
  } else if (choiceId === "fireflies") {
    for (let i = 0; i < 28; i++) {
      runtime.fireflies.push({
        x: 2400 + Math.random() * 3200,
        y: 92 + Math.random() * 104,
        phase: Math.random() * Math.PI * 2,
        speed: 1.0 + Math.random() * 1.4,
      });
    }
  }
}

function openLetter(letter) {
  const isNew = !runtime.stats.foundIds.has(letter.id);
  if (isNew) {
    if (runtime.stats.skippedIds.has(letter.id)) {
      runtime.stats.returnedIds.add(letter.id);
      runtime.stats.skippedIds.delete(letter.id);
    }
    runtime.stats.foundIds.add(letter.id);
    runtime.player.pickupTimer = 0.85;
    setPoppyMood(letter.expression || "sparkle", letter.emote ?? 0, 2.8);
    audio.playLetterOpen();
    spawnBurstPetals(letter.x + 10 - runtime.camX, letter.y + 8, 12);
    saveProgress();
    syncHeaderCounters();
  } else {
    setPoppyMood(letter.expression || "soft_smile", letter.emote ?? 0, 2.0);
  }
  runtime.activeLetterId = letter.id;
  runtime.modalOpen = true;
  drawPortrait(letterPortraitCtx, letter.expression || "happy");
  document.getElementById("letterMeta").textContent = `${letter.title} - ${letter.landmark.toUpperCase()}`;
  document.getElementById("letterSalutation").textContent = letter.salutation;
  const bodyEl = document.getElementById("letterParagraphs");
  bodyEl.innerHTML = "";
  for (const para of letter.paragraphs) {
    const p = document.createElement("p");
    p.textContent = para;
    bodyEl.appendChild(p);
  }
  const postText = getReactivePostscript(runtime.stats, letter);
  const postEl = document.getElementById("letterPostscript");
  if (postText) {
    postEl.textContent = postText;
    postEl.hidden = false;
  } else {
    postEl.hidden = true;
  }
  renderLetterChoices(letter);
  document.getElementById("letterSign").textContent = `- ${letter.sign}`;
  document.getElementById("bookmarkBtn").textContent = runtime.stats.bookmarkedIds.has(letter.id)
    ? "Kept in journal"
    : "Keep this letter";
  document.getElementById("letterModal").classList.add("open");
}

function closeLetterModal() {
  runtime.modalOpen = false;
  runtime.activeLetterId = null;
  document.getElementById("letterModal").classList.remove("open");
}

function renderJournalDrawer() {
  const list = document.getElementById("journalList");
  list.innerHTML = "";
  for (const letter of LETTERS) {
    const found = runtime.stats.foundIds.has(letter.id);
    const kept = runtime.stats.bookmarkedIds.has(letter.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `journal-card ${found ? "found" : "locked"} ${kept ? "kept" : ""}`;
    if (found) {
      btn.innerHTML = `<strong>${letter.title}</strong><span>${letter.landmark}${kept ? " - Kept" : ""}</span>`;
      btn.addEventListener("click", () => {
        toggleDrawer(false);
        openLetter(letter);
      });
    } else {
      btn.innerHTML = `<strong>${String(letter.index).padStart(2, "0")}. Unopened</strong><span>Follow the wind [G]</span>`;
      btn.disabled = true;
    }
    list.appendChild(btn);
  }
  if (runtime.stats.memoryIds.size > 0) {
    const head = document.createElement("div");
    head.className = "journal-subhead";
    head.textContent = `Memory Stars (${runtime.stats.memoryIds.size}/${MEMORY_STARS.length})`;
    list.appendChild(head);
    for (const ms of MEMORY_STARS) {
      if (!runtime.stats.memoryIds.has(ms.id)) continue;
      const card = document.createElement("div");
      card.className = "journal-card found kept";
      card.innerHTML = `<strong>${ms.biome.toUpperCase()}</strong><span>${ms.line}</span>`;
      list.appendChild(card);
    }
  }
}

function toggleDrawer(force) {
  const next = typeof force === "boolean" ? force : !runtime.drawerOpen;
  runtime.drawerOpen = next;
  if (next) renderJournalDrawer();
  document.getElementById("journalDrawer").classList.toggle("open", next);
}

function launchCelebration() {
  audio.playFinale(true);
  runtime.player.celebrating = true;
  setPoppyMood("proposal_yes", 0, 8.0);
  for (let i = 0; i < 24; i++) {
    runtime.skyLanterns.push({
      x: 5340 + Math.random() * 400,
      y: 196 - Math.random() * 34,
      vy: 16 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 64; i++) {
    runtime.confetti.push({
      x: 5440 + Math.random() * 260,
      y: 30 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 32,
      vy: 18 + Math.random() * 26,
      color: i % 3 === 0 ? PAL.goldGlow : i % 3 === 1 ? PAL.sakuraLit : PAL.poppyRed,
      life: 0,
      maxLife: 4.5 + Math.random() * 2.5,
    });
  }
}

function renderClimaxStage(stage) {
  runtime.climaxStage = stage;
  const payload = getClimaxPayload(STORY_MODE, runtime.stats);
  const ey = document.getElementById("climaxEyebrow");
  const ti = document.getElementById("climaxTitle");
  const bd = document.getElementById("climaxBody");
  const ex = document.getElementById("climaxExtra");
  const sg = document.getElementById("climaxSign");
  const chips = document.getElementById("climaxChips");
  const acts = document.getElementById("climaxActions");
  const sec = document.getElementById("secretLetterBox");

  chips.innerHTML = "";
  acts.innerHTML = "";
  sec.hidden = true;
  ey.textContent = payload.eyebrow;
  sg.textContent = payload.sign;

  const mkBtn = (label, cls, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `paper-btn ${cls || ""}`;
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  };

  if (stage === "ask") {
    runtime.climaxExpr = "blush";
    drawPortrait(climaxPortraitCtx, "blush");
    ti.textContent = payload.question;
    bd.textContent = payload.lead;
    ex.textContent =
      runtime.stats.foundIds.size < LETTERS.length
        ? `${runtime.stats.foundIds.size} of ${LETTERS.length} envelopes opened so far. Take your time.`
        : "You opened all twelve letters before walking under the branches.";
    acts.appendChild(
      mkBtn("Yes!", "primary yes-btn", () => {
        runtime.stats.answer = "yes";
        saveProgress();
        launchCelebration();
        renderClimaxStage("yes");
      })
    );
    acts.appendChild(mkBtn("Tell me one more thing", "", () => renderClimaxStage("oneMore")));
    if (runtime.stats.foundIds.size < LETTERS.length) {
      acts.appendChild(
        mkBtn("Find the rest first", "", () => {
          closeFinale(true);
          triggerGuidingWind();
        })
      );
    }
    acts.appendChild(
      mkBtn("Let us talk in person", "", () => {
        runtime.stats.answer = "talk";
        setPoppyMood("thoughtful", 0, 3.0);
        saveProgress();
        renderClimaxStage("talk");
      })
    );
  } else if (stage === "oneMore") {
    runtime.climaxExpr = "hug_letter";
    drawPortrait(climaxPortraitCtx, "hug_letter");
    ti.textContent = "Just one honest thing before you answer,";
    bd.textContent = payload.oneMoreThing;
    ex.textContent = `And whenever you are ready: ${payload.question}`;
    acts.appendChild(
      mkBtn("Yes!", "primary yes-btn", () => {
        runtime.stats.answer = "yes";
        saveProgress();
        launchCelebration();
        renderClimaxStage("yes");
      })
    );
    acts.appendChild(mkBtn("Back", "", () => renderClimaxStage("ask")));
  } else if (stage === "yes") {
    runtime.climaxExpr = "proposal_yes";
    drawPortrait(climaxPortraitCtx, "proposal_yes");
    ey.textContent = payload.eventTag;
    ti.textContent = payload.yesTitle;
    bd.textContent = payload.yesBody;
    ex.textContent = PERSONAL_CONFIG.chapterDate
      ? `Saved memory - ${PERSONAL_CONFIG.chapterDate}`
      : "Take a screenshot or copy your keepsake summary below.";
    for (const label of buildPathSummary(runtime.stats)) {
      const chip = document.createElement("span");
      chip.className = "finale-chip";
      chip.textContent = label;
      chips.appendChild(chip);
    }
    if (runtime.stats.foundIds.size >= LETTERS.length) {
      sec.hidden = false;
      document.getElementById("secretTitle").textContent = SECRET_LETTER_13.title;
      document.getElementById("secretSalutation").textContent = SECRET_LETTER_13.salutation;
      const sp = document.getElementById("secretParagraphs");
      sp.innerHTML = "";
      for (const line of SECRET_LETTER_13.paragraphs) {
        const p = document.createElement("p");
        p.textContent = line;
        sp.appendChild(p);
      }
      document.getElementById("secretSign").textContent = `- ${SECRET_LETTER_13.sign}`;
    }
    acts.appendChild(
      mkBtn("Copy keepsake", "", () => {
        const summary = `${payload.eventTag}\n${payload.question} -> YES!\n${buildPathSummary(runtime.stats).join(" | ")}`;
        navigator.clipboard?.writeText(summary).catch(() => {});
        showToast("Keepsake copied to clipboard", 2.2);
      })
    );
    acts.appendChild(mkBtn("Keep wandering", "", () => closeFinale(true)));
    acts.appendChild(mkBtn("Walk again", "primary", resetWalk));
  } else {
    runtime.climaxExpr = "thoughtful";
    drawPortrait(climaxPortraitCtx, "thoughtful");
    ti.textContent = "Whenever you are ready.";
    bd.textContent = payload.talkReply;
    ex.textContent = "Nothing disappears here. Take all the time you want.";
    acts.appendChild(mkBtn("Keep wandering", "primary", () => closeFinale(true)));
    acts.appendChild(mkBtn("Open question again", "", () => renderClimaxStage("ask")));
  }
}

function openFinale() {
  runtime.stats.finaleShown = true;
  runtime.modalOpen = true;
  setPoppyMood("blush", 0, 5.0);
  renderClimaxStage(runtime.stats.answer === "yes" ? "yes" : "ask");
  document.getElementById("finaleModal").classList.add("open");
}

function closeFinale(keepWandering = true) {
  runtime.modalOpen = false;
  document.getElementById("finaleModal").classList.remove("open");
  if (keepWandering) runtime.stats.finaleDismissed = true;
}

function resetWalk() {
  localStorage.removeItem(SAVE_KEY);
  runtime.stats = makeDefaultStats();
  runtime.checkpoint = { x: 152, y: 208, id: "l-meadow-1" };
  runtime.player.x = 152;
  runtime.player.y = 208;
  runtime.player.vx = 0;
  runtime.player.vy = 0;
  runtime.player.hearts = 3;
  runtime.player.deathSpin = 0;
  runtime.player.celebrating = false;
  runtime.deathSeq = null;
  runtime.camX = 0;
  runtime.skyLanterns = [];
  runtime.confetti = [];
  for (const l of runtime.lanterns) l.lit = l.id === "l-meadow-1";
  for (const b of runtime.bridges) {
    b.state = "idle";
    b.timer = 0;
  }
  closeFinale(false);
  closeLetterModal();
  toggleDrawer(false);
  syncHeaderCounters();
  setPoppyMood("wave", 0, 2.2);
  showWhisper("Fresh morning. Twelve letters tucked back into the valley.", 4.5);
  triggerGuidingWind();
}

// Step 6: Particles, Guiding Wind & interactions.
function spawnDust(x, y, count = 4, color = PAL.creamPaper) {
  for (let i = 0; i < count; i++) {
    runtime.dust.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y - 1,
      vx: (Math.random() - 0.5) * 26,
      vy: -10 - Math.random() * 18,
      life: 0,
      maxLife: 0.34 + Math.random() * 0.2,
      color,
    });
  }
}

function spawnSplash(x, y, count = 7) {
  for (let i = 0; i < count; i++) {
    runtime.dust.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y - 2,
      vx: (Math.random() - 0.5) * 38,
      vy: -26 - Math.random() * 26,
      life: 0,
      maxLife: 0.42 + Math.random() * 0.16,
      color: i % 2 === 0 ? PAL.waterFoam : PAL.waterBright,
    });
  }
  runtime.ripples.push({ x, y, life: 0, maxLife: 0.72 });
}

function spawnBurstPetals(screenX, screenY, count = 10) {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    runtime.petals.push({
      x: screenX + Math.cos(ang) * 8,
      y: screenY + Math.sin(ang) * 6,
      vx: Math.cos(ang) * (24 + Math.random() * 20),
      vy: Math.sin(ang) * 16 - 14,
      phase: ang,
      color: i % 2 === 0 ? PAL.sakuraLit : PAL.cloudLit,
      transient: true,
      life: 0,
    });
  }
}

function nearestUnopenedLetter() {
  let best = null;
  let bestDist = Infinity;
  for (const letter of LETTERS) {
    if (runtime.stats.foundIds.has(letter.id)) continue;
    const d = Math.hypot(letter.x - runtime.player.x, letter.y - (runtime.player.y - 20));
    if (d < bestDist) {
      bestDist = d;
      best = letter;
    }
  }
  return best;
}

function triggerGuidingWind() {
  audio.unlock();
  runtime.stats.windCalls += 1;
  const target = nearestUnopenedLetter();
  const dir = target ? (target.x >= runtime.player.x ? 1 : -1) : 1;
  const verticalPull = target ? Math.max(-18, Math.min(18, (target.y - (runtime.player.y - 24)) * 0.15)) : -6;
  for (let i = 0; i < 4; i++) {
    runtime.windRibbons.push({
      x: runtime.player.x - dir * (28 + i * 24),
      y: 108 + i * 20 + verticalPull * 0.4,
      dir,
      verticalPull,
      span: 44 + i * 8,
      life: 0,
      maxLife: 1.5 + i * 0.15,
      amp: 3.5 + (i % 2) * 1.8,
      phase: Math.random() * Math.PI * 2,
    });
  }
  for (const p of runtime.petals) {
    if (!p.transient) p.vx = dir * (58 + Math.random() * 28);
  }
  setPoppyMood("thoughtful", 4, 1.3);
  audio.playWind();
  if (target) {
    const label = target.x > runtime.player.x + 12 ? "eastward" : target.x < runtime.player.x - 12 ? "westward" : "right above";
    showToast(`Wind pulls ${label} toward ${target.landmark}`, 2.4);
  } else {
    showToast("Every letter found. Follow the moon to the Wishing Tree.", 2.6);
  }
}

function triggerTwirlOrDoubleJump() {
  const p = runtime.player;
  p.twirlTimer = 0.44;
  p.scaleX = 1.12;
  p.scaleY = 0.9;
  if (!p.onGround && !p.inWater && p.airJumps > 0) {
    p.vy = -196;
    p.airJumps = 0;
    setPoppyMood("happy", 2, 0.9);
    audio.playDoubleJump();
    spawnBurstPetals(p.x - runtime.camX, p.y - 14, 9);
  } else {
    audio.playDoubleJump();
    spawnBurstPetals(p.x - runtime.camX, p.y - 20, 8);
  }
}

function lightLantern(lantern) {
  const newlyLit = !lantern.lit;
  lantern.lit = true;
  runtime.stats.litLanternIds.add(lantern.id);
  runtime.checkpoint = { x: lantern.x + 12, y: lantern.y, id: lantern.id };
  runtime.player.hearts = 3;
  setPoppyMood("sparkle", 2, 1.5);
  audio.playLantern(true);
  spawnDust(lantern.x + 12, lantern.y - 24, 7, PAL.goldGlow);
  if (newlyLit) {
    saveProgress();
    showWhisper(LANTERN_WHISPERS[lantern.id] || "Checkpoint lantern lit. Petals restored.", 4.2);
  } else {
    showToast("Lantern warm. Hearts restored.", 1.8);
  }
}

function handleInteract(worldX = null, worldY = null) {
  audio.unlock();
  if (runtime.modalOpen) {
    if (runtime.activeLetterId) closeLetterModal();
    else closeFinale(true);
    return;
  }
  const rx = worldX !== null ? worldX : runtime.player.x;
  const ry = worldY !== null ? worldY : runtime.player.y - 20;

  for (const letter of LETTERS) {
    if (Math.hypot(letter.x + 10 - rx, letter.y + 8 - ry) < 42) {
      openLetter(letter);
      return;
    }
  }
  for (const lantern of runtime.lanterns) {
    if (Math.hypot(lantern.x + 12 - rx, lantern.y - 22 - ry) < 38) {
      lightLantern(lantern);
      return;
    }
  }
  const wz = waterZoneAt(rx);
  if (worldX !== null && wz && Math.abs(worldY - wz.surfaceY) < 28) {
    runtime.stats.ripplesCount += 1;
    setPoppyMood("happy", 6, 1.2);
    spawnSplash(rx, wz.surfaceY, 6);
    audio.playSwimKick();
    return;
  }
  if (Math.abs(rx - SHRINE_FINALE_X) < 84) {
    openFinale();
  }
}

function startDeathSequence(reason = "thorns", fullReset = false) {
  if (runtime.deathSeq) return;
  const p = runtime.player;
  // Lock iris center onto the last visible point so canyon falls close smoothly inside screen.
  const screenX = Math.max(24, Math.min(VIRTUAL_W - 24, p.x - runtime.camX));
  const screenY = Math.max(24, Math.min(VIRTUAL_H - 24, p.y - 16));
  runtime.deathSeq = {
    phase: "tumble",
    timer: reason === "fall" ? 0.34 : 0.62,
    totalTumble: reason === "fall" ? 0.34 : 0.62,
    reason,
    fullReset,
    cx: screenX,
    cy: screenY,
  };
  p.vx = 0;
  p.vy = reason === "fall" ? -120 : -185;
  p.onGround = false;
  p.ridingId = null;
  p.deathSpin = 0;
  setPoppyMood("ouch", 7, 1.4);
  runtime.shake = 0.24;
  audio.playDeath();
  spawnDust(p.x, Math.min(p.y - 12, VIRTUAL_H - 8), 12, PAL.poppyRed);
  spawnBurstPetals(screenX, screenY, 10);
}

function updateDeathSequence(dt) {
  const ds = runtime.deathSeq;
  const p = runtime.player;
  ds.timer -= dt;
  if (ds.phase === "tumble") {
    p.vy += 490 * dt;
    p.y += p.vy * dt;
    p.deathSpin += dt * 11.0;
    if (ds.timer <= 0) {
      ds.phase = "iris_close";
      ds.timer = 0.36;
      ds.cx = Math.max(24, Math.min(VIRTUAL_W - 24, p.x - runtime.camX));
      ds.cy = Math.max(24, Math.min(VIRTUAL_H - 24, p.y - 16));
    }
  } else if (ds.phase === "iris_close") {
    if (ds.timer <= 0) {
      // Teleport cleanly to last lit checkpoint lantern while screen is dark!
      p.x = runtime.checkpoint.x;
      p.y = runtime.checkpoint.y;
      p.vx = 0;
      p.vy = 0;
      p.ridingId = null;
      p.onGround = true;
      p.inWater = false;
      p.airJumps = 1;
      p.deathSpin = 0;
      p.invulnTimer = 1.45;
      p.hurtTimer = 0;
      p.hearts = ds.fullReset ? 3 : Math.max(1, p.hearts);
      runtime.camX = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, p.x - VIRTUAL_W * 0.4));
      ds.cx = Math.max(24, Math.min(VIRTUAL_W - 24, p.x - runtime.camX));
      ds.cy = Math.max(24, Math.min(VIRTUAL_H - 24, p.y - 18));
      ds.phase = "iris_open";
      ds.timer = 0.44;
      setPoppyMood("sad", 5, 1.8);
      spawnDust(p.x, p.y - 14, 10, PAL.goldGlow);
      showWhisper(
        ds.reason === "fall"
          ? "Caught by the wind and brought back to the last lantern."
          : "Too many briars. Back at the warm lantern.",
        3.6
      );
    }
  } else if (ds.phase === "iris_open") {
    if (ds.timer <= 0) {
      runtime.deathSeq = null;
      p.deathSpin = 0;
    }
  }
}

function damageFromHazard(sourceX, reason = "thorns") {
  const p = runtime.player;
  if (runtime.deathSeq) return;
  if (reason !== "fall" && p.invulnTimer > 0) return;

  runtime.stats.thornHits += reason === "thorns" ? 1 : 0;
  p.hearts = Math.max(0, p.hearts - 1);

  if (reason === "fall") {
    // Always rescue immediately out of any pit/abyss (never bounce invisibly offscreen!).
    startDeathSequence("fall", p.hearts <= 0);
    return;
  }

  if (p.hearts <= 0) {
    startDeathSequence("thorns", true);
    return;
  }

  // Non-fatal thorn poke: hitstop, knockback hop, wince face, i-frames.
  p.invulnTimer = 1.25;
  p.hurtTimer = 0.28;
  runtime.hitstop = 0.085;
  runtime.shake = 0.22;
  p.scaleX = 0.84;
  p.scaleY = 1.16;
  setPoppyMood("ouch", 7, 1.5);
  audio.playThornHit();
  spawnDust(p.x, p.y - 14, 8, PAL.poppyRed);
  const pushDir = p.x >= sourceX ? 1 : -1;
  p.vx = pushDir * 128;
  p.vy = -170;
  p.onGround = false;
  p.airJumps = 1;
}

// Step 7: Keyboard & button listeners.
window.addEventListener("keydown", (event) => {
  const code = event.code;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
    event.preventDefault();
  }
  audio.unlock();
  keys.add(code);
  if (code === "Space" || code === "KeyW" || code === "ArrowUp") {
    if (!runtime.modalOpen && !runtime.drawerOpen) {
      const p = runtime.player;
      if (p.onGround || p.coyote > 0 || p.inWater || p.wallSlideDir !== 0) {
        p.jumpBuffer = 0.13;
      } else if (p.airJumps > 0) {
        triggerTwirlOrDoubleJump();
      }
    }
  } else if (code === "ShiftLeft" || code === "ShiftRight") {
    if (!runtime.modalOpen && !runtime.drawerOpen) triggerTwirlOrDoubleJump();
  } else if (code === "KeyG") {
    triggerGuidingWind();
  } else if (code === "KeyE") {
    handleInteract();
  } else if (code === "KeyJ") {
    toggleDrawer();
  } else if (code === "KeyM") {
    toggleMute();
  } else if (code === "KeyC") {
    toggleCrt();
  } else if (code === "Escape") {
    if (runtime.activeLetterId) closeLetterModal();
    else if (document.getElementById("finaleModal").classList.contains("open")) closeFinale(true);
    else if (runtime.drawerOpen) toggleDrawer(false);
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.code));

canvas.addEventListener("click", (event) => {
  audio.unlock();
  const rect = canvas.getBoundingClientRect();
  const vx = ((event.clientX - rect.left) / rect.width) * VIRTUAL_W;
  const vy = ((event.clientY - rect.top) / rect.height) * VIRTUAL_H;
  handleInteract(vx + runtime.camX, vy);
});

function toggleMute() {
  audio.unlock();
  const next = !audio.muted;
  audio.setMuted(next);
  document.getElementById("muteBtn").textContent = next ? "Sound off" : "Sound on";
  document.getElementById("muteBtn").classList.toggle("active", !next);
}

function toggleCrt() {
  runtime.crt = !runtime.crt;
  document.getElementById("crtOverlay").classList.toggle("on", runtime.crt);
  document.getElementById("crtBtn").classList.toggle("active", runtime.crt);
}

document.getElementById("windBtn").addEventListener("click", triggerGuidingWind);
document.getElementById("journalBtn").addEventListener("click", () => toggleDrawer());
document.getElementById("closeDrawerBtn").addEventListener("click", () => toggleDrawer(false));
document.getElementById("muteBtn").addEventListener("click", toggleMute);
document.getElementById("crtBtn").addEventListener("click", toggleCrt);
document.getElementById("closeLetterBtn").addEventListener("click", closeLetterModal);
document.getElementById("bookmarkBtn").addEventListener("click", () => {
  if (!runtime.activeLetterId) return;
  if (runtime.stats.bookmarkedIds.has(runtime.activeLetterId)) {
    runtime.stats.bookmarkedIds.delete(runtime.activeLetterId);
    document.getElementById("bookmarkBtn").textContent = "Keep this letter";
  } else {
    runtime.stats.bookmarkedIds.add(runtime.activeLetterId);
    document.getElementById("bookmarkBtn").textContent = "Kept in journal";
    setPoppyMood("blush", 0, 1.8);
  }
  saveProgress();
  syncHeaderCounters();
});

// Step 8: Responsive Celeste-feel physics & living world update.
function update(dt) {
  runtime.time += dt;
  runtime.cloudDrift = (runtime.cloudDrift + dt * 5.0) % VIRTUAL_W;
  runtime.shake = Math.max(0, runtime.shake - dt);
  runtime.respawnFade = Math.max(0, runtime.respawnFade - dt * 2.2);

  if (runtime.whisperTimer > 0) {
    runtime.whisperTimer -= dt;
    if (runtime.whisperTimer <= 0) document.getElementById("whisperBar").classList.remove("on");
  }
  if (runtime.toastTimer > 0) {
    runtime.toastTimer -= dt;
    if (runtime.toastTimer <= 0) document.getElementById("toast").classList.remove("on");
  }

  audio.tickAmbience(dt, biomeAt(runtime.player.x).music, runtime.modalOpen);

  if (runtime.hitstop > 0) {
    runtime.hitstop -= dt;
    return;
  }
  if (runtime.deathSeq) {
    updateDeathSequence(dt);
    // Keep dust and petals animating during the KO tumble and iris wipe.
    for (let i = runtime.dust.length - 1; i >= 0; i--) {
      const d = runtime.dust[i];
      d.life += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 45 * dt;
      if (d.life >= d.maxLife) runtime.dust.splice(i, 1);
    }
    return;
  }

  // What-If atmosphere: slowly drift sky lanterns continuously when chosen!
  if (runtime.stats.choices.atmosphere === "lanterns") {
    runtime.lanternSpawnTimer -= dt;
    if (runtime.lanternSpawnTimer <= 0) {
      runtime.lanternSpawnTimer = 1.6;
      runtime.skyLanterns.push({
        x: runtime.camX + Math.random() * VIRTUAL_W,
        y: 215,
        vy: 13 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
      });
      if (runtime.skyLanterns.length > 26) runtime.skyLanterns.shift();
    }
  }

  // Moving timber rafts.
  for (const mp of runtime.moving) {
    mp.prevX = mp.x;
    mp.prevY = mp.y;
    const t = (Math.sin(runtime.time * mp.speed + mp.phase) + 1) * 0.5;
    mp.x = mp.x0 + (mp.x1 - mp.x0) * t;
    mp.y = mp.y0 + (mp.y1 - mp.y0) * t;
  }

  // Crumbling plank bridges.
  for (const br of runtime.bridges) {
    if (br.state === "shaking") {
      br.timer -= dt;
      if (Math.random() < 0.35) spawnDust(br.x + Math.random() * br.w, br.y + 8, 1, PAL.creamPaper);
      if (br.timer <= 0) {
        br.state = "gone";
        br.timer = 2.6;
        audio.playCrumble();
        spawnDust(br.x + br.w * 0.5, br.y + 6, 8, PAL.goldAmber);
      }
    } else if (br.state === "gone") {
      br.timer -= dt;
      if (br.timer <= 0) br.state = "idle";
    }
  }

  const p = runtime.player;
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  p.twirlTimer = Math.max(0, p.twirlTimer - dt);
  p.pickupTimer = Math.max(0, p.pickupTimer - dt);
  p.landTimer = Math.max(0, p.landTimer - dt);
  p.exprTimer = Math.max(0, p.exprTimer - dt);
  p.emoteTimer = Math.max(0, p.emoteTimer - dt);
  if (p.exprTimer <= 0 && !p.celebrating) p.expr = null;
  if (p.emoteTimer <= 0) p.emoteIdx = -1;
  p.animTime += dt;
  // Elastic squash-and-stretch settle.
  p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
  p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

  if (p.ridingId) {
    const plat = runtime.moving.find((m) => m.id === p.ridingId);
    if (plat) {
      p.x += plat.x - plat.prevX;
      p.y += plat.y - plat.prevY;
    }
    p.ridingId = null;
  }

  const activeInput = !runtime.modalOpen && !runtime.drawerOpen;
  const moveLeft = activeInput && (keys.has("KeyA") || keys.has("ArrowLeft"));
  const moveRight = activeInput && (keys.has("KeyD") || keys.has("ArrowRight"));
  const holdJump = activeInput && (keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp"));
  p.crouch = activeInput && p.onGround && !p.inWater && (keys.has("KeyS") || keys.has("ArrowDown"));

  const water = waterZoneAt(p.x);
  p.wasInWater = p.inWater;
  p.inWater = Boolean(water && p.y > water.surfaceY + 4);
  if (p.inWater && !p.wasInWater) {
    spawnSplash(p.x, water.surfaceY, 9);
    audio.playSplash();
    p.airJumps = 1;
    p.scaleX = 1.18;
    p.scaleY = 0.84;
  }

  const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  const maxSpeed = p.inWater ? 84 : 116;
  if (dir !== 0 && !p.crouch && p.hurtTimer <= 0) {
    p.idleTime = 0;
    if (dir !== p.facing && p.onGround && Math.abs(p.vx) > 52) spawnDust(p.x, p.y, 3);
    p.facing = dir;
    p.vx += (dir * maxSpeed - p.vx) * Math.min(1, dt * (p.inWater ? 6.5 : 12.0));
  } else if (p.hurtTimer <= 0) {
    p.idleTime += dt;
    p.vx *= Math.pow(p.inWater ? 0.02 : 0.0007, dt);
    if (Math.abs(p.vx) < 2) p.vx = 0;
  }

  // Cute idle charm when standing quietly (yawn / wave / music note!).
  if (p.onGround && Math.abs(p.vx) < 4 && !p.modalOpen && !p.expr && p.idleTime > 4.2) {
    const cycle = Math.floor(runtime.time) % 3;
    if (cycle === 0) setPoppyMood("wave", 6, 1.5);
    else if (cycle === 1) setPoppyMood("yawn", 5, 1.3);
    else setPoppyMood("happy", 0, 1.4);
    p.idleTime = 0;
  }

  // Detect gentle wall-slide against vertical cliff edges!
  p.wallSlideDir = 0;
  if (!p.onGround && !p.inWater && p.vy > 0) {
    const leftWall = groundYAt(p.x - 8);
    const rightWall = groundYAt(p.x + 8);
    if (moveRight && rightWall !== null && p.y > rightWall + 12) p.wallSlideDir = 1;
    else if (moveLeft && leftWall !== null && p.y > leftWall + 12) p.wallSlideDir = -1;
  }

  // Water wading ripples & bubbles while swimming.
  if (p.inWater) {
    runtime.bubbleTimer -= dt;
    if (runtime.bubbleTimer <= 0 && (Math.abs(p.vx) > 12 || Math.abs(p.vy) > 12)) {
      runtime.bubbleTimer = 0.24;
      runtime.ripples.push({ x: p.x, y: water.surfaceY, life: 0, maxLife: 0.55 });
    }
  }

  p.coyote = p.onGround ? 0.12 : Math.max(0, p.coyote - dt);
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  if (p.inWater) {
    const buoy = (water.surfaceY + 10 - p.y) * 5.2;
    p.vy += (buoy + 28) * dt;
    p.vy *= Math.pow(0.08, dt);
    if (p.jumpBuffer > 0) {
      p.vy = -180;
      p.jumpBuffer = 0;
      p.airJumps = 1;
      spawnSplash(p.x, water.surfaceY, 6);
      audio.playSwimKick();
    }
  } else {
    if (p.jumpBuffer > 0 && (p.coyote > 0 || p.wallSlideDir !== 0)) {
      if (p.wallSlideDir !== 0 && p.coyote <= 0) {
        p.vx = -p.wallSlideDir * 124;
        p.facing = -p.wallSlideDir;
        p.vy = -212;
        setPoppyMood("surprised", 3, 0.7);
        spawnDust(p.x + p.wallSlideDir * 6, p.y - 14, 5);
      } else {
        p.vy = -228;
        spawnDust(p.x, p.y, 4);
      }
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuffer = 0;
      p.scaleX = 0.84;
      p.scaleY = 1.2;
      audio.playJump();
    }
    const grav = p.vy < 0 && holdJump ? 520 : 710;
    const maxFall = p.wallSlideDir !== 0 ? 58 : 340;
    p.vy = Math.min(maxFall, p.vy + grav * dt);
    if (p.wallSlideDir !== 0 && Math.random() < 0.25) {
      spawnDust(p.x + p.wallSlideDir * 7, p.y - 10, 1, PAL.creamPaper);
    }
  }

  const prevX = p.x;
  const prevY = p.y;
  const nextX = Math.max(20, Math.min(WORLD_WIDTH - 28, p.x + p.vx * dt));
  const nextGround = groundYAt(nextX);
  // Solid vertical cliff wall check so Poppy can never drift sideways inside/under cliff dirt.
  if (nextGround !== null && prevY > nextGround + 16) {
    p.vx = 0;
    p.x = prevX;
  } else {
    p.x = nextX;
  }
  p.y += p.vy * dt;
  p.onGround = false;

  // Bouncy red mushrooms!
  for (const mush of runtime.mushrooms) {
    mush.squash = Math.max(0, mush.squash - dt * 5);
    if (Math.abs(p.x - (mush.x + 8)) < 14 && p.vy >= 0 && prevY <= mush.y + 6 && p.y >= mush.y + 1) {
      p.vy = -296;
      p.y = mush.y + 1;
      p.airJumps = 1;
      p.scaleX = 0.78;
      p.scaleY = 1.26;
      mush.squash = 1.0;
      setPoppyMood("happy", 2, 1.0);
      audio.playMushroom();
      spawnDust(mush.x + 8, mush.y + 3, 7, PAL.sakuraLit);
    }
  }

  // One-way platform landing pass.
  if (p.vy >= 0) {
    const tryLand = (surfY, rideId = null, onLand = null) => {
      if (prevY <= surfY + 9 && p.y >= surfY) {
        if (p.vy > 130) {
          p.landTimer = 0.14;
          p.scaleX = 1.22;
          p.scaleY = 0.82;
          spawnDust(p.x, surfY, 4);
        }
        p.y = surfY;
        p.vy = 0;
        p.onGround = true;
        p.airJumps = 1;
        if (rideId) p.ridingId = rideId;
        if (onLand) onLand();
        return true;
      }
      return false;
    };
    for (const sp of STATIC_PLATFORMS) {
      if (p.x >= sp.x - 6 && p.x <= sp.x + sp.w + 6 && tryLand(sp.y)) break;
    }
    if (!p.onGround) {
      for (const mp of runtime.moving) {
        if (p.x >= mp.x - 6 && p.x <= mp.x + mp.w + 6 && tryLand(mp.y + 3, mp.id)) break;
      }
    }
    if (!p.onGround) {
      for (const br of runtime.bridges) {
        if (br.state === "gone") continue;
        if (p.x >= br.x - 6 && p.x <= br.x + br.w + 6) {
          if (
            tryLand(br.y + 2, null, () => {
              if (br.state === "idle") {
                br.state = "shaking";
                br.timer = 0.48;
                setPoppyMood("surprised", 3, 0.7);
              }
            })
          ) {
            break;
          }
        }
      }
    }
    if (!p.onGround) {
      for (const lp of runtime.lilypads) {
        if (p.x >= lp.x - 4 && p.x <= lp.x + 20) {
          if (tryLand(lp.y + Math.round(lp.dip * 3) + 6, null, () => { lp.dip = Math.min(1, lp.dip + dt * 7); })) break;
        }
      }
    }
    if (!p.onGround && water && water.stones.length > 0) {
      for (const stX of water.stones) {
        if (p.x >= stX - 4 && p.x <= stX + 20 && tryLand(water.surfaceY - 3)) break;
      }
    }
  }
  for (const lp of runtime.lilypads) lp.dip = Math.max(0, lp.dip - dt * 2.1);

  // Terrain ground spans w/ corner nudge!
  const groundTop = groundYAt(p.x);
  if (groundTop !== null) {
    if (p.vy >= 0 && prevY <= groundTop + 14 && p.y >= groundTop) {
      if (p.vy > 130) {
        p.landTimer = 0.14;
        p.scaleX = 1.2;
        p.scaleY = 0.84;
        spawnDust(p.x, groundTop, 4);
      }
      p.y = groundTop;
      p.vy = 0;
      p.onGround = true;
      p.airJumps = 1;
    }
  } else if (water && water.mode === "shallow" && p.y >= water.surfaceY + 8) {
    p.y = water.surfaceY + 8;
    p.vy = 0;
    p.onGround = true;
    p.airJumps = 1;
  } else if (water && water.mode === "deep" && p.y >= 262) {
    p.y = 262;
    p.vy = Math.min(0, p.vy);
  }
  // Unconditional abyss failsafe: rescue from ANY pit fall regardless of horizontal drift or hearts left.
  if (p.y > VIRTUAL_H + 10) {
    damageFromHazard(p.x, "fall");
    return;
  }

  // Bramble thorns (forgiving inset hitbox).
  for (const th of THORNS) {
    const x0 = th.x + 3;
    const x1 = th.x + th.count * 16 - 3;
    if (p.x + 5 > x0 && p.x - 5 < x1 && p.y > th.y + 4 && p.y - 26 < th.y + 16) {
      damageFromHazard((x0 + x1) * 0.5, "thorns");
      break;
    }
  }

  // Interactive wildflower sway bending as Poppy walks past!
  for (let i = 0; i < SCATTER.length; i++) {
    const [sxWorld, , kind] = SCATTER[i];
    const dist = sxWorld + 8 - p.x;
    if ((kind === "flower" || kind === "reed" || kind === "nightflower") && Math.abs(dist) < 18 && p.onGround) {
      const targetBend = (dist >= 0 ? 1 : -1) * Math.min(4, Math.abs(p.vx) * 0.045 + 1.5);
      runtime.scatterBend[i] += (targetBend - runtime.scatterBend[i]) * Math.min(1, dt * 16);
    } else {
      runtime.scatterBend[i] *= Math.pow(0.01, dt);
    }
  }

  // Checkpoint lanterns, secret Memory Stars, and letters!
  for (const lantern of runtime.lanterns) {
    if (!lantern.lit && Math.abs(p.x - (lantern.x + 12)) < 22 && Math.abs(p.y - lantern.y) < 38) {
      lightLantern(lantern);
    }
  }
  for (const ms of MEMORY_STARS) {
    if (!runtime.stats.memoryIds.has(ms.id) && Math.hypot(p.x - ms.x, p.y - 18 - ms.y) < 18) {
      runtime.stats.memoryIds.add(ms.id);
      setPoppyMood("sparkle", 2, 2.2);
      audio.playLetterOpen();
      spawnBurstPetals(ms.x - runtime.camX, ms.y, 8);
      saveProgress();
      syncHeaderCounters();
      showWhisper(ms.line, 4.0);
    }
  }
  for (const letter of LETTERS) {
    if (!runtime.stats.foundIds.has(letter.id)) {
      if (Math.hypot(p.x - (letter.x + 10), p.y - 20 - (letter.y + 8)) < 19 && !runtime.modalOpen) {
        openLetter(letter);
      } else if (p.x > letter.x + 220 && !runtime.stats.skippedIds.has(letter.id)) {
        runtime.stats.skippedIds.add(letter.id);
        setPoppyMood("look_back", 5, 1.4);
      }
    }
  }

  const nextBiome = biomeAt(p.x);
  if (nextBiome.id !== runtime.lastBiomeId) {
    runtime.lastBiomeId = nextBiome.id;
    showWhisper(`${nextBiome.act}: ${nextBiome.name} - ${nextBiome.whisper}`, 4.6);
  }
  if (p.x >= SHRINE_FINALE_X && !runtime.stats.finaleShown && !runtime.stats.finaleDismissed && !runtime.modalOpen) {
    openFinale();
  }

  const targetCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, p.x - VIRTUAL_W * 0.4 + p.facing * 26));
  runtime.camX += (targetCam - runtime.camX) * Math.min(1, dt * 6.8);

  // Bunnies, koi, swallows, confetti, sky lanterns.
  for (const b of runtime.bunnies) {
    const d = p.x - b.x;
    if (Math.abs(d) < 52 && Math.abs(b.x - b.homeX) < 52) {
      b.dir = d > 0 ? -1 : 1;
      b.x += b.dir * 24 * dt;
      b.hopTimer += dt * 11;
    } else {
      b.hopTimer += dt * 3.8;
      b.x += (b.homeX - b.x) * dt * 0.5;
    }
  }
  for (const k of runtime.koiFish) {
    if (!k.active) {
      k.timer -= dt;
      if (k.timer <= 0) {
        k.active = true;
        k.x = k.homeX + (Math.random() - 0.5) * k.span;
        k.dir = Math.random() < 0.5 ? 1 : -1;
        k.y = k.surfaceY + 2;
        k.vy = -88 - Math.random() * 24;
        spawnSplash(k.x, k.surfaceY, 4);
      }
    } else {
      k.x += k.dir * 32 * dt;
      k.vy += 190 * dt;
      k.y += k.vy * dt;
      if (k.y > k.surfaceY + 8) {
        k.active = false;
        k.timer = 2.4 + Math.random() * 3.0;
        spawnSplash(k.x, k.surfaceY, 5);
      }
    }
  }
  for (const s of runtime.swallows) {
    s.x = (s.x + s.speed * dt) % (VIRTUAL_W + 40);
    s.phase += dt * 7;
  }
  for (let i = runtime.windRibbons.length - 1; i >= 0; i--) {
    const w = runtime.windRibbons[i];
    w.life += dt;
    w.x += w.dir * 130 * dt;
    w.y += w.verticalPull * dt * 0.35;
    if (w.life >= w.maxLife) runtime.windRibbons.splice(i, 1);
  }
  for (let i = runtime.petals.length - 1; i >= 0; i--) {
    const pt = runtime.petals[i];
    pt.phase += dt * 2.2;
    pt.x += (pt.vx + Math.sin(pt.phase) * 9) * dt;
    pt.y += pt.vy * dt;
    if (pt.transient) {
      pt.life += dt;
      if (pt.life > 1.05) runtime.petals.splice(i, 1);
    } else {
      pt.vx += (12 - pt.vx) * Math.min(1, dt * 0.9);
      if (pt.x > VIRTUAL_W) pt.x -= VIRTUAL_W;
      if (pt.x < 0) pt.x += VIRTUAL_W;
      if (pt.y > VIRTUAL_H) {
        pt.y = -4;
        pt.x = Math.random() * VIRTUAL_W;
      }
    }
  }
  for (let i = runtime.dust.length - 1; i >= 0; i--) {
    const d = runtime.dust[i];
    d.life += dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vy += 45 * dt;
    if (d.life >= d.maxLife) runtime.dust.splice(i, 1);
  }
  for (let i = runtime.ripples.length - 1; i >= 0; i--) {
    runtime.ripples[i].life += dt;
    if (runtime.ripples[i].life >= runtime.ripples[i].maxLife) runtime.ripples.splice(i, 1);
  }
  for (const sl of runtime.skyLanterns) {
    sl.y -= sl.vy * dt;
    sl.x += Math.sin(runtime.time * 1.1 + sl.phase) * 8 * dt;
    if (sl.y < -12) sl.y = 198;
  }
  for (let i = runtime.confetti.length - 1; i >= 0; i--) {
    const c = runtime.confetti[i];
    c.life += dt;
    c.x += (c.vx + Math.sin(runtime.time * 6 + i) * 14) * dt;
    c.y += c.vy * dt;
    if (c.life > c.maxLife) runtime.confetti.splice(i, 1);
  }

  document.getElementById("journeyFill").style.width = `${Math.min(100, (p.x / (WORLD_WIDTH - 120)) * 100)}%`;
}

// Step 9: Layered renderer with expressive Poppy + floating pixel emote bubble.
function drawWrapped(targetCtx, img, scrollPx, y = 0) {
  const w = img.width;
  const offset = ((Math.round(scrollPx) % w) + w) % w;
  targetCtx.drawImage(img, -offset, y);
  if (w - offset < VIRTUAL_W) targetCtx.drawImage(img, w - offset, y);
}

function drawBlendedSky(targetCtx, centerX) {
  const prog = Math.max(0, Math.min(1, centerX / (WORLD_WIDTH - VIRTUAL_W)));
  const stages = [
    { at: 0.0, img: imgs.skyMorning },
    { at: 0.34, img: imgs.skySunset },
    { at: 0.68, img: imgs.skyTwilight },
    { at: 0.9, img: imgs.skyMoonlit },
  ];
  let left = stages[0];
  let right = stages[stages.length - 1];
  for (let i = 0; i < stages.length - 1; i++) {
    if (prog >= stages[i].at && prog <= stages[i + 1].at) {
      left = stages[i];
      right = stages[i + 1];
      break;
    }
  }
  const alpha = Math.max(0, Math.min(1, (prog - left.at) / Math.max(0.001, right.at - left.at)));
  targetCtx.drawImage(left.img, 0, 0);
  if (alpha > 0.02) {
    targetCtx.globalAlpha = alpha;
    targetCtx.drawImage(right.img, 0, 0);
    targetCtx.globalAlpha = 1;
  }
}

function drawBackdrop(targetCtx, camX) {
  drawBlendedSky(targetCtx, camX);
  const birdFrame = Math.floor(runtime.time * 8) % 4;
  for (const s of runtime.swallows) {
    targetCtx.drawImage(imgs.bird, birdFrame * 12, 0, 12, 12, Math.round(s.x - 16), Math.round(s.y + Math.sin(s.phase) * 2), 12, 12);
  }
  drawWrapped(targetCtx, imgs.clouds, camX * 0.08 + runtime.cloudDrift);
  drawWrapped(targetCtx, imgs.horizon, camX * 0.16);
  drawWrapped(targetCtx, imgs.midHills, camX * 0.32);
  drawWrapped(targetCtx, imgs.nearTerrace, camX * 0.58);

  const bladeFrame = Math.floor(runtime.time * 6.5) % 8;
  for (const lm of LANDMARKS) {
    const sx = lm.x - camX;
    if (sx < -170 || sx > VIRTUAL_W + 40) continue;
    if (lm.type === "sakura") targetCtx.drawImage(imgs.sakura, sx, lm.y - 108);
    else if (lm.type === "windmill") {
      targetCtx.drawImage(imgs.windmill, sx, lm.y - 94);
      targetCtx.drawImage(imgs.windmillBlades8, bladeFrame * 88, 0, 88, 88, sx - 8, lm.y - 112, 88, 88);
    } else if (lm.type === "torii") targetCtx.drawImage(imgs.torii, sx, lm.y - 90);
    else if (lm.type === "willow") targetCtx.drawImage(imgs.willow, sx, lm.y - 122);
    else if (lm.type === "bamboo") targetCtx.drawImage(imgs.bamboo, sx, lm.y - 132);
    else if (lm.type === "ruin_arch") targetCtx.drawImage(imgs.ruinArch, sx, lm.y - 82);
    else if (lm.type === "shrine_arch") targetCtx.drawImage(imgs.shrineArch, sx, lm.y - 100);
    else if (lm.type === "wishing_tree") targetCtx.drawImage(imgs.wishingTree, sx, lm.y - 142);
  }
}

function drawPoppy(targetCtx, camX, withEmote = true) {
  const p = runtime.player;
  if (p.invulnTimer > 0 && Math.floor(runtime.time * 18) % 2 === 0) return;

  let col = 0;
  let row = 0;
  if (p.pickupTimer > 0) {
    [col, row] = POPPY_EXPRS.pickup;
  } else if (p.celebrating) {
    row = Math.floor(runtime.time * 5) % 2 === 0 ? 5 : 4;
    col = 7;
  } else if (p.hurtTimer > 0) {
    [col, row] = POPPY_EXPRS.ouch;
  } else if (p.twirlTimer > 0) {
    row = 4;
    col = 1 + (Math.floor((0.44 - p.twirlTimer) * 11) % 4);
  } else if (p.expr && POPPY_EXPRS[p.expr] && Math.abs(p.vx) < 16 && p.onGround) {
    [col, row] = POPPY_EXPRS[p.expr];
  } else if (p.wallSlideDir !== 0) {
    col = 7;
    row = 3;
  } else if (p.inWater) {
    row = 6;
    col = Math.floor(p.animTime * 6) % 4;
  } else if (p.crouch) {
    col = 0;
    row = 4;
  } else if (!p.onGround) {
    row = 3;
    if (p.vy < -65) col = Math.floor(p.animTime * 8) % 2;
    else if (Math.abs(p.vy) <= 65) col = 2;
    else col = 3 + (Math.floor(p.animTime * 8) % 2);
  } else if (p.landTimer > 0) {
    row = 3;
    col = p.landTimer > 0.07 ? 5 : 6;
  } else if (Math.abs(p.vx) > 68) {
    row = 2;
    col = Math.floor(p.animTime * 11) % 8;
  } else if (Math.abs(p.vx) > 8) {
    row = 1;
    col = Math.floor(p.animTime * 8) % 6;
  } else {
    row = 0;
    const cyc = Math.floor(p.animTime * 2.1) % 10;
    col = cyc === 9 ? 3 : cyc % 3;
  }

  const footX = Math.round(p.x - camX);
  const footY = Math.round(p.y);
  targetCtx.save();
  targetCtx.translate(footX, footY);
  if (p.deathSpin !== 0) {
    targetCtx.translate(0, -18);
    targetCtx.rotate(p.deathSpin);
    targetCtx.translate(0, 18);
  }
  targetCtx.scale(p.facing * p.scaleX, p.scaleY);
  targetCtx.drawImage(imgs.poppy, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, DOLL_SIZE, DOLL_SIZE);
  targetCtx.restore();

  // Floating pixel emote bubble above Poppy's head!
  if (withEmote && p.emoteIdx >= 0 && p.emoteTimer > 0) {
    const bob = Math.round(Math.sin(runtime.time * 6) * 1.5);
    targetCtx.drawImage(imgs.emotes, p.emoteIdx * 16, 0, 16, 16, footX - 8, footY - 56 + bob, 16, 16);
  }
}

function drawWaterBodies(camX) {
  let anyVisible = false;
  for (const wz of WATER_ZONES) {
    if (wz.x1 - camX > 0 && wz.x0 - camX < VIRTUAL_W) {
      anyVisible = true;
      break;
    }
  }
  if (!anyVisible) return;

  reflectCtx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  drawBackdrop(reflectCtx, camX);
  drawPoppy(reflectCtx, camX, false);

  flipCtx.save();
  flipCtx.clearRect(0, 0, VIRTUAL_W, 76);
  flipCtx.translate(0, 76);
  flipCtx.scale(1, -1);
  flipCtx.drawImage(reflectCanvas, 0, 140, VIRTUAL_W, 76, 0, 0, VIRTUAL_W, 76);
  flipCtx.restore();

  const waterAnim = Math.floor(runtime.time * 4) % 4;
  const wfAnim = Math.floor(runtime.time * 6) % 2;

  for (const wz of WATER_ZONES) {
    const vis0 = Math.max(0, Math.round(wz.x0 - camX));
    const vis1 = Math.min(VIRTUAL_W, Math.round(wz.x1 - camX));
    if (vis1 <= vis0) continue;

    if (wz.waterfallX) {
      const wx = wz.waterfallX - camX;
      ctx.drawImage(imgs.tiles, (12 + wfAnim) * TILE, 48, TILE, TILE, wx, 146, TILE, TILE);
      ctx.drawImage(imgs.tiles, (12 + wfAnim) * TILE, 48, TILE, TILE, wx + TILE, 146, TILE, TILE);
      for (let wy = 162; wy < wz.surfaceY + 4; wy += 16) {
        ctx.drawImage(imgs.tiles, (14 + wfAnim) * TILE, 48, TILE, TILE, wx, wy, TILE, TILE);
        ctx.drawImage(imgs.tiles, (14 + wfAnim) * TILE, 48, TILE, TILE, wx + TILE, wy, TILE, TILE);
      }
      ctx.fillStyle = PAL.waterFoam;
      for (let mx = -4; mx < 36; mx += 6) {
        ctx.fillRect(wx + mx, wz.surfaceY - 2 + Math.round(Math.sin(runtime.time * 5 + mx)), 5, 3);
      }
    }

    const baseFill = wz.style === "jade" ? PAL.midPine : wz.style === "lotus" ? "#30587a" : wz.style === "moon" ? "#1c335d" : PAL.waterMid;
    ctx.fillStyle = baseFill;
    ctx.fillRect(vis0, wz.surfaceY, vis1 - vis0, VIRTUAL_H - wz.surfaceY);

    for (let dy = 0; dy < VIRTUAL_H - wz.surfaceY; dy += 1) {
      const srcY = Math.min(75, Math.floor(dy * 1.15));
      const shift = Math.round(Math.sin(dy * 0.34 + runtime.time * 3.6) * 1.6);
      ctx.globalAlpha = dy < 22 ? 0.38 : 0.22;
      ctx.drawImage(flipCanvas, vis0, srcY, vis1 - vis0, 1, vis0 + shift, wz.surfaceY + 2 + dy, vis1 - vis0, 1);
    }
    ctx.globalAlpha = 1;

    const rowTile = wz.style === "jade" ? 4 : 3;
    const colStart = wz.style === "jade" ? 8 + (waterAnim % 2) : waterAnim;
    for (let wx = wz.x0; wx < wz.x1; wx += TILE) {
      const sx = wx - camX;
      if (sx >= -16 && sx <= VIRTUAL_W) ctx.drawImage(imgs.tiles, colStart * TILE, rowTile * TILE, TILE, TILE, sx, wz.surfaceY, TILE, TILE);
    }

    ctx.fillStyle = PAL.waterFoam;
    for (let sy = wz.surfaceY + 10; sy < VIRTUAL_H - 4; sy += 9) {
      const rx = vis0 + ((Math.floor(runtime.time * 9 + sy * 7)) % Math.max(12, vis1 - vis0 - 12));
      ctx.fillRect(rx, sy, 8, 1);
    }
    for (const r of runtime.ripples) {
      if (r.x < wz.x0 || r.x > wz.x1) continue;
      const t = r.life / r.maxLife;
      const rw = Math.round(6 + t * 28);
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.fillRect(Math.round(r.x - camX - rw / 2), wz.surfaceY + 2, rw, 1);
      ctx.globalAlpha = 1;
    }
    for (const stX of wz.stones) {
      const sx = stX - camX;
      if (sx >= -20 && sx <= VIRTUAL_W + 20) ctx.drawImage(imgs.tiles, 64, 32, TILE, TILE, sx, wz.surfaceY - 9, TILE, TILE);
    }
    if (wz.boatX !== null) {
      const bx = Math.round(wz.boatX + Math.sin(runtime.time * 0.65 + wz.x0) * 14 - camX);
      if (bx > -24 && bx < VIRTUAL_W + 24) ctx.drawImage(imgs.boat, bx, Math.round(wz.surfaceY + 6 + Math.sin(runtime.time * 2.2) * 1.2));
    }
  }
}

function drawTerrain(camX) {
  for (const span of TERRAIN_SPANS) {
    if (span.x1 - camX < -16 || span.x0 - camX > VIRTUAL_W + 16) continue;
    const biome = BIOMES.find((b) => b.id === span.biome) || BIOMES[0];
    const isDarkRock = biome.id === "bamboo" || biome.id === "ruins" || biome.id === "shrine";

    for (let wx = span.x0; wx < span.x1; wx += TILE) {
      const sx = wx - camX;
      if (sx < -16 || sx > VIRTUAL_W) continue;
      const isLeft = wx === span.x0;
      const isRight = wx + TILE >= span.x1;
      const hash = ((wx / TILE) * 7 + span.y) | 0;

      let col = 1;
      let row = biome.groundRow;
      if (biome.id === "meadow" || biome.id === "cliffside") {
        col = isLeft ? 0 : isRight ? 7 : 1 + (Math.abs(hash) % 6);
        row = 0;
      } else if (biome.id === "bamboo") {
        col = isLeft ? 0 : isRight ? 3 : 1 + (Math.abs(hash) % 2);
        row = 4;
      } else if (biome.id === "lotus") {
        col = isLeft ? 0 : isRight ? 3 : 1 + (Math.abs(hash) % 2);
        row = 5;
      } else if (biome.id === "ruins") {
        col = isLeft ? 14 : 15;
        row = 4;
      } else if (biome.id === "shrine") {
        col = isLeft ? 4 : isRight ? 7 : 5 + (Math.abs(hash) % 2);
        row = 5;
      }
      ctx.drawImage(imgs.tiles, col * TILE, row * TILE, TILE, TILE, sx, span.y, TILE, TILE);

      for (let wy = span.y + TILE; wy < VIRTUAL_H; wy += TILE) {
        const subHash = Math.abs((wx / TILE) * 13 + (wy / TILE) * 5) % 10;
        if (isDarkRock) {
          const rockPat = [3, 1, 3, 0, 3, 2, 1, 3, 0, 3];
          ctx.drawImage(imgs.tiles, (10 + rockPat[subHash]) * TILE, TILE, TILE, TILE, sx, wy, TILE, TILE);
        } else if (subHash === 0) {
          ctx.drawImage(imgs.tiles, (8 + (Math.abs(hash) % 4)) * TILE, 0, TILE, TILE, sx, wy, TILE, TILE);
        } else {
          ctx.drawImage(imgs.tiles, (subHash % 6) * TILE, TILE, TILE, TILE, sx, wy, TILE, TILE);
        }
      }
    }
  }
}

function drawLighting(camX) {
  const prog = Math.max(0, Math.min(1, camX / (WORLD_WIDTH - VIRTUAL_W)));
  const biome = biomeAt(runtime.player.x);
  if (biome.tint) {
    ctx.fillStyle = biome.tint;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }
  const nightAmt = prog < 0.56 ? 0 : Math.min(0.68, ((prog - 0.56) / 0.34) * 0.68);
  if (nightAmt > 0.03) {
    lightCtx.globalCompositeOperation = "source-over";
    lightCtx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    lightCtx.fillStyle = `rgba(22, 18, 48, ${nightAmt.toFixed(2)})`;
    lightCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    lightCtx.globalCompositeOperation = "destination-out";

    const punch = (lx, ly, rad) => {
      const g = lightCtx.createRadialGradient(lx, ly, rad * 0.14, lx, ly, rad);
      g.addColorStop(0, "rgba(0,0,0,0.96)");
      g.addColorStop(0.55, "rgba(0,0,0,0.42)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      lightCtx.fillStyle = g;
      lightCtx.beginPath();
      lightCtx.arc(lx, ly, rad, 0, Math.PI * 2);
      lightCtx.fill();
    };
    const flk = Math.sin(runtime.time * 7.2) * 2;
    for (const l of runtime.lanterns) if (l.lit) punch(l.x + 12 - camX, l.y - 24, 62 + flk);
    for (const lt of LETTERS) if (!runtime.stats.foundIds.has(lt.id)) punch(lt.x + 10 - camX, lt.y + 8, 42 + flk);
    for (const ms of MEMORY_STARS) if (!runtime.stats.memoryIds.has(ms.id)) punch(ms.x - camX, ms.y, 28 + flk);
    punch(5598 - camX, 118, 134 + flk * 1.4);
    punch(runtime.player.x - camX, runtime.player.y - 22, 50);
    ctx.drawImage(lightCanvas, 0, 0);
  }

  if (prog > 0.30 || runtime.stats.choices.atmosphere === "fireflies") {
    for (const ff of runtime.fireflies) {
      const alpha = 0.4 + 0.55 * Math.sin(runtime.time * ff.speed * 2 + ff.phase);
      if (alpha < 0.25) continue;
      const fx = Math.round(ff.x + Math.sin(runtime.time * ff.speed + ff.phase) * 8 - camX);
      const fy = Math.round(ff.y + Math.cos(runtime.time * 1.1 + ff.phase) * 5);
      if (fx >= -2 && fx <= VIRTUAL_W + 2) {
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }
}

function render() {
  const shakeX = runtime.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
  const shakeY = runtime.shake > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
  const camX = Math.round(runtime.camX) + shakeX;
  ctx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  ctx.save();
  ctx.translate(0, shakeY);

  drawBackdrop(ctx, camX);
  drawWaterBodies(camX);
  drawTerrain(camX);

  for (const sp of STATIC_PLATFORMS) {
    const sx = sp.x - camX;
    if (sx < -80 || sx > VIRTUAL_W + 16) continue;
    const count = Math.round(sp.w / TILE);
    for (let i = 0; i < count; i++) {
      ctx.drawImage(imgs.tiles, (i === 0 ? 9 : i === count - 1 ? 11 : 10) * TILE, 32, TILE, TILE, sx + i * TILE, sp.y, TILE, TILE);
    }
  }
  for (const mp of runtime.moving) {
    const sx = Math.round(mp.x - camX);
    if (sx >= -64 && sx <= VIRTUAL_W + 16) {
      for (let i = 0; i < 3; i++) ctx.drawImage(imgs.tiles, (12 + i) * TILE, 32, TILE, TILE, sx + i * TILE, Math.round(mp.y), TILE, TILE);
    }
  }
  for (const br of runtime.bridges) {
    if (br.state === "gone") continue;
    const sx = br.x - camX;
    if (sx < -64 || sx > VIRTUAL_W + 16) continue;
    const jitter = br.state === "shaking" ? Math.round(Math.sin(runtime.time * 55) * 1.4) : 0;
    for (let ox = 0; ox < br.w; ox += TILE) {
      ctx.drawImage(imgs.tiles, (br.state === "shaking" ? 8 : 7) * TILE, 32, TILE, TILE, sx + ox, br.y + jitter, TILE, TILE);
    }
  }
  for (const lp of runtime.lilypads) {
    const sx = lp.x - camX;
    if (sx < -24 || sx > VIRTUAL_W + 16) continue;
    const bob = Math.round(Math.sin(runtime.time * 2.2 + lp.phase) * 0.8 + lp.dip * 3);
    ctx.drawImage(imgs.tiles, (lp.dip > 0.25 ? 11 : 10) * TILE, 64, TILE, TILE, sx, lp.y + bob, TILE, TILE);
  }

  // Interactive swaying wildflowers, reeds, lotus, benches, petals!
  for (let i = 0; i < SCATTER.length; i++) {
    const [sxWorld, sy, kind, variant] = SCATTER[i];
    const sx = Math.round(sxWorld - camX + runtime.scatterBend[i]);
    if (sx < -24 || sx > VIRTUAL_W + 24) continue;
    if (kind === "flower") ctx.drawImage(imgs.tiles, (5 + variant) * TILE, 48, TILE, TILE, sx, sy - 12, TILE, TILE);
    else if (kind === "reed") ctx.drawImage(imgs.tiles, 13 * TILE, 64, TILE, TILE, sx, sy - 14, TILE, TILE);
    else if (kind === "lotus") ctx.drawImage(imgs.tiles, 12 * TILE, 64, TILE, TILE, sx, sy - 10, TILE, TILE);
    else if (kind === "nightflower") ctx.drawImage(imgs.tiles, (8 + variant) * TILE, 80, TILE, TILE, sx, sy - 12, TILE, TILE);
    else if (kind === "petals") ctx.drawImage(imgs.tiles, (14 + variant) * TILE, 80, TILE, TILE, sx, sy - 14, TILE, TILE);
    else if (kind === "bench") {
      ctx.drawImage(imgs.tiles, 12 * TILE, 80, TILE, TILE, sx, sy - 14, TILE, TILE);
      ctx.drawImage(imgs.tiles, 13 * TILE, 80, TILE, TILE, sx + 16, sy - 14, TILE, TILE);
    }
  }
  for (const lm of LANDMARKS) {
    if (lm.type === "mailbox" && lm.x - camX > -32 && lm.x - camX < VIRTUAL_W + 16) ctx.drawImage(imgs.mailbox, lm.x - camX, lm.y - 29);
  }

  const thornFrame = Math.floor(runtime.time * 3.5) % 2;
  for (const th of THORNS) {
    const sx = th.x - camX;
    if (sx < -80 || sx > VIRTUAL_W + 20) continue;
    for (let i = 0; i < th.count; i++) ctx.drawImage(imgs.tiles, (9 + thornFrame) * TILE, 48, TILE, TILE, sx + i * TILE, th.y, TILE, TILE);
  }
  for (const mush of runtime.mushrooms) {
    const sx = mush.x - camX;
    if (sx >= -24 && sx <= VIRTUAL_W + 24) ctx.drawImage(imgs.tiles, (mush.squash > 0.2 ? 6 : 5) * TILE, 32, TILE, TILE, sx, mush.y, TILE, TILE);
  }
  for (const lantern of runtime.lanterns) {
    const sx = lantern.x - camX;
    if (sx >= -32 && sx <= VIRTUAL_W + 32) ctx.drawImage(imgs.lantern, lantern.lit ? 24 : 0, 0, 24, 44, sx, lantern.y - 40, 24, 44);
  }
  for (const k of runtime.koiFish) {
    if (!k.active) continue;
    const kx = Math.round(k.x - camX);
    if (kx < -24 || kx > VIRTUAL_W + 24) continue;
    ctx.save();
    ctx.translate(kx, Math.round(k.y));
    if (k.dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(imgs.koi, (Math.floor(runtime.time * 12) % 4) * 16, 0, 16, 16, -8, -8, 16, 16);
    ctx.restore();
  }
  for (const b of runtime.bunnies) {
    const bx = Math.round(b.x - camX);
    if (bx < -28 || bx > VIRTUAL_W + 28) continue;
    ctx.save();
    if (b.dir < 0) {
      ctx.translate(bx + 12, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(imgs.bunny, (Math.floor(b.hopTimer) % 4) * 24, 0, 24, 20, -12, b.y - 19, 24, 20);
    } else {
      ctx.drawImage(imgs.bunny, (Math.floor(b.hopTimer) % 4) * 24, 0, 24, 20, bx, b.y - 19, 24, 20);
    }
    ctx.restore();
  }

  // Hidden glowing golden Memory Star blossoms!
  for (const ms of MEMORY_STARS) {
    if (runtime.stats.memoryIds.has(ms.id)) continue;
    const mx = Math.round(ms.x - camX);
    if (mx < -16 || mx > VIRTUAL_W + 16) continue;
    const my = Math.round(ms.y + Math.sin(runtime.time * 3.8 + ms.x) * 2.5);
    ctx.fillStyle = "rgba(250, 214, 114, 0.30)";
    ctx.fillRect(mx - 4, my - 4, 9, 9);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(mx - 1, my - 4, 3, 9);
    ctx.fillRect(mx - 4, my - 1, 9, 3);
    ctx.fillStyle = PAL.cloudLit;
    ctx.fillRect(mx, my, 1, 1);
  }

  // Collectible envelopes.
  for (const letter of LETTERS) {
    if (runtime.stats.foundIds.has(letter.id)) continue;
    const lx = Math.round(letter.x - camX);
    if (lx < -28 || lx > VIRTUAL_W + 28) continue;
    const ly = Math.round(letter.y + Math.sin(runtime.time * 3.1 + letter.index * 1.1) * 2.2);
    ctx.fillStyle = "rgba(250, 214, 114, 0.20)";
    ctx.fillRect(lx - 2, ly, 24, 16);
    ctx.fillRect(lx, ly - 2, 20, 20);
    ctx.fillStyle = "rgba(255, 244, 226, 0.26)";
    ctx.fillRect(lx - 1, ly + 1, 22, 14);
    ctx.drawImage(imgs.envelope, lx, ly);
    if (Math.sin(runtime.time * 5 + letter.index) > 0.15) {
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(lx + 19, ly - 3, 2, 2);
    }
  }

  drawPoppy(ctx, camX, true);

  for (const d of runtime.dust) {
    ctx.fillStyle = d.color;
    ctx.fillRect(Math.round(d.x - camX), Math.round(d.y), 2, 2);
  }
  for (const sl of runtime.skyLanterns) {
    const sx = Math.round(sl.x - camX);
    const sy = Math.round(sl.y);
    if (sx < -16 || sx > VIRTUAL_W + 16) continue;
    ctx.fillStyle = PAL.goldAmber;
    ctx.fillRect(sx - 3, sy - 4, 6, 8);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(sx - 2, sy - 3, 4, 6);
    ctx.fillStyle = PAL.cloudLit;
    ctx.fillRect(sx - 1, sy - 1, 2, 2);
  }
  for (const c of runtime.confetti) {
    const cx = Math.round(c.x - camX);
    if (cx >= -4 && cx <= VIRTUAL_W + 4) {
      ctx.fillStyle = c.color;
      ctx.fillRect(cx, Math.round(c.y), 2, 2);
    }
  }
  for (const w of runtime.windRibbons) {
    const prog = w.life / w.maxLife;
    const alpha = prog < 0.2 ? prog / 0.2 : Math.max(0, 1 - (prog - 0.2) / 0.8);
    ctx.globalAlpha = alpha * 0.92;
    for (let s = 0; s <= w.span; s += 2) {
      const f = s / w.span;
      ctx.fillStyle = f > 0.25 && f < 0.78 ? PAL.cloudLit : PAL.creamPaper;
      ctx.fillRect(
        Math.round(w.x + s * w.dir - camX),
        Math.round(w.y + Math.sin(f * Math.PI * 1.5 + w.phase + runtime.time * 5) * w.amp - f * 8),
        2,
        1
      );
    }
    ctx.globalAlpha = 1;
  }
  for (const pt of runtime.petals) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
  }

  drawWrapped(ctx, imgs.foreground, camX * 1.28);
  drawLighting(camX);

  if (runtime.respawnFade > 0.02) {
    ctx.fillStyle = `rgba(252, 228, 188, ${(runtime.respawnFade * 0.55).toFixed(2)})`;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }

  // Classic 16-bit circle iris wipe during KO / pit-fall respawn!
  if (runtime.deathSeq && (runtime.deathSeq.phase === "iris_close" || runtime.deathSeq.phase === "iris_open")) {
    const ds = runtime.deathSeq;
    const progress =
      ds.phase === "iris_close"
        ? Math.max(0, ds.timer / 0.36)
        : 1 - Math.max(0, ds.timer / 0.44);
    const maxR = 320;
    const radius = Math.max(0, Math.round(progress * maxR));
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIRTUAL_W, VIRTUAL_H);
    if (radius > 1) ctx.arc(ds.cx, ds.cy, radius, 0, Math.PI * 2, true);
    ctx.fillStyle = PAL.inkDeep;
    ctx.fill("evenodd");
    ctx.restore();
  }

  // Pixel HUD: Act/Biome banner + petal-hearts + dynamic wax-seal count (ZERO mini-map).
  const curBiome = biomeAt(runtime.player.x);
  const label = `${curBiome.act}: ${curBiome.name}`;
  const lw = label.length * 4 + 12;
  ctx.fillStyle = "rgba(27, 18, 36, 0.88)";
  ctx.fillRect(8, 7, lw, 15);
  ctx.strokeStyle = PAL.inkPlum;
  ctx.strokeRect(8.5, 7.5, lw - 1, 14);
  ctx.strokeStyle = PAL.cloudShadow;
  ctx.strokeRect(9.5, 8.5, lw - 3, 12);
  drawPixelText(ctx, 14, 12, label, PAL.skyCream, PAL.inkPlum);

  for (let i = 0; i < 3; i++) {
    ctx.drawImage(imgs.hearts, (i < runtime.player.hearts ? 0 : 2) * 12, 0, 12, 12, 8 + i * 14, 25, 12, 12);
  }

  const countText = `${runtime.stats.foundIds.size}/${LETTERS.length}`;
  const cw = countText.length * 4 + 24;
  const cx = 472 - cw;
  ctx.fillStyle = "rgba(27, 18, 36, 0.88)";
  ctx.fillRect(cx, 7, cw, 15);
  ctx.strokeStyle = PAL.inkPlum;
  ctx.strokeRect(cx + 0.5, 7.5, cw - 1, 14);
  ctx.strokeStyle = PAL.cloudShadow;
  ctx.strokeRect(cx + 1.5, 8.5, cw - 3, 12);
  const sealX = cx + 6;
  ctx.fillStyle = PAL.goldGlow;
  ctx.fillRect(sealX + 1, 10, 5, 1);
  ctx.fillRect(sealX + 1, 18, 5, 1);
  ctx.fillRect(sealX - 1, 12, 1, 5);
  ctx.fillRect(sealX + 7, 12, 1, 5);
  ctx.fillRect(sealX, 11, 7, 7);
  ctx.fillStyle = PAL.poppyRed;
  ctx.fillRect(sealX + 1, 11, 5, 7);
  ctx.fillRect(sealX, 12, 7, 5);
  ctx.fillStyle = PAL.goldGlow;
  ctx.fillRect(sealX + 2, 12, 2, 1);
  drawPixelText(ctx, sealX + 12, 12, countText, PAL.creamPaper, PAL.inkPlum);

  ctx.restore();
}

// Step 10: Boot!
let lastTs = 0;
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

Promise.all(Object.entries(ASSET_MANIFEST).map(([k, u]) => loadImage(u).then((img) => { imgs[k] = img; })))
  .then(() => {
    loadProgress();
    if (runtime.stats.choices.atmosphere) applyAtmosphereChoice(runtime.stats.choices.atmosphere);
    const params = new URLSearchParams(window.location.search);
    if (params.has("x")) {
      const startX = Math.max(24, Math.min(WORLD_WIDTH - 48, Number(params.get("x")) || 152));
      runtime.player.x = startX;
      runtime.player.y = groundYAt(startX) ?? 192;
      runtime.camX = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, startX - VIRTUAL_W * 0.4));
      runtime.lastBiomeId = biomeAt(startX).id;
    }
    const startBiome = biomeAt(runtime.player.x);
    syncHeaderCounters();
    document.getElementById("loading").style.display = "none";
    setPoppyMood("wave", 0, 2.2);
    showWhisper(`${startBiome.act}: ${startBiome.name} - ${startBiome.whisper}`, 5.0);
    triggerGuidingWind();
    requestAnimationFrame(loop);
  })
  .catch((err) => {
    document.getElementById("loading").textContent = "LOAD ERROR: " + err.message;
  });

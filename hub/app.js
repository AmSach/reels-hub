// Creative Code Reels - Full-Bleed 3D Camera World
// The entire background IS a live Three.js 3D scene. The actual 3D PerspectiveCamera
// flies, orbits, banks, and dollies INSIDE the world around a morphing particle sculpture.
// Clicking any preview card navigates straight to that reel's dedicated full page.

import * as THREE from "three";

const REELS = [
  {
    id: "code-sakura",
    title: "Code Sakura",
    subtitle: "3D cherry-blossom tree",
    tag: "GENERATIVE BOTANY",
    engine: "Three.js · Standalone",
    accent: "#f472b6",
    accentRgb: "244, 114, 182",
    colorHex: 0xf472b6,
    secondaryHex: 0xfde0f0,
    bgHex: 0x09040b,
    shape: "tree",
    camAngle: 0.3,
    camHeight: 1.6,
    camDist: 10.6,
    glyph: "🌸",
    url: "/code-sakura/code-sakura.html",
    artStyle: "background-image: linear-gradient(145deg, rgba(20,9,22,0.2), rgba(244,114,182,0.18)), url('/code-sakura/cover.jpg');",
    desc: "A 3D cherry-blossom tree growing out of code: glowing green skeleton, textured bark, pink canopy, and falling petals."
  },
  {
    id: "love-words-flower",
    title: "Language of Love",
    subtitle: "23k sentences bloom",
    tag: "TYPOGRAPHY SCULPTURE",
    engine: "R3F · Custom GLSL",
    accent: "#fb7185",
    accentRgb: "251, 113, 133",
    colorHex: 0xfb7185,
    secondaryHex: 0xffd1d9,
    bgHex: 0x0d0306,
    shape: "rose",
    camAngle: 1.15,
    camHeight: 2.9,
    camDist: 9.2,
    glyph: "🌹",
    url: "/love-words-flower/dist/index.html",
    artStyle: "background: radial-gradient(circle at 52% 40%, #fb7185 0%, #9f1239 36%, #16040a 78%);",
    desc: "A peony-rose sculpted from 23,000 instances of 'I love you' across 117 languages rising above a glossy obsidian mirror."
  },
  {
    id: "particle-rose-bouquet",
    title: "Rose Bouquet",
    subtitle: "460k blooming particles",
    tag: "PARTICLE CINEMA",
    engine: "R3F · 460k GLSL",
    accent: "#ef4444",
    accentRgb: "239, 68, 68",
    colorHex: 0xef4444,
    secondaryHex: 0xff8fa3,
    bgHex: 0x0b0204,
    shape: "bouquet",
    camAngle: 2.0,
    camHeight: 2.2,
    camDist: 11.2,
    glyph: "💐",
    url: "/particle-rose-bouquet/dist/index.html",
    artStyle: "background: radial-gradient(circle at 50% 35%, #ff4d6d 0%, #800f2f 42%, #0a0305 82%);",
    desc: "Thirty-six red roses bloom from tight buds into a glowing bouquet composed of 460,000 additive particles over 30 seconds."
  },
  {
    id: "love-heart-td",
    title: "Love Heart · TD",
    subtitle: "4,000 birds to heart",
    tag: "TOUCHDESIGNER STYLE",
    engine: "Three.js · GLSL",
    accent: "#ff2a43",
    accentRgb: "255, 42, 67",
    colorHex: 0xff2a43,
    secondaryHex: 0xffb3c1,
    bgHex: 0x0a0104,
    shape: "heart",
    camAngle: 2.7,
    camHeight: 0.7,
    camDist: 10.4,
    glyph: "❤",
    url: "/love-heart-td/index.html",
    artStyle: "background: radial-gradient(circle at 50% 42%, #ff2a43 0%, #6b0f1a 38%, #040406 78%);",
    desc: "Wireframe birds dissolve into 460,000 particles to assemble a 3D multilingual heart before crumbling back into stardust."
  },
  {
    id: "one-tree-four-seasons",
    title: "Four Seasons",
    subtitle: "One tree through time",
    tag: "SHADER TRANSITION",
    engine: "Three.js · Bloom",
    accent: "#f59e0b",
    accentRgb: "245, 158, 11",
    colorHex: 0xf59e0b,
    secondaryHex: 0x34d399,
    bgHex: 0x06070a,
    shape: "seasons",
    camAngle: 3.45,
    camHeight: 1.9,
    camDist: 11.6,
    glyph: "🍂",
    url: "/one-tree-four-seasons/index.html",
    artStyle: "background: linear-gradient(125deg, #22c55e 0%, #f59e0b 48%, #38bdf8 100%); filter: brightness(0.72) saturate(0.9);",
    desc: "Press Space or Next Season to send a glowing seasonal wave climbing from the roots through spring, summer, autumn, and winter."
  },
  {
    id: "her-garden-2d",
    title: "Poppy's Garden · 16-Bit",
    subtitle: "6 biomes · prom-posal walk",
    tag: "VERSION A · 480x270",
    engine: "Canvas 2D · Zero Lag",
    accent: "#f9a8d4",
    accentRgb: "249, 168, 212",
    colorHex: 0xf9a8d4,
    secondaryHex: 0xfde68a,
    bgHex: 0x0b0714,
    shape: "meadow",
    camAngle: 4.05,
    camHeight: 1.4,
    camDist: 10.6,
    glyph: "🌸",
    url: "/her-garden-2d/index.html",
    artStyle: "background: linear-gradient(160deg, #3b589c 0%, #c87492 54%, #f8c296 100%);",
    desc: "480x270 16-bit adventure with expressive Poppy, 6 biomes, thorns, swimming, lanterns, 12 notes, and an adaptive Prom-posal / Proposal ending."
  },
  {
    id: "her-garden",
    title: "Her Garden · Photo 3D",
    subtitle: "Original meadow + new flora",
    tag: "VERSION B · PHOTO ATLAS",
    engine: "R3F · Real + Generated Sprites",
    accent: "#34d399",
    accentRgb: "52, 211, 153",
    colorHex: 0x34d399,
    secondaryHex: 0xfef08a,
    bgHex: 0x030a07,
    shape: "meadow",
    camAngle: 4.35,
    camHeight: 1.5,
    camDist: 11.0,
    glyph: "🌿",
    url: "/her-garden/dist/index.html",
    artStyle: "background-image: linear-gradient(155deg, rgba(6,24,18,0.22), rgba(52,211,153,0.16)), url('/her-garden/dist/garden/extra/sakura_peony.jpg');",
    desc: "Restored original lush photo meadow expanded with matching roses, peonies, tulips, sakura, wisteria, delphinium & 12 letters."
  },
  {
    id: "i-miss-you-universe",
    title: "I Miss You Universe",
    subtitle: "Orbital word galaxy",
    tag: "COSMIC ORBITS",
    engine: "Three.js · Orbit",
    accent: "#fbbf24",
    accentRgb: "251, 191, 36",
    colorHex: 0xfbbf24,
    secondaryHex: 0x93c5fd,
    bgHex: 0x02030a,
    shape: "galaxy",
    camAngle: 4.85,
    camHeight: 3.1,
    camDist: 12.2,
    glyph: "🌌",
    url: "/i-miss-you-universe/index.html",
    artStyle: "background: radial-gradient(circle at 46% 48%, #fbbf24 0%, #9a3412 24%, #1e1b4b 58%, #020208 86%);",
    desc: "Every orbiting star is a phrase meaning 'I miss you'. Trigger assembly to watch thousands of words settle around a glowing plasma sun."
  }
];

// Step 1: Three.js Full-Bleed Scene Setup
const canvas = document.getElementById("world");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const currentBg = new THREE.Color(REELS[0].bgHex);
const targetBg = new THREE.Color(REELS[0].bgHex);
scene.background = currentBg;
scene.fog = new THREE.FogExp2(REELS[0].bgHex, 0.036);

// True Perspective Camera flying INSIDE the 3D world
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(4, 2, 11);

// Step 2: Soft glowing radial particle sprite texture
function createGlowTexture() {
  const size = 64;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(255,255,255,0.82)");
  grad.addColorStop(0.65, "rgba(255,255,255,0.16)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(off);
}
const glowTex = createGlowTexture();

// Step 3: Deep 3D Starfield Shell (surrounds camera in all directions)
const STAR_COUNT = 2600;
const starPositions = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
  const r = 18 + Math.random() * 68;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.cos(phi);
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({
  map: glowTex,
  size: 0.24,
  color: 0xffffff,
  transparent: true,
  opacity: 0.55,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
scene.add(new THREE.Points(starGeo, starMat));

// Step 4: Morphing 3D Hero Particle Sculpture (4,200 points)
const POINT_COUNT = 4200;
const shapeBuffers = {};

function generateShape(name) {
  const buf = new Float32Array(POINT_COUNT * 3);
  for (let i = 0; i < POINT_COUNT; i++) {
    const idx = i * 3;
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    let x = 0, y = 0, z = 0;

    if (name === "heart") {
      const t = theta;
      const fill = 0.55 + 0.45 * Math.cbrt(v);
      x = 16 * Math.pow(Math.sin(t), 3) * 0.19 * fill;
      y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.19 * fill;
      z = (Math.random() - 0.5) * 1.9 * Math.sin(t * 2) * fill;
    } else if (name === "rose") {
      const k = 5;
      const r = 3.2 * Math.pow(u, 0.55) * (0.45 + 0.55 * Math.abs(Math.cos(k * theta * 0.5)));
      x = r * Math.cos(theta);
      z = r * Math.sin(theta);
      y = Math.sin(r * 1.25) * 1.1 + (u - 0.5) * 1.8;
    } else if (name === "bouquet") {
      const cluster = i % 7;
      const ca = (cluster / 7) * Math.PI * 2;
      const cx = cluster === 0 ? 0 : Math.cos(ca) * 2.1;
      const cz = cluster === 0 ? 0 : Math.sin(ca) * 2.1;
      const cy = cluster === 0 ? 1.5 : 0.6 + (cluster % 2) * 0.45;
      const rad = 0.85 * Math.cbrt(v);
      const phi = Math.acos(2 * Math.random() - 1);
      x = cx + rad * Math.sin(phi) * Math.cos(theta);
      y = cy + rad * Math.cos(phi) - (u < 0.15 ? u * 16 : 0);
      z = cz + rad * Math.sin(phi) * Math.sin(theta);
    } else if (name === "tree" || name === "seasons") {
      if (u < 0.24) {
        const h = (u / 0.24) * 3.8 - 2.6;
        const trunkR = (0.38 - (h + 2.6) * 0.05) * Math.sqrt(v);
        x = Math.cos(theta) * trunkR;
        z = Math.sin(theta) * trunkR;
        y = h;
      } else {
        const rad = 2.6 + Math.random() * 1.45;
        const phi = Math.acos(2 * Math.random() - 1);
        x = rad * Math.sin(phi) * Math.cos(theta) * 1.25;
        y = 1.4 + rad * Math.cos(phi) * 0.78;
        z = rad * Math.sin(phi) * Math.sin(theta) * 1.25;
      }
    } else if (name === "galaxy") {
      if (u < 0.22) {
        const rad = 1.35 * Math.cbrt(v);
        const phi = Math.acos(2 * Math.random() - 1);
        x = rad * Math.sin(phi) * Math.cos(theta);
        y = rad * Math.cos(phi);
        z = rad * Math.sin(phi) * Math.sin(theta);
      } else {
        const ringIdx = Math.floor(Math.random() * 4);
        const ringR = [2.6, 3.8, 5.1, 6.4][ringIdx] + (Math.random() - 0.5) * 0.36;
        x = ringR * Math.cos(theta);
        z = ringR * Math.sin(theta);
        y = (Math.random() - 0.5) * 0.22 + x * 0.14;
      }
    } else if (name === "mandala") {
      const layer = Math.floor(u * 4);
      const r = 1.2 + layer * 1.05 + Math.sin(theta * (6 + layer * 4)) * 0.38;
      x = r * Math.cos(theta);
      y = r * Math.sin(theta);
      z = (Math.random() - 0.5) * 0.7 + Math.cos(theta * 8) * 0.25;
    } else if (name === "meadow") {
      x = (u - 0.5) * 12;
      z = (v - 0.5) * 10;
      y = Math.sin(x * 0.65) * 0.55 + Math.cos(z * 0.75) * 0.55 - 1.4;
      if (i % 6 === 0) y += Math.random() * 3.8;
    } else {
      // matrix wave grid
      const cols = 70;
      const gx = (i % cols) - cols / 2;
      const gy = Math.floor(i / cols) - POINT_COUNT / cols / 2;
      x = gx * 0.13;
      y = gy * 0.1;
      z = Math.sin(x * 0.7) * Math.cos(y * 0.7) * 1.15;
    }

    buf[idx] = x;
    buf[idx + 1] = y;
    buf[idx + 2] = z;
  }
  return buf;
}

["tree", "rose", "bouquet", "heart", "seasons", "meadow", "galaxy", "mandala", "matrix"].forEach((s) => {
  shapeBuffers[s] = generateShape(s);
});

const livePositions = new Float32Array(shapeBuffers[REELS[0].shape]);
const liveColors = new Float32Array(POINT_COUNT * 3);
const primaryColor = new THREE.Color(REELS[0].colorHex);
const secondaryColor = new THREE.Color(REELS[0].secondaryHex);
const targetPrimary = new THREE.Color(REELS[0].colorHex);
const targetSecondary = new THREE.Color(REELS[0].secondaryHex);

const colorSeeds = new Float32Array(POINT_COUNT);
for (let i = 0; i < POINT_COUNT; i++) {
  colorSeeds[i] = Math.random();
}

function updateParticleColors() {
  for (let i = 0; i < POINT_COUNT; i++) {
    const mix = colorSeeds[i];
    liveColors[i * 3] = primaryColor.r + (secondaryColor.r - primaryColor.r) * mix;
    liveColors[i * 3 + 1] = primaryColor.g + (secondaryColor.g - primaryColor.g) * mix;
    liveColors[i * 3 + 2] = primaryColor.b + (secondaryColor.b - primaryColor.b) * mix;
  }
}
updateParticleColors();

const sculptureGeo = new THREE.BufferGeometry();
sculptureGeo.setAttribute("position", new THREE.BufferAttribute(livePositions, 3));
sculptureGeo.setAttribute("color", new THREE.BufferAttribute(liveColors, 3));

const sculptureMat = new THREE.PointsMaterial({
  map: glowTex,
  size: 0.22,
  vertexColors: true,
  transparent: true,
  opacity: 0.92,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const sculpture = new THREE.Points(sculptureGeo, sculptureMat);
// Offset sculpture slightly right-center so floating editorial copy has breathing room
sculpture.position.set(1.5, 0.35, 0);
scene.add(sculpture);

// Step 5: Subtle volumetric orbital rings for true 3D depth parallax as camera flies
const ringGroup = new THREE.Group();
ringGroup.position.copy(sculpture.position);
const ringMat = new THREE.MeshBasicMaterial({
  color: REELS[0].colorHex,
  transparent: true,
  opacity: 0.16,
  wireframe: false
});
const ringA = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.015, 8, 120), ringMat);
ringA.rotation.x = Math.PI * 0.48;
const ringB = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.01, 8, 120), ringMat);
ringB.rotation.x = Math.PI * 0.35;
ringB.rotation.y = Math.PI * 0.22;
ringGroup.add(ringA, ringB);
scene.add(ringGroup);

// Step 6: DOM & Preview Scroller Wiring
const rootStyle = document.documentElement.style;
const scrollerTrack = document.getElementById("scrollerTrack");
const counterLabel = document.getElementById("counterLabel");
const engineChip = document.getElementById("engineChip");
const hudIndex = document.getElementById("hudIndex");
const hudTag = document.getElementById("hudTag");
const hudTitle = document.getElementById("hudTitle");
const hudDesc = document.getElementById("hudDesc");
const launchBtn = document.getElementById("launchBtn");
const topLaunchBtn = document.getElementById("topLaunchBtn");
const progressFill = document.getElementById("progressFill");
const autopilotBtn = document.getElementById("autopilotBtn");
const autopilotDot = document.getElementById("autopilotDot");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let activeIndex = 0;
let autopilot = true;
let targetShape = shapeBuffers[REELS[0].shape];

// Camera Spherical State (flies INSIDE the 3D world around sculpture.position)
const camState = {
  angle: REELS[0].camAngle,
  height: REELS[0].camHeight,
  dist: REELS[0].camDist,
  userOffsetAngle: 0,
  userOffsetHeight: 0,
  userOffsetDist: 0,
  targetAngle: REELS[0].camAngle,
  targetHeight: REELS[0].camHeight,
  targetDist: REELS[0].camDist
};

function renderFilmstrip() {
  scrollerTrack.innerHTML = "";
  REELS.forEach((reel, index) => {
    // Real anchor tag -> clicking navigates straight to that reel's dedicated full page
    const card = document.createElement("a");
    card.href = reel.url;
    card.className = "reel-card" + (index === activeIndex ? " active" : "");
    card.setAttribute("role", "option");
    card.setAttribute("aria-selected", String(index === activeIndex));
    card.style.setProperty("--card-accent", reel.accent);
    card.style.setProperty("--card-accent-rgb", reel.accentRgb);

    const numLabel = String(index + 1).padStart(2, "0");
    card.innerHTML = `
      <div class="card-art" style="${reel.artStyle}"></div>
      <div class="card-scrim"></div>
      <span class="card-glyph" aria-hidden="true">${reel.glyph}</span>
      <div class="card-content">
        <div class="card-top">
          <span class="card-num">${numLabel}</span>
          <span class="card-badge">${reel.engine.split("·")[0].trim()}</span>
        </div>
        <div>
          <div class="card-title">${reel.title}</div>
          <div class="card-sub">${reel.subtitle}</div>
        </div>
      </div>
      <span class="active-bar"></span>
    `;
    // Hovering glides the 3D camera INSIDE the scene to preview that world
    card.addEventListener("pointerenter", () => previewReel(index));
    card.addEventListener("focus", () => previewReel(index));
    scrollerTrack.appendChild(card);
  });
}

function previewReel(index, { scrollCard = false } = {}) {
  const clamped = (index + REELS.length) % REELS.length;
  activeIndex = clamped;
  const reel = REELS[activeIndex];

  rootStyle.setProperty("--accent", reel.accent);
  rootStyle.setProperty("--accent-rgb", reel.accentRgb);

  const numLabel = String(activeIndex + 1).padStart(2, "0");
  counterLabel.textContent = `${numLabel} / ${String(REELS.length).padStart(2, "0")}`;
  engineChip.textContent = reel.engine;
  hudIndex.textContent = `REEL ${numLabel}`;
  hudTag.textContent = reel.tag;
  hudTitle.textContent = reel.title;
  hudDesc.textContent = reel.desc;
  launchBtn.href = reel.url;
  topLaunchBtn.href = reel.url;
  progressFill.style.width = `${((activeIndex + 1) / REELS.length) * 100}%`;

  // Morph 3D particle world & fly real 3D camera to the new vantage point
  targetShape = shapeBuffers[reel.shape];
  targetPrimary.setHex(reel.colorHex);
  targetSecondary.setHex(reel.secondaryHex);
  targetBg.setHex(reel.bgHex);
  camState.targetAngle = reel.camAngle;
  camState.targetHeight = reel.camHeight;
  camState.targetDist = reel.camDist;

  const cards = scrollerTrack.querySelectorAll(".reel-card");
  cards.forEach((card, idx) => {
    const isActive = idx === activeIndex;
    card.classList.toggle("active", isActive);
    card.setAttribute("aria-selected", String(isActive));
    if (isActive && scrollCard) {
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
}

// Step 7: True Free-Camera Drag & Wheel Inside the 3D World
let isDraggingWorld = false;
let lastPointerX = 0;
let lastPointerY = 0;

canvas.addEventListener("pointerdown", (e) => {
  isDraggingWorld = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
});
window.addEventListener("pointermove", (e) => {
  if (!isDraggingWorld) return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  camState.userOffsetAngle -= dx * 0.0055;
  camState.userOffsetHeight = Math.max(-4.5, Math.min(5.5, camState.userOffsetHeight + dy * 0.015));
});
window.addEventListener("pointerup", () => {
  isDraggingWorld = false;
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  camState.userOffsetDist = Math.max(-4.5, Math.min(9, camState.userOffsetDist + e.deltaY * 0.008));
}, { passive: false });

scrollerTrack.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    scrollerTrack.scrollLeft += e.deltaY * 1.15;
  }
}, { passive: false });

prevBtn.addEventListener("click", () => previewReel(activeIndex - 1, { scrollCard: true }));
nextBtn.addEventListener("click", () => previewReel(activeIndex + 1, { scrollCard: true }));
autopilotBtn.addEventListener("click", () => {
  autopilot = !autopilot;
  autopilotDot.classList.toggle("active", autopilot);
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") previewReel(activeIndex + 1, { scrollCard: true });
  else if (e.key === "ArrowLeft") previewReel(activeIndex - 1, { scrollCard: true });
  else if (e.key === "Enter") window.location.href = REELS[activeIndex].url;
  else if (e.key.toLowerCase() === "m") {
    autopilot = !autopilot;
    autopilotDot.classList.toggle("active", autopilot);
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Step 8: 60fps True 3D Camera Flight & Particle Morph Loop
const clock = new THREE.Clock();
const lookTarget = new THREE.Vector3();

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Smoothly interpolate background & palette hues
  currentBg.lerp(targetBg, 0.045);
  scene.fog.color.copy(currentBg);
  primaryColor.lerp(targetPrimary, 0.055);
  secondaryColor.lerp(targetSecondary, 0.055);
  ringMat.color.copy(primaryColor);
  updateParticleColors();
  sculptureGeo.attributes.color.needsUpdate = true;

  // Smoothly morph all 4,200 3D points into the active reel's sculpture
  const posArr = sculptureGeo.attributes.position.array;
  const morphLerp = 1 - Math.exp(-3.4 * dt);
  for (let i = 0; i < posArr.length; i += 3) {
    posArr[i] += (targetShape[i] - posArr[i]) * morphLerp;
    posArr[i + 1] += (targetShape[i + 1] - posArr[i + 1]) * morphLerp;
    posArr[i + 2] += (targetShape[i + 2] - posArr[i + 2]) * morphLerp;
  }
  sculptureGeo.attributes.position.needsUpdate = true;

  // Gentle organic world motion
  sculpture.rotation.y += dt * 0.09;
  ringA.rotation.z += dt * 0.06;
  ringB.rotation.z -= dt * 0.04;

  // Autonomous continuous 3D camera flight inside the scene
  if (autopilot && !isDraggingWorld) {
    camState.targetAngle += dt * 0.14;
  }
  camState.angle += (camState.targetAngle + camState.userOffsetAngle - camState.angle) * 0.045;
  camState.height += (camState.targetHeight + camState.userOffsetHeight + Math.sin(t * 0.35) * 0.65 - camState.height) * 0.045;
  camState.dist += (camState.targetDist + camState.userOffsetDist + Math.cos(t * 0.28) * 0.9 - camState.dist) * 0.045;

  // Move the REAL PerspectiveCamera along its 3D spherical orbit around the sculpture
  const cx = sculpture.position.x + Math.sin(camState.angle) * camState.dist;
  const cz = sculpture.position.z + Math.cos(camState.angle) * camState.dist;
  const cy = sculpture.position.y + camState.height;
  camera.position.set(cx, cy, cz);

  // Subtle breathing look-at target shift so the camera feels handheld and alive
  lookTarget.set(
    sculpture.position.x - 0.8 + Math.sin(t * 0.24) * 0.35,
    sculpture.position.y + Math.cos(t * 0.3) * 0.22,
    sculpture.position.z
  );
  camera.lookAt(lookTarget);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

renderFilmstrip();
previewReel(0);
requestAnimationFrame(animate);

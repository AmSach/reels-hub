// GPU-Accelerated WebGL Volumetric Lighting, Aurora & Magic Shader Layer for Dances!
// Renders to a dedicated offscreen WebGL canvas (with graceful 2D Canvas fallback)
// and composites directly inside drawRainDance() / drawIceChapter() via screen/lighter blending
// so it stays pixel-locked across every viewport size, mobile aspect ratio, and screenshot!

const VERTEX_SHADER_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real GLSL fragment shader: volumetric god-rays, iridescent aurora borealis, bloom halo,
// magic shockwave rings, dreamy lens bokeh orbs, and prism time-freeze atmosphere.
const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uCenter;      // normalized couple focus [0..1]
  uniform vec2 uAspect;      // width/height ratio scaling
  uniform float uMode;       // 0.0 = Rain Dance (golden/rose monsoon), 1.0 = Frozen Lake (aurora/glacial)
  uniform float uIntensity;  // 0.2..1.4 combo + finale intensity
  uniform float uPulse;      // 0..1 expanding beat/spin shockwave ring
  uniform float uFreeze;     // 0..1 dreamlike time-freeze prism wash

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float softBokeh(vec2 uv, vec2 center, float radius) {
    float d = length((uv - center) * uAspect);
    float core = smoothstep(radius, radius * 0.25, d);
    float rim = smoothstep(radius * 1.15, radius * 0.72, d) * smoothstep(radius * 0.45, radius * 0.85, d);
    return core * 0.55 + rim * 0.45;
  }

  void main() {
    vec2 uv = vUv;
    vec2 toCouple = (uv - uCenter) * uAspect;
    float dist = length(toCouple);
    vec3 col = vec3(0.0);

    // 1. Diagonal sweeping volumetric god-rays / moonlight shafts angled through the canopy or sky
    float rayCoord = uv.x * 1.35 + (1.0 - uv.y) * 0.62;
    float shaft1 = pow(max(0.0, sin(rayCoord * 7.5 - uTime * 0.42)), 5.0);
    float shaft2 = pow(max(0.0, sin(rayCoord * 13.0 + uTime * 0.28 + 1.4)), 7.0);
    float shaftMask = smoothstep(0.05, 0.95, uv.y) * smoothstep(1.35, 0.05, dist);
    vec3 rayColor = mix(vec3(1.0, 0.86, 0.56), vec3(0.62, 0.94, 0.92), uMode);
    col += rayColor * (shaft1 * 0.16 + shaft2 * 0.11) * shaftMask * (0.65 + uIntensity * 0.55);

    // 2. Iridescent aurora silk curtain (rich on Frozen Lake sky & softly reflected on ice!)
    if (uMode > 0.5) {
      float waveA = sin(uv.x * 5.2 + uTime * 0.65) * 0.065 + sin(uv.x * 11.4 - uTime * 0.35) * 0.025;
      float bandA = exp(-pow((uv.y - (0.76 + waveA)) * 10.5, 2.0));
      float bandB = exp(-pow((uv.y - (0.66 - waveA * 0.8)) * 12.5, 2.0));
      float mirrorBand = exp(-pow((uv.y - (0.14 - waveA * 0.35)) * 11.0, 2.0)) * 0.45;
      vec3 teal = vec3(0.32, 0.92, 0.82);
      vec3 rose = vec3(0.98, 0.62, 0.80);
      vec3 gold = vec3(1.0, 0.86, 0.52);
      float shimmer = 0.65 + 0.35 * sin(uv.x * 18.0 + uTime * 1.6);
      col += (teal * bandA + mix(rose, gold, shimmer) * bandB + mix(teal, rose, 0.45) * mirrorBand) * (0.28 + uIntensity * 0.32);
    } else {
      // Warm twilight horizon lantern mist wrapping the monsoon lotus island
      float mist = exp(-pow((uv.y - 0.32) * 4.5, 2.0));
      col += vec3(0.98, 0.72, 0.52) * mist * (0.09 + uIntensity * 0.09);
    }

    // 3. Ethereal warm bloom halo centered live around the dancing couple
    float haloCore = exp(-dist * dist * 16.0);
    float haloWide = exp(-dist * dist * 3.8);
    vec3 coreCol = mix(vec3(1.0, 0.88, 0.62), vec3(0.76, 0.96, 1.0), uMode * 0.5);
    vec3 wideCol = mix(vec3(0.96, 0.60, 0.72), vec3(0.54, 0.88, 0.88), uMode);
    col += (coreCol * haloCore * 0.28 + wideCol * haloWide * 0.16) * (0.65 + uIntensity * 0.55);

    // 4. Expanding iridescent magic shockwave ring on beats, spins, leaps & dips
    if (uPulse > 0.01) {
      float ringR = 0.04 + uPulse * 0.46;
      float ringBand = exp(-pow((dist - ringR) * 32.0, 2.0));
      float fade = (1.0 - uPulse) * (1.0 - uPulse);
      vec3 ringCol = mix(vec3(1.0, 0.84, 0.48), vec3(0.98, 0.72, 0.88), sin(atan(toCouple.y, toCouple.x) * 3.0 + uTime * 3.0) * 0.5 + 0.5);
      col += ringCol * ringBand * fade * 0.52;
    }

    // 5. Soft dreamy Shinkai bokeh light orbs drifting gently around the frame edges
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float bx = fract(0.14 + fi * 0.17 + sin(uTime * 0.18 + fi * 2.1) * 0.04);
      float by = fract(0.22 + fi * 0.13 + cos(uTime * 0.15 + fi * 1.7) * 0.05);
      float rad = 0.032 + 0.016 * sin(fi * 3.7);
      float b = softBokeh(uv, vec2(bx, by), rad);
      vec3 bCol = (i == 0 || i == 3)
        ? vec3(1.0, 0.85, 0.54)
        : (i == 1 || i == 4)
          ? vec3(0.98, 0.68, 0.80)
          : vec3(0.56, 0.92, 0.90);
      col += bCol * b * 0.11 * (0.55 + uIntensity * 0.45);
    }

    // 6. Dreamlike prismatic time-freeze wash during Rain Dance Finale & Heart-Carve Dip
    if (uFreeze > 0.01) {
      vec3 prism = 0.5 + 0.5 * cos(uTime * 1.8 + uv.xyx * 3.2 + vec3(0.0, 2.1, 4.2));
      float vignette = smoothstep(0.18, 0.95, dist);
      col += mix(vec3(1.0, 0.92, 0.72), prism, 0.42) * vignette * uFreeze * 0.24;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

const gpuState = {
  ready: false,
  failed: false,
  canvas: null,
  gl: null,
  program: null,
  uniforms: null,
  trailPoints: [],
};

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function ensureWebGlPipeline(width, height) {
  if (gpuState.failed) return false;
  if (gpuState.ready) {
    if (gpuState.canvas.width !== width || gpuState.canvas.height !== height) {
      gpuState.canvas.width = width;
      gpuState.canvas.height = height;
      gpuState.gl.viewport(0, 0, width, height);
    }
    return true;
  }
  try {
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const gl = offscreen.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) {
      gpuState.failed = true;
      return false;
    }
    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vert || !frag) {
      gpuState.failed = true;
      return false;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gpuState.failed = true;
      return false;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gpuState.canvas = offscreen;
    gpuState.gl = gl;
    gpuState.program = prog;
    gpuState.uniforms = {
      uTime: gl.getUniformLocation(prog, "uTime"),
      uCenter: gl.getUniformLocation(prog, "uCenter"),
      uAspect: gl.getUniformLocation(prog, "uAspect"),
      uMode: gl.getUniformLocation(prog, "uMode"),
      uIntensity: gl.getUniformLocation(prog, "uIntensity"),
      uPulse: gl.getUniformLocation(prog, "uPulse"),
      uFreeze: gl.getUniformLocation(prog, "uFreeze"),
    };
    gl.viewport(0, 0, width, height);
    gpuState.ready = true;
    return true;
  } catch (_err) {
    gpuState.failed = true;
    return false;
  }
}

export function getDanceGpuStatus() {
  return { webglActive: gpuState.ready, fallback: gpuState.failed };
}

export function renderDanceGpuAtmosphere(ctx, options) {
  // Step 1: Render hardware/SwiftShader GLSL volumetric light, aurora, bloom & shockwave pass onto the main canvas.
  const {
    virtualW = 480,
    virtualH = 270,
    coupleX = 240,
    coupleY = 175,
    mode = "rain", // "rain" | "ice"
    time = 0,
    intensity = 0.7, // 0.2..1.4
    pulse = 0,       // 0..1 ring progress
    freeze = 0,      // 0..1 dreamlike prism wash
  } = options || {};

  const ok = ensureWebGlPipeline(virtualW, virtualH);
  if (ok) {
    const gl = gpuState.gl;
    const u = gpuState.uniforms;
    gl.useProgram(gpuState.program);
    gl.uniform1f(u.uTime, time);
    gl.uniform2f(u.uCenter, coupleX / Math.max(1, virtualW), 1.0 - coupleY / Math.max(1, virtualH));
    gl.uniform2f(u.uAspect, virtualW / Math.max(1, virtualH), 1.0);
    gl.uniform1f(u.uMode, mode === "ice" ? 1.0 : 0.0);
    gl.uniform1f(u.uIntensity, intensity);
    gl.uniform1f(u.uPulse, pulse);
    gl.uniform1f(u.uFreeze, freeze);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = Math.max(0.14, Math.min(0.42, 0.22 + intensity * 0.12));
    ctx.drawImage(gpuState.canvas, 0, 0, virtualW, virtualH);
    ctx.restore();
    return;
  }

  // Graceful Canvas 2D fallback if WebGL is unavailable
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const grad = ctx.createRadialGradient(coupleX, coupleY, 8, coupleX, coupleY, 120);
  grad.addColorStop(0, mode === "ice" ? "rgba(140,224,210,0.28)" : "rgba(250,214,114,0.28)");
  grad.addColorStop(0.55, mode === "ice" ? "rgba(248,188,200,0.12)" : "rgba(248,188,200,0.10)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, virtualW, virtualH);
  ctx.restore();
}

export function drawEtherealMagicVortex(ctx, options) {
  // Step 1: Layered 3D-perspective spiraling petals / starlight pearls, stardust ribbons & celestial halo!
  const {
    coupleX = 240,
    groundY = 192,
    mode = "rain", // "rain" | "ice"
    time = 0,
    intensity = 0.6,
    layer = "front", // "back" | "front"
  } = options || {};

  const orbCount = Math.round(10 + Math.min(1.2, intensity) * 14);
  const colors = mode === "ice"
    ? ["#e8f8ff", "#8ce0d2", "#f8bcc8", "#fad672"]
    : ["#fad672", "#f8bcc8", "#fff4e2", "#c9ebf2"];

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // Delicate spinning stardust ribbon helix curving behind & in front of the dancers
  if (layer === "back") {
    for (let strand = 0; strand < 2; strand++) {
      ctx.strokeStyle = strand === 0
        ? (mode === "ice" ? "rgba(140,224,210,0.34)" : "rgba(250,214,114,0.34)")
        : "rgba(248,188,200,0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 22; i++) {
        const u = i / 22;
        const ang = time * 2.4 + strand * Math.PI + u * Math.PI * 2.8;
        const rad = 22 + Math.sin(u * Math.PI) * (16 + intensity * 10);
        const rx = coupleX + Math.cos(ang) * rad;
        const ry = groundY - 4 - u * 54 + Math.sin(ang * 0.5) * 4;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }

    // Ethereal glowing constellation heart-crown rising in the sky during high combo / finale!
    if (intensity >= 0.92) {
      const hy = groundY - 76 + Math.sin(time * 2.2) * 3;
      const ha = Math.min(0.65, (intensity - 0.85) * 1.4);
      ctx.globalAlpha = ha;
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(coupleX, hy + 10);
      ctx.bezierCurveTo(coupleX - 20, hy - 2, coupleX - 18, hy - 18, coupleX, hy - 6);
      ctx.bezierCurveTo(coupleX + 18, hy - 18, coupleX + 20, hy - 2, coupleX, hy + 10);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Orbiting 3D-sorted luminous petals, star-pearls & tiny diamond sparkles
  for (let i = 0; i < orbCount; i++) {
    const phase = (i / orbCount) * Math.PI * 2 + time * (1.25 + (i % 3) * 0.35);
    const isFront = Math.sin(phase) >= 0;
    if ((layer === "front") !== isFront) continue;

    const heightFrac = ((i * 0.37 + time * 0.14) % 1);
    const rad = 22 + Math.sin(heightFrac * Math.PI) * (18 + intensity * 14);
    const ox = coupleX + Math.cos(phase) * rad;
    const oy = groundY - 4 - heightFrac * 62;
    const glowR = 3 + (i % 3) * 1.4;
    const col = colors[i % colors.length];

    ctx.globalAlpha = layer === "front" ? 0.18 : 0.26;
    const g = ctx.createRadialGradient(ox, oy, 0.5, ox, oy, glowR * 1.7);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, oy, glowR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.88;
    ctx.fillStyle = "#fff8ee";
    ctx.fillRect(Math.round(ox), Math.round(oy), 1, 1);
  }

  ctx.restore();
}

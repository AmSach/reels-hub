// Reusable Playful Mini-Game & Micro-Choice Modals (zero walls of text, fast 5-15s interactive beats!):
//   - Stretch the Truth (HOLD meter)
//   - Finish My Sentence (3 cheeky taps)
//   - Relay the Gossip (Fair vs Chaos)
//   - Choose Silence (4s quiet timer -> honest line!)
//   - Name It Wrong On Purpose (3 plaques)
//   - Cider Cart Clap Rhythm (3-beat tap ring)
//   - Firefly Jar DJ (4-beat Simon Says!)
//   - Cairn Memory Stack (3-stone order + raccoon!)
//   - Fog Glass Doodle Pad (interactive frosted glass canvas!)
//   - Tea Shop Confessional

export function openToyModal(spec) {
  const backdrop = document.getElementById("toyModal");
  const eyeEl = document.getElementById("toyEyebrow");
  const titleEl = document.getElementById("toyTitle");
  const bodyEl = document.getElementById("toyBody");
  const stageEl = document.getElementById("toyStage");
  const actsEl = document.getElementById("toyActions");
  if (!backdrop || !stageEl || !actsEl) return;

  eyeEl.textContent = spec.eyebrow || "VALLEY MOMENT";
  titleEl.textContent = spec.title || "";
  bodyEl.textContent = spec.body || "";
  stageEl.innerHTML = "";
  actsEl.innerHTML = "";

  const close = () => {
    if (spec.onCleanup) spec.onCleanup();
    backdrop.classList.remove("open");
    if (spec.onClose) spec.onClose();
  };

  if (spec.render) {
    spec.render({ stageEl, actsEl, bodyEl, titleEl, close });
  }
  const doneBtn = document.createElement("button");
  doneBtn.type = "button";
  doneBtn.className = "paper-btn";
  doneBtn.textContent = spec.closeLabel || "Done";
  doneBtn.addEventListener("click", close);
  actsEl.appendChild(doneBtn);

  backdrop.classList.add("open");
  return close;
}

export function launchStretchTruthModal(audio, onFinish) {
  let chosen = 0; // 0 = tiny minnow, 1 = boot trout, 2 = bakery monster lie
  openToyModal({
    eyebrow: "BROOK FISH STORY",
    title: "How big was R.'s fish?",
    body: "R. claims he nearly caught a giant fish in this brook. Pick the version you tell the village.",
    closeLabel: "Lock in story",
    onClose: () => onFinish(chosen === 2, chosen === 2 ? 100 : chosen === 1 ? 55 : 18),
    render: ({ stageEl, actsEl, bodyEl }) => {
      const box = document.createElement("div");
      box.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:12px 10px;border-radius:10px;background:rgba(44,78,108,0.16);border:1.5px solid rgba(88,160,196,0.45);min-height:94px;overflow:hidden;";

      const svgWrap = document.createElement("div");
      svgWrap.style.cssText = "display:flex;align-items:center;justify-content:center;height:56px;width:100%;";
      const renderFish = (tier) => {
        const w = tier === 0 ? 44 : tier === 1 ? 108 : 220;
        const h = tier === 0 ? 22 : tier === 1 ? 40 : 54;
        const bodyCol = tier === 0 ? "#85b8d0" : tier === 1 ? "#3e8eb4" : "#f29d38";
        const finCol = tier === 0 ? "#6093ad" : tier === 1 ? "#2b6787" : "#d84c3b";
        const crown = tier === 2
          ? `<polygon points="96,8 102,2 108,8 114,2 120,8 118,14 98,14" fill="#fad672" stroke="#3a221d" stroke-width="1.5"/>`
          : "";
        svgWrap.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="transition:all 260ms cubic-bezier(0.22,1.4,0.36,1);filter:drop-shadow(0 3px 6px rgba(24,16,34,0.25));">
          <polygon points="${Math.round(w * 0.22)},${Math.round(h * 0.5)} 2,4 2,${h - 4}" fill="${finCol}" stroke="#2f1c23" stroke-width="2"/>
          <ellipse cx="${Math.round(w * 0.56)}" cy="${Math.round(h * 0.56)}" rx="${Math.round(w * 0.36)}" ry="${Math.round(h * 0.34)}" fill="${bodyCol}" stroke="#2f1c23" stroke-width="2"/>
          <circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.48)}" r="${tier === 2 ? 4.5 : 3}" fill="#fff9ee" stroke="#2f1c23" stroke-width="1.5"/>
          <circle cx="${Math.round(w * 0.79)}" cy="${Math.round(h * 0.48)}" r="${tier === 2 ? 2.2 : 1.5}" fill="#2f1c23"/>
          <path d="M ${Math.round(w * 0.48)} ${Math.round(h * 0.48)} Q ${Math.round(w * 0.44)} ${Math.round(h * 0.56)} ${Math.round(w * 0.48)} ${Math.round(h * 0.64)}" fill="none" stroke="#2f1c23" stroke-width="2"/>
          ${crown}
        </svg>`;
      };
      renderFish(0);

      const caption = document.createElement("div");
      caption.className = "toy-status";
      caption.textContent = "Honest: basically a tiny minnow.";
      box.appendChild(svgWrap);
      box.appendChild(caption);
      stageEl.appendChild(box);

      const choices = [
        { label: "Tiny minnow (truth)", note: "Honest: basically a tiny minnow.", reply: "R. laughs and admits it slipped right off the line." },
        { label: "As big as a boot", note: "Slight brag: a decent brook trout.", reply: "Fair enough! Mira will nod politely." },
        { label: "Bigger than the bakery!", note: "Total lie: villagers will definitely gossip!", reply: "Locked in! Half the square is about to roast R." },
      ];
      choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = idx === 2 ? "paper-btn primary" : "paper-btn";
        btn.textContent = choice.label;
        btn.addEventListener("click", () => {
          chosen = idx;
          renderFish(idx);
          caption.textContent = choice.note;
          bodyEl.textContent = choice.reply;
          audio.playStoneClack?.(idx * 2);
        });
        actsEl.appendChild(btn);
      });
    },
  });
}

export function launchCiderRhythmModal(audio, onWin) {
  let hits = 0;
  let phase = 0;
  let rafId = 0;
  let active = true;
  openToyModal({
    eyebrow: "ORCHARD RHYTHM",
    title: "Cider Cart Clap Freestyle",
    body: "Tap CLAP while the glowing pulse crosses the gold ring (3 hits).",
    onCleanup: () => { active = false; if (rafId) cancelAnimationFrame(rafId); },
    render: ({ stageEl, actsEl, bodyEl, close }) => {
      const ring = document.createElement("div");
      ring.className = "toy-rhythm-ring";
      const target = document.createElement("div");
      target.className = "toy-rhythm-target";
      const pulse = document.createElement("div");
      pulse.className = "toy-rhythm-pulse";
      ring.appendChild(target);
      ring.appendChild(pulse);
      const status = document.createElement("div");
      status.className = "toy-status";
      status.textContent = "Streak: 0 / 3";
      stageEl.appendChild(ring);
      stageEl.appendChild(status);

      const tick = () => {
        if (!active) return;
        phase = (phase + 0.022) % 1;
        const size = 28 + Math.abs(Math.sin(phase * Math.PI)) * 78;
        pulse.style.width = `${size}px`;
        pulse.style.height = `${size}px`;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      const clapBtn = document.createElement("button");
      clapBtn.type = "button";
      clapBtn.className = "paper-btn primary";
      clapBtn.textContent = "CLAP!";
      clapBtn.addEventListener("click", () => {
        const size = 28 + Math.abs(Math.sin(phase * Math.PI)) * 78;
        const onBeat = Math.abs(size - 68) < 22;
        if (onBeat) {
          hits += 1;
          audio.playPedestal?.(hits);
          status.textContent = `Crisp pour! Streak: ${hits} / 3`;
          if (hits >= 3) {
            bodyEl.textContent = "Frothy foam hat earned! Kabir will brag about your timing.";
            onWin();
            setTimeout(close, 650);
          }
        } else {
          audio.playStoneClack?.(0);
          status.textContent = `Slightly early/late - try on the gold ring! (${hits}/3)`;
        }
      });
      actsEl.appendChild(clapBtn);
    },
  });
}

export function launchFireflyDjModal(audio, onWin) {
  const pattern = [0, 2, 1, 2];
  let step = 0;
  let playing = true;
  openToyModal({
    eyebrow: "GLASSHOUSE ECHO",
    title: "Firefly Jar DJ",
    body: "Watch the 4-beat blink, then tap the matching jars.",
    render: ({ stageEl, actsEl, bodyEl, close }) => {
      const row = document.createElement("div");
      row.className = "toy-jar-row";
      const colors = ["#fae078", "#8ce0d2", "#f8bcc8"];
      const names = ["Gold", "Jade", "Rose"];
      const jars = colors.map((col, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "toy-jar-btn";
        btn.style.setProperty("--jar-col", col);
        btn.textContent = names[idx];
        btn.addEventListener("click", () => {
          if (playing) return;
          btn.classList.add("lit");
          setTimeout(() => btn.classList.remove("lit"), 180);
          audio.playPedestal?.(idx);
          if (idx === pattern[step]) {
            step += 1;
            bodyEl.textContent = `Matched ${step} / ${pattern.length}!`;
            if (step >= pattern.length) {
              bodyEl.textContent = "The glasshouse hums in harmony! Secret rhythm unlocked.";
              onWin();
              setTimeout(close, 650);
            }
          } else {
            step = 0;
            bodyEl.textContent = "Oops, fireflies giggled and blinked again. Watch closely!";
            playPattern();
          }
        });
        row.appendChild(btn);
        return btn;
      });
      stageEl.appendChild(row);

      const playPattern = () => {
        playing = true;
        step = 0;
        pattern.forEach((pIdx, i) => {
          setTimeout(() => {
            jars[pIdx].classList.add("lit");
            audio.playPedestal?.(pIdx);
            setTimeout(() => jars[pIdx].classList.remove("lit"), 260);
            if (i === pattern.length - 1) setTimeout(() => { playing = false; }, 320);
          }, 360 + i * 480);
        });
      };
      const replay = document.createElement("button");
      replay.type = "button";
      replay.className = "paper-btn";
      replay.textContent = "Replay beat";
      replay.addEventListener("click", playPattern);
      actsEl.appendChild(replay);
      playPattern();
    },
  });
}

export function launchCairnMemoryModal(audio, onWin, onFail) {
  const target = [2, 0, 1];
  const labels = ["Flat River Stone", "Round Pebble", "Mossy Cap"];
  let picked = [];
  openToyModal({
    eyebrow: "RUIN ARCHAEOLOGY",
    title: "Cairn Memory Stack",
    body: "Match the gramophone chord order: High, Low, Mid.",
    render: ({ stageEl, actsEl, bodyEl, close }) => {
      const status = document.createElement("div");
      status.className = "toy-status";
      status.textContent = "Stack: empty";
      stageEl.appendChild(status);
      const row = document.createElement("div");
      row.className = "toy-choice-col";
      labels.forEach((lbl, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "paper-btn";
        b.textContent = lbl;
        b.addEventListener("click", () => {
          audio.playStoneClack?.(idx);
          picked.push(idx);
          status.textContent = `Stack: ${picked.map((k) => labels[k].split(" ")[0]).join(" -> ")}`;
          if (picked.length === target.length) {
            const ok = target.every((v, i) => picked[i] === v);
            if (ok) {
              bodyEl.textContent = "Perfect stack. Even the ruin raccoon nods once.";
              onWin();
              setTimeout(close, 700);
            } else {
              bodyEl.textContent = "Clatter! A tiny raccoon peeks out judging your architecture.";
              onFail();
              picked = [];
              status.textContent = "Try High (Mossy), Low (Flat), Mid (Round)";
            }
          }
        });
        row.appendChild(b);
      });
      stageEl.appendChild(row);
      const hear = document.createElement("button");
      hear.type = "button";
      hear.className = "paper-btn";
      hear.textContent = "Hear tones";
      hear.addEventListener("click", () => {
        target.forEach((t, i) => setTimeout(() => audio.playStoneClack?.(t), i * 360));
      });
      actsEl.appendChild(hear);
    },
  });
}

export function launchFogDoodleModal(audio, onSave) {
  let drawing = false;
  let strokes = 0;
  openToyModal({
    eyebrow: "GLASSHOUSE WINDOW",
    title: "Fog Glass Doodle",
    body: "Drag across the misty glass to wipe a drawing, then tell R. what it is.",
    render: ({ stageEl, actsEl, bodyEl, close }) => {
      const cvs = document.createElement("canvas");
      cvs.width = 280;
      cvs.height = 128;
      cvs.className = "toy-fog-canvas";
      const g = cvs.getContext("2d");
      g.fillStyle = "rgba(218, 232, 246, 0.85)";
      g.fillRect(0, 0, 280, 128);
      g.fillStyle = "rgba(42, 34, 62, 0.35)";
      g.font = "12px sans-serif";
      g.fillText("wipe with finger or mouse", 68, 68);
      const wipe = (ev) => {
        if (!drawing) return;
        const r = cvs.getBoundingClientRect();
        const x = ((ev.clientX - r.left) / r.width) * 280;
        const y = ((ev.clientY - r.top) / r.height) * 128;
        g.globalCompositeOperation = "destination-out";
        g.beginPath();
        g.arc(x, y, 10, 0, Math.PI * 2);
        g.fill();
        g.globalCompositeOperation = "source-over";
        strokes += 1;
      };
      cvs.addEventListener("pointerdown", (e) => { drawing = true; wipe(e); });
      cvs.addEventListener("pointermove", wipe);
      window.addEventListener("pointerup", () => { drawing = false; }, { once: false });
      stageEl.appendChild(cvs);

      ["Flower", "Cat", "Suspicious Duck"].forEach((label) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "paper-btn primary";
        b.textContent = label;
        b.addEventListener("click", () => {
          audio.playPet?.();
          const joke = label === "Flower" ? "Looks like a very confident turnip." : label === "Cat" ? "Definitely a loaf with ears." : "Peak modern art.";
          bodyEl.textContent = `R. squints: "${joke}" Saved for the Shrine!`;
          onSave(strokes > 0 ? label : "Mysterious Smudge");
          setTimeout(close, 750);
        });
        actsEl.appendChild(b);
      });
    },
  });
}

export function launchSilenceChoiceModal(audio, onFinish) {
  let elapsed = 0;
  let timer = 0;
  openToyModal({
    eyebrow: "QUIET QUESTION",
    title: "Did you actually mind walking this far with me?",
    body: "You can answer... or just stay quiet 4 seconds and let R. ramble.",
    closeLabel: "Walk away",
    onCleanup: () => { if (timer) clearInterval(timer); },
    render: ({ stageEl, actsEl, bodyEl, close }) => {
      const barWrap = document.createElement("div");
      barWrap.className = "toy-meter-wrap";
      const fill = document.createElement("div");
      fill.className = "toy-meter-fill";
      fill.style.width = "0%";
      barWrap.appendChild(fill);
      const status = document.createElement("div");
      status.className = "toy-status";
      status.textContent = "Listening quietly...";
      stageEl.appendChild(barWrap);
      stageEl.appendChild(status);

      timer = setInterval(() => {
        elapsed += 0.1;
        fill.style.width = `${Math.min(100, (elapsed / 4) * 100)}%`;
        if (elapsed >= 4) {
          clearInterval(timer);
          timer = 0;
          audio.playLetterOpen?.();
          status.textContent = 'R.: "...Okay fine. I only stayed brave because you laughed at the momos."';
          bodyEl.textContent = "Silence paid off with the honest answer.";
          onFinish(true);
        }
      }, 100);

      const jokeBtn = document.createElement("button");
      jokeBtn.type = "button";
      jokeBtn.className = "paper-btn primary";
      jokeBtn.textContent = "Tease him";
      jokeBtn.addEventListener("click", () => {
        if (timer) { clearInterval(timer); timer = 0; }
        audio.playPet?.();
        status.textContent = 'R.: "Worth every wet shoe, honestly."';
        onFinish(false);
        setTimeout(close, 850);
      });
      actsEl.appendChild(jokeBtn);
    },
  });
}

export function launchChoiceListModal({ eyebrow, title, body, options, audio, onPick }) {
  openToyModal({
    eyebrow,
    title,
    body,
    render: ({ stageEl, bodyEl, close }) => {
      const col = document.createElement("div");
      col.className = "toy-choice-col";
      for (const opt of options) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "paper-btn";
        b.textContent = opt.label;
        b.addEventListener("click", () => {
          audio.playPet?.();
          if (opt.reply) bodyEl.textContent = opt.reply;
          onPick(opt);
          setTimeout(close, opt.reply ? 800 : 120);
        });
        col.appendChild(b);
      }
      stageEl.appendChild(col);
    },
  });
}

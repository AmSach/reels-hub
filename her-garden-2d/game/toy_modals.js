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
    if (!backdrop.classList.contains("open")) return;
    if (spec.onCleanup) spec.onCleanup();
    backdrop.classList.remove("open");
    backdrop.onclick = null;
    if (spec.onClose) spec.onClose();
  };

  backdrop.onclick = (ev) => {
    if (ev.target === backdrop) close();
  };

  if (spec.render) {
    spec.render({ stageEl, actsEl, bodyEl, titleEl, close });
  }
  if (!spec.hideCloseButton) {
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "paper-btn toy-close-btn";
    doneBtn.textContent = spec.closeLabel || "Close";
    doneBtn.addEventListener("click", close);
    actsEl.appendChild(doneBtn);
  }

  backdrop.classList.add("open");
  return close;
}

export function launchStretchTruthModal(audio, onFinish) {
  let chosen = 0; // 0 = tiny minnow, 1 = boot trout, 2 = bakery monster lie
  let closingTimer = 0;
  let pickedAlready = false;
  openToyModal({
    eyebrow: "BROOK FISH STORY",
    title: "How big was R.'s fish?",
    body: "R. claims a huge fish got away in this brook. Pick what story you tell the village.",
    closeLabel: "Cancel",
    onCleanup: () => { if (closingTimer) clearTimeout(closingTimer); },
    onClose: () => { if (pickedAlready) onFinish(chosen === 2, chosen === 2 ? 100 : chosen === 1 ? 55 : 18); },
    render: ({ stageEl, bodyEl, close }) => {
      const pond = document.createElement("div");
      pond.className = "fish-pond-stage";

      const fishWrap = document.createElement("div");
      fishWrap.className = "fish-pond-sprite";

      const renderFish = (tier) => {
        const w = tier === 0 ? 48 : tier === 1 ? 112 : 216;
        const h = tier === 0 ? 24 : tier === 1 ? 42 : 58;
        const bodyCol = tier === 0 ? "#8ecae6" : tier === 1 ? "#4ca0c4" : "#f2a038";
        const bellyCol = tier === 0 ? "#dff4fc" : tier === 1 ? "#b6e2f0" : "#ffe6a8";
        const finCol = tier === 0 ? "#5a96b3" : tier === 1 ? "#2b6787" : "#d84c3b";
        const crown = tier === 2
          ? `<polygon points="94,10 100,2 106,10 112,2 118,10 116,16 96,16" fill="#fad672" stroke="#23141f" stroke-width="2" shape-rendering="crispEdges"/>`
          : "";
        fishWrap.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" class="fish-svg tier-${tier}">
          <polygon points="${Math.round(w * 0.24)},${Math.round(h * 0.54)} 2,6 2,${h - 6}" fill="${finCol}" stroke="#23141f" stroke-width="2"/>
          <ellipse cx="${Math.round(w * 0.57)}" cy="${Math.round(h * 0.58)}" rx="${Math.round(w * 0.35)}" ry="${Math.round(h * 0.30)}" fill="${bodyCol}" stroke="#23141f" stroke-width="2"/>
          <ellipse cx="${Math.round(w * 0.59)}" cy="${Math.round(h * 0.68)}" rx="${Math.round(w * 0.26)}" ry="${Math.round(h * 0.14)}" fill="${bellyCol}"/>
          <circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.50)}" r="${tier === 2 ? 5 : 3.2}" fill="#fff9ee" stroke="#23141f" stroke-width="1.6"/>
          <circle cx="${Math.round(w * 0.80)}" cy="${Math.round(h * 0.50)}" r="${tier === 2 ? 2.4 : 1.6}" fill="#23141f"/>
          ${crown}
        </svg>`;
      };
      renderFish(0);

      const scaleBar = document.createElement("div");
      scaleBar.className = "fish-scale-bar";
      scaleBar.innerHTML = `<span>3 IN</span><span>14 IN</span><span>12 FT!</span>`;
      const waterNote = document.createElement("div");
      waterNote.className = "fish-pond-caption";
      waterNote.textContent = "Honest size: barely a minnow.";

      pond.appendChild(fishWrap);
      pond.appendChild(scaleBar);
      pond.appendChild(waterNote);
      stageEl.appendChild(pond);

      const col = document.createElement("div");
      col.className = "toy-choice-grid";
      const choices = [
        { key: "1", title: "Tiny minnow", sub: "Tell the truth", note: "Honest size: barely a minnow.", reply: "R. laughs and admits it slipped right off." },
        { key: "2", title: "As big as a boot", sub: "Slight brag", note: "Respectable catch: a plump brook trout.", reply: "Mira will nod politely at that one." },
        { key: "3", title: "Bigger than the bakery!", sub: "Total lie - village gossips", note: "Legendary lie locked in!", reply: "Half the square is about to roast R.!" },
      ];
      const buttons = [];
      choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `toy-choice-card${idx === 2 ? " accent" : ""}`;
        btn.innerHTML = `<span class="toy-choice-key">${choice.key}</span><span class="toy-choice-copy"><strong>${choice.title}</strong><small>${choice.sub}</small></span>`;
        btn.addEventListener("click", () => {
          if (pickedAlready) return;
          pickedAlready = true;
          chosen = idx;
          buttons.forEach((b, bi) => b.classList.toggle("picked", bi === idx));
          renderFish(idx);
          waterNote.textContent = choice.note;
          bodyEl.textContent = choice.reply;
          audio.playStoneClack?.(idx * 2);
          closingTimer = setTimeout(close, 900);
        });
        buttons.push(btn);
        col.appendChild(btn);
      });
      stageEl.appendChild(col);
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
  let alive = true;
  const timers = [];
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      if (alive) fn();
    }, ms);
    timers.push(id);
    return id;
  };
  openToyModal({
    eyebrow: "GLASSHOUSE ECHO",
    title: "Firefly Jar DJ",
    body: "Watch the 4-beat blink, then tap the matching jars.",
    onCleanup: () => {
      alive = false;
      while (timers.length) clearTimeout(timers.pop());
    },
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
          later(() => btn.classList.remove("lit"), 180);
          audio.playPedestal?.(idx);
          if (idx === pattern[step]) {
            step += 1;
            bodyEl.textContent = `Matched ${step} / ${pattern.length}!`;
            if (step >= pattern.length) {
              bodyEl.textContent = "The glasshouse hums in harmony! Secret rhythm unlocked.";
              onWin();
              later(close, 650);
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
        while (timers.length) clearTimeout(timers.pop());
        playing = true;
        step = 0;
        pattern.forEach((pIdx, i) => {
          later(() => {
            jars[pIdx].classList.add("lit");
            audio.playPedestal?.(pIdx);
            later(() => jars[pIdx].classList.remove("lit"), 260);
            if (i === pattern.length - 1) later(() => { playing = false; }, 320);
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
  let closeTimer = 0;
  const onUp = () => { drawing = false; };
  openToyModal({
    eyebrow: "GLASSHOUSE WINDOW",
    title: "Fog Glass Doodle",
    body: "Drag across the misty glass to wipe a drawing, then tell R. what it is.",
    onCleanup: () => {
      window.removeEventListener("pointerup", onUp);
      if (closeTimer) clearTimeout(closeTimer);
    },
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
      window.addEventListener("pointerup", onUp);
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
          closeTimer = setTimeout(close, 750);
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
          status.textContent = 'R.: "...Okay fine. I only stayed brave because you laughed at the canteen food."';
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
  let picked = false;
  openToyModal({
    eyebrow,
    title,
    body,
    closeLabel: "Close",
    render: ({ stageEl, bodyEl, close }) => {
      const col = document.createElement("div");
      col.className = "toy-choice-grid";
      options.forEach((opt, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "toy-choice-card";
        b.innerHTML = `<span class="toy-choice-key">${idx + 1}</span><span class="toy-choice-copy"><strong>${opt.label}</strong></span>`;
        b.addEventListener("click", () => {
          if (picked) return;
          picked = true;
          b.classList.add("picked");
          audio.playPet?.();
          if (opt.reply) bodyEl.textContent = opt.reply;
          onPick(opt);
          setTimeout(close, opt.reply ? 850 : 120);
        });
        col.appendChild(b);
      });
      stageEl.appendChild(col);
    },
  });
}

/* Vocab-Pop! Usagi & Shisa Interactive Spring Gestures, Pose Swapping & Star-Pop FX */
(function () {
  const INK = "#1b1d4d";
  const COLORS = ["#ffd23f", "#ff7ab6", "#3b6bff", "#3fdcb0", "#a77bff", "#ff922b"];

  // Resolve sprite base path automatically (works on Hub, units/uX/, grammar/relative-clauses/, games/, and inline data URIs)
  const INLINE = window.__VP_INLINE_SPRITES || null;
  function detectAssetPrefix() {
    const sc = document.querySelector('script[src*="usagi-shisa-pop.js"]');
    if (sc) {
      const src = sc.getAttribute("src");
      return src.replace(/assets\/js\/usagi-shisa-pop\.js.*$/, "assets/chiikawa/");
    }
    const img = document.querySelector('img[src*="assets/chiikawa/"]');
    if (img) {
      const s = img.getAttribute("src");
      return s.replace(/assets\/chiikawa\/[^/]+$/, "assets/chiikawa/");
    }
    return "assets/chiikawa/";
  }
  const PREFIX = detectAssetPrefix();

  function spriteUrl(file) {
    if (INLINE && INLINE[file]) return INLINE[file];
    return PREFIX + file;
  }

  const CAST = {
    usagi: {
      name: "Usagi",
      idle: () => spriteUrl("usagi_idle.png"),
      happy: () => spriteUrl("usagi_happy.png"),
      w: 76,
      h: 104,
      aura: "#fff0a8",
      bubbleBg: "#ffd23f",
      cheers: ["YAHA!!", "UNA!!", "HA-HA!", "POP!!", "URA!!"]
    },
    shisa: {
      name: "Shisa",
      idle: () => spriteUrl("shisa_idle.png"),
      happy: () => spriteUrl("shisa_happy.png"),
      w: 84,
      h: 84,
      aura: "#ffe0b8",
      bubbleBg: "#ffd8a8",
      cheers: ["SUPER!!", "SHINE!!", "GREAT!", "YES!!", "SPARKLE!"]
    }
  };

  // Gentle Dopa-Pop Web Audio Chord Synth (activates cleanly on user click)
  let actx = null;
  function playPopChord(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
      const now = actx.currentTime;
      const notes = kind === "big"
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === "oops"
          ? [330, 293.66]
          : [587.33, 880];
      notes.forEach((freq, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = kind === "oops" ? "triangle" : "sine";
        o.frequency.setValueAtTime(freq, now + i * 0.045);
        g.gain.setValueAtTime(0.0001, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.075, now + i * 0.045 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.17);
        o.connect(g);
        g.connect(actx.destination);
        o.start(now + i * 0.045);
        o.stop(now + i * 0.045 + 0.19);
      });
    } catch (_) {}
  }

  // Spring solver ported from Vocab-Pop!
  class Spring {
    constructor(val = 1, k = 240, d = 11.5) {
      this.value = val;
      this.target = val;
      this.velocity = 0;
      this.k = k;
      this.d = d;
    }
    kick(impulse) {
      this.velocity += impulse;
    }
    step(dt) {
      const f = -this.k * (this.value - this.target) - this.d * this.velocity;
      this.velocity += f * dt;
      this.value += this.velocity * dt;
    }
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Create full-viewport FX overlay (SVG particles + HTML pop bubbles)
  const overlay = document.createElement("div");
  overlay.id = "vp-fx-overlay";
  const fxSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  fxSvg.setAttribute("width", "100%");
  fxSvg.setAttribute("height", "100%");
  fxSvg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:visible;";
  overlay.appendChild(fxSvg);
  document.body.appendChild(overlay);

  const particles = [];

  function spawnStarBurst(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 120 + Math.random() * 190;
      const isStar = i % 2 === 0;
      const col = COLORS[i % COLORS.length];
      const node = document.createElementNS("http://www.w3.org/2000/svg", isStar ? "path" : "circle");
      if (isStar) {
        const r = 7 + Math.random() * 5;
        const r2 = r * 0.42;
        node.setAttribute(
          "d",
          `M 0 ${-r} L ${r2} ${-r2} L ${r} 0 L ${r2} ${r2} L 0 ${r} L ${-r2} ${r2} L ${-r} 0 L ${-r2} ${-r2} Z`
        );
      } else {
        node.setAttribute("r", (4 + Math.random() * 3.5).toFixed(1));
      }
      node.setAttribute("fill", col);
      node.setAttribute("stroke", INK);
      node.setAttribute("stroke-width", "2");
      fxSvg.appendChild(node);
      particles.push({
        node,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 70,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 520,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.28
      });
    }
  }

  function showPopBubble(x, y, text, bg = "#ffd23f", below = false) {
    const b = document.createElement("div");
    b.className = "vp-pop-bubble" + (below ? " below" : "");
    b.textContent = text;
    b.style.background = bg;
    b.style.left = clamp(x, 76, window.innerWidth - 76) + "px";
    b.style.top = (below ? Math.max(44, y) : Math.max(54, y)) + "px";
    overlay.appendChild(b);
    setTimeout(() => b.remove(), 940);
  }

  function launchFlyingWordPill(fromRect, labelText, targetStage) {
    const sx = fromRect.left + fromRect.width / 2;
    const sy = fromRect.top + fromRect.height / 2;
    let tx = sx;
    let ty = Math.max(70, sy - 115);
    if (targetStage && targetStage.el) {
      const sr = targetStage.el.getBoundingClientRect();
      if (sr.bottom > 0 && sr.top < window.innerHeight) {
        tx = sr.left + sr.width / 2;
        ty = sr.top + 38;
      }
    }
    const pill = document.createElement("div");
    pill.className = "vp-flying-word";
    pill.textContent = "★ " + labelText;
    overlay.appendChild(pill);

    const start = performance.now();
    const dur = 460;
    const cx = (sx + tx) * 0.5;
    const cy = Math.min(sy, ty) - 95;

    function anim(now) {
      const k = Math.min(1, (now - start) / dur);
      const inv = 1 - k;
      const x = inv * inv * sx + 2 * inv * k * cx + k * k * tx;
      const y = inv * inv * sy + 2 * inv * k * cy + k * k * ty;
      const sc = 0.85 + Math.sin(k * Math.PI) * 0.35;
      const rot = -10 * (1 - k);
      pill.style.left = x.toFixed(1) + "px";
      pill.style.top = y.toFixed(1) + "px";
      pill.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
      if (k < 1) {
        requestAnimationFrame(anim);
      } else {
        pill.remove();
        spawnStarBurst(tx, ty, 10);
      }
    }
    requestAnimationFrame(anim);
  }

  // Build Interactive SVG Stage Actors inside every .hero-mascots
  const stages = [];
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };

  class BuddyActor {
    constructor(svg, speciesKey, homeX, homeY, id) {
      this.cfg = CAST[speciesKey];
      this.key = speciesKey;
      this.x = homeX;
      this.y = homeY;
      this.id = id;
      this.lift = 0;
      this.rot = 0;
      this.stretchX = 1;
      this.pose = "idle";
      this.sq = new Spring(1, 250, 11.2);
      this.tilt = new Spring(0, 180, 10.5);
      this.lean = new Spring(0, 150, 12);
      this.animState = null;
      this.happyUntil = 0;
      this.sweatUntil = 0;

      this.root = svgEl("g", {}, svg);
      this.shadow = svgEl("ellipse", {
        cx: 0, cy: 0, rx: this.cfg.w * 0.36, ry: 7.5, fill: INK, opacity: "0.17"
      }, this.root);

      this.bodyG = svgEl("g", {}, this.root);
      this.aura = svgEl("circle", {
        cx: 0, cy: -this.cfg.h * 0.45, r: Math.max(this.cfg.w, this.cfg.h) * 0.46,
        fill: this.cfg.aura, opacity: "0.52"
      }, this.bodyG);

      this.img = svgEl("image", {
        x: -this.cfg.w / 2,
        y: -this.cfg.h,
        width: this.cfg.w,
        height: this.cfg.h,
        preserveAspectRatio: "xMidYMax meet",
        href: this.cfg.idle()
      }, this.bodyG);

      // 4-point Vocab-Pop Anime Sparkles!
      this.sparkles = svgEl("g", { opacity: "0", transform: `translate(0 ${-this.cfg.h + 8})` }, this.bodyG);
      const wx = this.cfg.w * 0.46;
      this.sparkles.innerHTML =
        `<path d="M${-wx} 12 L${-wx + 4} 2 L${-wx + 8} 12 L${-wx + 18} 16 L${-wx + 8} 20 L${-wx + 4} 30 L${-wx} 20 L${-wx - 10} 16 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M${wx - 4} 4 L${wx} -5 L${wx + 4} 4 L${wx + 13} 8 L${wx + 4} 12 L${wx} 21 L${wx - 4} 12 L${wx - 13} 8 Z" fill="#ff7ab6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;

      // Cute anime sweat drop for gentle wrong-answer feedback
      this.sweat = svgEl("path", {
        d: `M${this.cfg.w * 0.36} ${-this.cfg.h + 18} Q${this.cfg.w * 0.46} ${-this.cfg.h + 31} ${this.cfg.w * 0.36} ${-this.cfg.h + 38} Q${this.cfg.w * 0.26} ${-this.cfg.h + 31} ${this.cfg.w * 0.36} ${-this.cfg.h + 18} Z`,
        fill: "#7fd8ff", stroke: INK, "stroke-width": "2.2", opacity: "0"
      }, this.bodyG);
    }

    setPose(p) {
      if (this.pose !== p) {
        this.pose = p;
        this.img.setAttribute("href", p === "happy" ? this.cfg.happy() : this.cfg.idle());
      }
      this.sparkles.setAttribute("opacity", p === "happy" ? "1" : "0");
    }

    triggerGesture(moveName, now) {
      const moves = ["spinjump", "doublehop", "starjump", "wiggle"];
      const mv = moveName || pick(moves);
      this.setPose("happy");
      this.happyUntil = now + 1250;
      this.sweatUntil = 0;
      this.sq.value = 0.78;
      this.sq.kick(2.6);

      if (mv === "spinjump") {
        this.animState = { kind: "hop", start: now, dur: 520, height: 36, spin: 360 };
      } else if (mv === "starjump") {
        this.animState = { kind: "starjump", start: now, dur: 460, height: 34 };
      } else if (mv === "doublehop") {
        this.animState = { kind: "doublehop", start: now, dur: 540, height: 28 };
      } else {
        this.animState = { kind: "wiggle", start: now, dur: 440 };
      }
    }

    triggerSweat(now) {
      this.setPose("idle");
      this.happyUntil = 0;
      this.sweatUntil = now + 1100;
      this.sq.kick(-1.6);
      this.animState = { kind: "wiggle", start: now, dur: 380 };
    }

    step(dt, now) {
      this.sq.step(dt);
      this.tilt.step(dt);
      this.lean.step(dt);

      this.lift = 0;
      this.rot = 0;
      this.stretchX = 1;

      if (this.animState) {
        const st = this.animState;
        const k = (now - st.start) / st.dur;
        if (k >= 1) {
          this.animState = null;
          this.sq.value = 0.82;
          this.sq.kick(2.1);
        } else if (st.kind === "hop") {
          this.lift = Math.sin(k * Math.PI) * st.height;
          this.rot = st.spin * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        } else if (st.kind === "starjump") {
          this.lift = Math.sin(k * Math.PI) * st.height;
          this.stretchX = 1 + Math.sin(k * Math.PI) * 0.16;
        } else if (st.kind === "doublehop") {
          const sub = (k * 2) % 1;
          const h = k < 0.5 ? st.height * 0.78 : st.height * 1.1;
          this.lift = Math.sin(sub * Math.PI) * h;
        } else if (st.kind === "wiggle") {
          this.rot = Math.sin(k * Math.PI * 4) * 13;
        }
      }

      if (this.happyUntil && now > this.happyUntil) {
        this.happyUntil = 0;
        this.setPose("idle");
      }
      this.sweat.setAttribute("opacity", this.sweatUntil && now < this.sweatUntil ? "1" : "0");

      const breath = Math.sin(now / 430 + this.id * 1.7) * 0.032;
      const sy = (this.sq.value + breath);
      const sx = this.stretchX / Math.sqrt(Math.max(0.35, sy));
      const sway = Math.sin(now / 680 + this.id * 2.1) * 1.8 + this.rot + this.lean.value;
      const by = this.y - this.lift;

      this.bodyG.setAttribute(
        "transform",
        `translate(${this.x.toFixed(1)} ${by.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`
      );
      const shScale = clamp(1 - this.lift / 95, 0.38, 1);
      this.shadow.setAttribute(
        "transform",
        `translate(${this.x.toFixed(1)} ${(this.y - 2).toFixed(1)}) scale(${(shScale * sx).toFixed(3)} ${shScale.toFixed(3)})`
      );
    }
  }

  document.querySelectorAll(".hero-mascots").forEach((box, idx) => {
    box.innerHTML = "";
    box.classList.add("vp-stage");
    box.setAttribute("title", "Tap Usagi & Shisa for Vocab-Pop cheers!");
    const svg = svgEl("svg", { viewBox: "0 0 236 138" }, box);

    // Meadow pill platform inside SVG
    svgEl("rect", {
      x: "16", y: "106", width: "204", height: "22", rx: "11",
      fill: "#8ce99a", stroke: INK, "stroke-width": "2.8"
    }, svg);

    const usagi = new BuddyActor(svg, "usagi", 76, 117, idx * 2 + 1);
    const shisa = new BuddyActor(svg, "shisa", 162, 117, idx * 2 + 2);
    // Start cheerful on first load!
    usagi.triggerGesture("doublehop", performance.now());
    setTimeout(() => shisa.triggerGesture("wiggle", performance.now()), 180);

    const stObj = { el: box, svg, usagi, shisa, nextIdleAt: performance.now() + 3600 };
    stages.push(stObj);

    box.addEventListener("pointermove", (e) => {
      const r = box.getBoundingClientRect();
      const relX = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      usagi.lean.target = clamp(relX * 7, -8, 8);
      shisa.lean.target = clamp(relX * 7, -8, 8);
    });
    box.addEventListener("pointerleave", () => {
      usagi.lean.target = 0;
      shisa.lean.target = 0;
    });

    box.addEventListener("click", (e) => {
      const r = box.getBoundingClientRect();
      const clickedLeft = (e.clientX - r.left) < r.width / 2;
      const now = performance.now();
      const lead = clickedLeft ? usagi : shisa;
      const buddy = clickedLeft ? shisa : usagi;
      lead.triggerGesture(pick(["spinjump", "starjump", "doublehop"]), now);
      setTimeout(() => buddy.triggerGesture(pick(["hop", "wiggle", "doublehop"]), performance.now()), 110);

      const bx = r.left + (clickedLeft ? r.width * 0.33 : r.width * 0.68);
      const by = r.top + 18;
      showPopBubble(bx, by, pick(lead.cfg.cheers), lead.cfg.bubbleBg);
      spawnStarBurst(e.clientX || bx, e.clientY || (r.top + 60), 16);
      playPopChord("big");
    });
  });

  // Wire Topnav Usagi & Shisa Duo Pop Button
  document.querySelectorAll(".brand-pop-duo").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.remove("popping");
      void btn.offsetWidth;
      btn.classList.add("popping");

      const imgs = btn.querySelectorAll("img");
      if (imgs[0]) imgs[0].src = CAST.usagi.happy();
      if (imgs[1]) imgs[1].src = CAST.shisa.happy();

      const r = btn.getBoundingClientRect();
      const pickWho = Math.random() < 0.5 ? CAST.usagi : CAST.shisa;
      showPopBubble(r.left + r.width / 2, r.bottom + 8, pick(pickWho.cheers), pickWho.bubbleBg, true);
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
      playPopChord("big");

      // Also make hero Usagi & Shisa cheer if visible!
      const now = performance.now();
      stages.forEach((st) => {
        st.usagi.triggerGesture("spinjump", now);
        st.shisa.triggerGesture("starjump", now);
      });
    });
  });

  // Wire Trap Mascot Badges (.trap-ava)
  document.querySelectorAll(".trap-ava").forEach((ava, i) => {
    const isUsagi = i % 2 === 0;
    const who = isUsagi ? CAST.usagi : CAST.shisa;
    ava.setAttribute("title", `Tap ${who.name}!`);
    ava.addEventListener("click", () => {
      const r = ava.getBoundingClientRect();
      showPopBubble(r.left + r.width / 2, r.top, pick(who.cheers), who.bubbleBg);
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, 12);
      playPopChord("pop");
    });
  });

  // Global Celebration Helper (triggered by Vocab Chips & Practice Answers!)
  function celebrateAll(originEl, wordLabel, big = false) {
    const now = performance.now();
    const st = stages[0];
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, big ? 16 : 10);
      if (wordLabel) {
        launchFlyingWordPill(r, wordLabel, st);
      }
    }
    if (st) {
      st.usagi.triggerGesture(big ? "spinjump" : "doublehop", now);
      st.shisa.triggerGesture(big ? "starjump" : "wiggle", now);
      const sr = st.el.getBoundingClientRect();
      if (sr.bottom > 20 && sr.top < window.innerHeight) {
        const speaker = Math.random() < 0.5 ? st.usagi : st.shisa;
        showPopBubble(
          sr.left + (speaker === st.usagi ? sr.width * 0.32 : sr.width * 0.68),
          sr.top + 14,
          pick(speaker.cfg.cheers),
          speaker.cfg.bubbleBg
        );
      }
    }
  }

  function encourageAll(originEl) {
    const now = performance.now();
    const st = stages[0];
    if (st) {
      st.usagi.triggerSweat(now);
      st.shisa.triggerSweat(now);
    }
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      showPopBubble(r.left + r.width / 2, r.top, "TRY AGAIN!", "#ffe3e3");
    }
    playPopChord("oops");
  }

  // 1) Hook every Vocabulary Chip (.vchip) -> Elastic Vocab Pop + Flying Star Word Pill!
  document.querySelectorAll(".vchip").forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.remove("vp-pop");
      void chip.offsetWidth;
      chip.classList.add("vp-pop");
      const clone = chip.cloneNode(true);
      clone.querySelectorAll(".mini-zh").forEach((z) => z.remove());
      const cleanWord = clone.textContent.trim().slice(0, 24);
      celebrateAll(chip, cleanWord, false);
    });
  });

  // 2) Watch all .feedback boxes -> celebrate with Usagi & Shisa on .feedback.ok, encourage on .feedback.no!
  let lastClickedBtn = null;
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (b) lastClickedBtn = b;
  }, true);

  document.querySelectorAll(".feedback").forEach((fb) => {
    let prevClass = fb.className;
    let prevText = fb.textContent;
    const obs = new MutationObserver(() => {
      if (fb.className === prevClass && fb.textContent === prevText) return;
      prevClass = fb.className;
      prevText = fb.textContent;
      if (fb.classList.contains("ok")) {
        celebrateAll(lastClickedBtn || fb, "SPOT ON!", true);
        playPopChord("big");
      } else if (fb.classList.contains("no")) {
        encourageAll(lastClickedBtn || fb);
      }
    });
    obs.observe(fb, { attributes: true, childList: true, characterData: true, attributeFilter: ["class"] });
  });

  // Main 60fps Animation Loop for Springs, Idle Gestures & SVG Confetti Particles
  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    // Step Usagi & Shisa stages + periodic playful idle hops/winks
    for (const st of stages) {
      if (now > st.nextIdleAt) {
        st.nextIdleAt = now + 3800 + Math.random() * 2400;
        const who = Math.random() < 0.5 ? st.usagi : st.shisa;
        if (!who.animState) {
          who.triggerGesture(pick(["wiggle", "doublehop"]), now);
        }
      }
      st.usagi.step(dt, now);
      st.shisa.step(dt, now);
    }

    // Step burst particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.node.remove();
        particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const alpha = 1 - p.life / p.maxLife;
      const sc = 0.55 + alpha * 0.65;
      p.node.setAttribute("opacity", alpha.toFixed(2));
      p.node.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(1)}) scale(${sc.toFixed(2)})`);
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Expose QA hook for deterministic browser testing
  window.__vpQA = {
    stageCount: () => stages.length,
    popNow: () => {
      const btn = document.querySelector(".brand-pop-duo");
      if (btn) btn.click();
    }
  };
})();

/* P.6 English Portal Interactive Engine (Winter Chiikawa Edition):
 * 1) Low-Opacity Winter Sky & Drifting Fluffy Clouds Backdrop
 * 2) Christmas Snowfall Canvas with 7 Distinct Chiikawa Character-Shaped Snowflakes (+ Snow Toggle)
 * 3) Multi-Pose & Costumed Official Chiikawa Cast (8 Characters incl. Bookshop Kani, 43 New Poses/Sprites, Santa/Xmas/Cosplay Wardrobe, 5-Q Golden & 11-Game 24K Solid Gold Usagi)
 * 4) Personalized Server-Authenticated Daily Reading First-Visit Check-In & Reminder (Zero Student Data in Code)
 */
(function () {
  "use strict";

  const INK = "#1b1d4d";
  const COLORS = ["#ffd23f", "#ff7ab6", "#3b6bff", "#3fdcb0", "#a77bff", "#ff922b"];
  const QUEST_KEY = "hcy_p6_quest_v1";
  const SNOW_PREF_KEY = "hcy_p6_snow_on_v1";
  const IWB_PREF_KEY = "hcy_p6_iwb_mode_v1";
  const DR_BRIDGE_KEY = "hcy_6d_dr_bridge_v3";
  const DR_TAB_BRIDGE_KEY = "hcy_6d_dr_tab_bridge_v3";
  const DR_SNOOZE_KEY = "hcy_6d_dr_snooze_v1";
  const SI_DAILY_BRIDGE_KEY = "hcy_p6_self_intro_daily_bridge_v1";
  const SI_LEGACY_STORE_KEY = "hcy_p6_koupen_self_intro_v1";
  const DR_API_URL = "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";

  const IS_LOCALHOST = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const INLINE = window.__VP_INLINE_SPRITES || null;

  function detectRootPrefix() {
    const sc = document.querySelector('script[src*="usagi-shisa-pop.js"]');
    if (sc) return sc.getAttribute("src").replace(/assets\/js\/usagi-shisa-pop\.js.*$/, "");
    const link = document.querySelector('link[href*="assets/css/portal.css"]');
    if (link) return link.getAttribute("href").replace(/assets\/css\/portal\.css.*$/, "");
    return "";
  }
  const ROOT = detectRootPrefix();
  const PREFIX = ROOT + "assets/chiikawa/";
  const spriteUrl = (file) => (INLINE && INLINE[file] ? INLINE[file] : PREFIX + file);

  function dailyReadingPortalUrl() {
    if (IS_LOCALHOST && location.port === "8771") return "http://localhost:8772/";
    return ROOT + "daily-reading/";
  }

  function selfIntroStudioUrl() {
    return ROOT + "games/star-card-u1-u5/?mode=selfintro";
  }

  function hkTodayStr() {
    try {
      return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Hong_Kong" });
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  // 1. LOW-OPACITY WINTER SKY & DRIFTING PUFFY CLOUDS BACKDROP
  // =========================================================================
  function mountSkyAndClouds() {
    if (document.getElementById("vp-sky-clouds-bg")) return;
    const sky = document.createElement("div");
    sky.id = "vp-sky-clouds-bg";
    sky.setAttribute("aria-hidden", "true");
    sky.innerHTML =
      `<svg class="vp-cloud-track t1" viewBox="0 0 1600 170" fill="none" xmlns="http://www.w3.org/2000/svg">` +
        `<g transform="translate(80 18)">` +
          `<ellipse cx="122" cy="86" rx="108" ry="26" fill="#dbeafe"/>` +
          `<ellipse cx="118" cy="78" rx="104" ry="28" fill="#ffffff"/>` +
          `<circle cx="72" cy="62" r="38" fill="#ffffff"/>` +
          `<circle cx="122" cy="48" r="48" fill="#ffffff"/>` +
          `<circle cx="172" cy="64" r="34" fill="#ffffff"/>` +
        `</g>` +
        `<g transform="translate(620 34) scale(0.92)">` +
          `<ellipse cx="118" cy="84" rx="98" ry="24" fill="#dbeafe"/>` +
          `<ellipse cx="115" cy="76" rx="95" ry="26" fill="#ffffff"/>` +
          `<circle cx="75" cy="62" r="34" fill="#ffffff"/>` +
          `<circle cx="120" cy="50" r="44" fill="#ffffff"/>` +
          `<circle cx="164" cy="65" r="30" fill="#ffffff"/>` +
        `</g>` +
        `<g transform="translate(1150 14) scale(1.06)">` +
          `<ellipse cx="128" cy="88" rx="114" ry="26" fill="#dbeafe"/>` +
          `<ellipse cx="125" cy="80" rx="110" ry="28" fill="#ffffff"/>` +
          `<circle cx="76" cy="64" r="40" fill="#ffffff"/>` +
          `<circle cx="130" cy="46" r="50" fill="#ffffff"/>` +
          `<circle cx="182" cy="64" r="36" fill="#ffffff"/>` +
        `</g>` +
      `</svg>` +
      `<svg class="vp-cloud-track t2" viewBox="0 0 1600 170" fill="none" xmlns="http://www.w3.org/2000/svg">` +
        `<g transform="translate(310 22) scale(0.96)">` +
          `<ellipse cx="120" cy="84" rx="105" ry="24" fill="#dbeafe"/>` +
          `<ellipse cx="118" cy="76" rx="102" ry="26" fill="#ffffff"/>` +
          `<circle cx="72" cy="60" r="36" fill="#ffffff"/>` +
          `<circle cx="122" cy="46" r="46" fill="#ffffff"/>` +
          `<circle cx="170" cy="62" r="33" fill="#ffffff"/>` +
        `</g>` +
        `<g transform="translate(930 28) scale(0.88)">` +
          `<ellipse cx="118" cy="84" rx="98" ry="23" fill="#dbeafe"/>` +
          `<ellipse cx="116" cy="76" rx="95" ry="25" fill="#ffffff"/>` +
          `<circle cx="76" cy="62" r="34" fill="#ffffff"/>` +
          `<circle cx="120" cy="50" r="42" fill="#ffffff"/>` +
          `<circle cx="162" cy="64" r="30" fill="#ffffff"/>` +
        `</g>` +
        `<g transform="translate(1360 18) scale(0.82)">` +
          `<ellipse cx="115" cy="82" rx="92" ry="22" fill="#dbeafe"/>` +
          `<ellipse cx="112" cy="75" rx="90" ry="24" fill="#ffffff"/>` +
          `<circle cx="74" cy="60" r="32" fill="#ffffff"/>` +
          `<circle cx="116" cy="48" r="40" fill="#ffffff"/>` +
          `<circle cx="156" cy="62" r="28" fill="#ffffff"/>` +
        `</g>` +
      `</svg>` +
      `<svg class="vp-cloud-track t3" viewBox="0 0 1600 170" fill="none" xmlns="http://www.w3.org/2000/svg">` +
        `<g transform="translate(150 24) scale(0.85)">` +
          `<ellipse cx="118" cy="84" rx="98" ry="22" fill="#dbeafe"/>` +
          `<ellipse cx="116" cy="76" rx="95" ry="24" fill="#ffffff"/>` +
          `<circle cx="76" cy="62" r="33" fill="#ffffff"/>` +
          `<circle cx="120" cy="49" r="42" fill="#ffffff"/>` +
          `<circle cx="162" cy="64" r="29" fill="#ffffff"/>` +
        `</g>` +
        `<g transform="translate(1060 20) scale(0.90)">` +
          `<ellipse cx="120" cy="84" rx="102" ry="23" fill="#dbeafe"/>` +
          `<ellipse cx="118" cy="76" rx="98" ry="25" fill="#ffffff"/>` +
          `<circle cx="74" cy="62" r="35" fill="#ffffff"/>` +
          `<circle cx="122" cy="48" r="44" fill="#ffffff"/>` +
          `<circle cx="168" cy="64" r="31" fill="#ffffff"/>` +
        `</g>` +
      `</svg>`;
    document.body.insertBefore(sky, document.body.firstChild);
  }

  // =========================================================================
  // 2. CHIIKAWA CHARACTER-SHAPED CHRISTMAS SNOWFALL CANVAS
  // =========================================================================
  let snowEnabled = true;
  try {
    const savedSnow = localStorage.getItem(SNOW_PREF_KEY);
    if (savedSnow === "0") snowEnabled = false;
  } catch (_) {}

  let iwbModeEnabled = false;
  try {
    const qpIwb = new URLSearchParams(location.search).get("iwb");
    if (qpIwb === "1") {
      iwbModeEnabled = true;
      localStorage.setItem(IWB_PREF_KEY, "1");
    } else if (qpIwb === "0") {
      iwbModeEnabled = false;
      localStorage.setItem(IWB_PREF_KEY, "0");
    } else if (localStorage.getItem(IWB_PREF_KEY) === "1") {
      iwbModeEnabled = true;
    }
  } catch (_) {}
  if (iwbModeEnabled) document.body.classList.add("vp-iwb-mode");

  let snowCanvas = null;
  let snowCtx = null;
  let snowW = 0;
  let snowH = 0;
  const snowFlakes = [];
  const snowStamps = {};

  function drawMiniFrostStar(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(59, 130, 246, 0.58)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  function buildChiikawaSnowStamps() {
    const shapes = ["usagi", "chii", "hachi", "shisa", "momonga", "rakko", "kani", "crystal"];
    shapes.forEach((kind) => {
      const c = document.createElement("canvas");
      c.width = 72;
      c.height = 72;
      const g = c.getContext("2d");
      g.translate(36, 39);

      g.shadowColor = "rgba(59, 130, 246, 0.35)";
      g.shadowBlur = 5;
      g.fillStyle = "rgba(255, 255, 255, 0.94)";
      g.strokeStyle = "rgba(59, 130, 246, 0.78)";
      g.lineWidth = 2.4;
      g.lineJoin = "round";
      g.lineCap = "round";

      if (kind === "usagi") {
        // Tall upright Usagi bunny ears + round head
        const drawSil = (doFill) => {
          g.beginPath();
          g.ellipse(-6.5, -19, 4.3, 12.5, -0.10, 0, Math.PI * 2);
          g.ellipse(6.5, -19, 4.3, 12.5, 0.10, 0, Math.PI * 2);
          g.arc(0, 2, 13.5, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, 0, 2.5, 5.2);
      } else if (kind === "chii") {
        // Round Chiikawa bear ears + round head
        const drawSil = (doFill) => {
          g.beginPath();
          g.arc(-10.5, -10.5, 5.4, 0, Math.PI * 2);
          g.arc(10.5, -10.5, 5.4, 0, Math.PI * 2);
          g.arc(0, 1, 14, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, 0, 1.5, 5.2);
      } else if (kind === "hachi") {
        // Pointed Hachiware cat ears + round head + subtle bangs frost V
        const drawSil = (doFill) => {
          g.beginPath();
          g.moveTo(-13, -5);
          g.lineTo(-12.5, -18.5);
          g.lineTo(-3, -11.5);
          g.closePath();
          g.moveTo(13, -5);
          g.lineTo(12.5, -18.5);
          g.lineTo(3, -11.5);
          g.closePath();
          g.moveTo(14, 1);
          g.arc(0, 1, 14, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        g.beginPath();
        g.strokeStyle = "rgba(59, 130, 246, 0.55)";
        g.lineWidth = 1.7;
        g.moveTo(-9, -8);
        g.lineTo(0, -2);
        g.lineTo(9, -8);
        g.stroke();
        drawMiniFrostStar(g, 0, 4, 4.4);
      } else if (kind === "shisa") {
        // Scalloped Okinawan lion-dog mane petals + ears around round face
        const drawSil = (doFill) => {
          g.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (Math.PI * 2 * i) / 8;
            g.arc(Math.cos(ang) * 12.5, Math.sin(ang) * 11.5, 5.5, 0, Math.PI * 2);
          }
          g.arc(0, 0, 13.5, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, 0, 0.5, 5.2);
      } else if (kind === "momonga") {
        // Momonga round head + wide ears + big curled fluffy squirrel tail puff on side
        const drawSil = (doFill) => {
          g.beginPath();
          g.arc(13, -3, 9.5, 0, Math.PI * 2);
          g.arc(15, -11, 6.2, 0, Math.PI * 2);
          g.ellipse(-11, -10, 5.8, 4.2, -0.5, 0, Math.PI * 2);
          g.ellipse(7, -11, 5.8, 4.2, 0.5, 0, Math.PI * 2);
          g.arc(-2, 1, 13, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, -2, 1.5, 4.8);
      } else if (kind === "rakko") {
        // Rakko otter head + diagonal hero sword hilt behind
        g.save();
        g.strokeStyle = "rgba(59, 130, 246, 0.80)";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-17, 15);
        g.lineTo(17, -19);
        g.moveTo(9, -17);
        g.lineTo(15, -11);
        g.stroke();
        g.restore();
        const drawSil = (doFill) => {
          g.beginPath();
          g.arc(-10, -9, 4.6, 0, Math.PI * 2);
          g.arc(10, -9, 4.6, 0, Math.PI * 2);
          g.arc(0, 1, 13.5, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, 0, 1.5, 4.8);
      } else if (kind === "kani") {
        // Bookshop Friend Kani: round head + two cute crab-claw headband ribbons
        const drawSil = (doFill) => {
          g.beginPath();
          g.arc(-9.5, -13.5, 5.6, 0.35, Math.PI * 1.85);
          g.arc(9.5, -13.5, 5.6, -Math.PI * 0.85, 2.8);
          g.moveTo(13.5, 2);
          g.arc(0, 2, 13.5, 0, Math.PI * 2);
          if (doFill) g.fill(); else g.stroke();
        };
        drawSil(false);
        drawSil(true);
        drawMiniFrostStar(g, 0, 2.5, 4.8);
      } else {
        // Classic 6-arm Christmas dendritic ice snowflake
        g.translate(0, -3);
        g.strokeStyle = "rgba(59, 130, 246, 0.78)";
        g.lineWidth = 2.2;
        for (let k = 0; k < 6; k++) {
          g.save();
          g.rotate((k * Math.PI) / 3);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -17);
          g.moveTo(0, -10);
          g.lineTo(-4.5, -14);
          g.moveTo(0, -10);
          g.lineTo(4.5, -14);
          g.stroke();
          g.restore();
        }
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(0, 0, 3.2, 0, Math.PI * 2);
        g.fill();
      }
      snowStamps[kind] = c;
    });
  }

  const CHAR_FLAKE_KINDS = ["usagi", "chii", "hachi", "shisa", "momonga", "rakko", "kani"];

  function makeSnowFlake(initialSpread) {
    const roll = Math.random();
    const isChar = roll < 0.60;
    const isCrystal = !isChar && roll < 0.82;
    const kind = isChar
      ? CHAR_FLAKE_KINDS[Math.floor(Math.random() * CHAR_FLAKE_KINDS.length)]
      : (isCrystal ? "crystal" : "dot");
    const size = isChar
      ? (20 + Math.random() * 12)
      : (isCrystal ? (14 + Math.random() * 8) : (3.2 + Math.random() * 3.8));
    return {
      kind,
      x: Math.random() * Math.max(320, snowW),
      y: initialSpread ? (Math.random() * Math.max(480, snowH)) : (-32 - Math.random() * 40),
      size,
      vy: (isChar ? 24 : 20) + Math.random() * 26,
      swayAmp: 14 + Math.random() * 22,
      swayFreq: 0.6 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.55,
      vrot: isChar ? ((Math.random() - 0.5) * 0.45) : ((Math.random() - 0.5) * 1.1),
      alpha: isChar ? (0.76 + Math.random() * 0.20) : (0.62 + Math.random() * 0.28)
    };
  }

  function resizeSnowCanvas() {
    if (!snowCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    snowW = window.innerWidth;
    snowH = window.innerHeight;
    snowCanvas.width = Math.floor(snowW * dpr);
    snowCanvas.height = Math.floor(snowH * dpr);
    snowCtx = snowCanvas.getContext("2d");
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function mountChiikawaSnowfall() {
    buildChiikawaSnowStamps();
    snowCanvas = document.createElement("canvas");
    snowCanvas.id = "vp-chii-snow-canvas";
    snowCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(snowCanvas);
    resizeSnowCanvas();
    window.addEventListener("resize", resizeSnowCanvas);

    const targetCount = window.innerWidth < 720 ? 44 : 74;
    for (let i = 0; i < targetCount; i++) {
      snowFlakes.push(makeSnowFlake(true));
    }
    snowCanvas.style.display = snowEnabled ? "block" : "none";
  }

  function stepSnowfall(dt, nowSec) {
    if (!snowEnabled || !snowCtx) return;
    snowCtx.clearRect(0, 0, snowW, snowH);
    for (let i = 0; i < snowFlakes.length; i++) {
      const f = snowFlakes[i];
      f.y += f.vy * dt;
      const drawX = f.x + Math.sin(nowSec * f.swayFreq + f.phase) * f.swayAmp;
      if (f.kind === "usagi" || CHAR_FLAKE_KINDS.includes(f.kind)) {
        // Gentle pendulum rock so character ears stay upright and super recognizable!
        f.rot = Math.sin(nowSec * 1.1 + f.phase) * 0.26;
      } else {
        f.rot += f.vrot * dt;
      }

      if (f.y > snowH + 36) {
        const nf = makeSnowFlake(false);
        snowFlakes[i] = nf;
        continue;
      }

      snowCtx.save();
      snowCtx.globalAlpha = f.alpha;
      snowCtx.translate(drawX, f.y);
      if (f.kind === "dot") {
        snowCtx.fillStyle = "#ffffff";
        snowCtx.strokeStyle = "rgba(96, 165, 250, 0.55)";
        snowCtx.lineWidth = 1.1;
        snowCtx.beginPath();
        snowCtx.arc(0, 0, f.size, 0, Math.PI * 2);
        snowCtx.fill();
        snowCtx.stroke();
      } else {
        snowCtx.rotate(f.rot);
        const stamp = snowStamps[f.kind];
        if (stamp) {
          snowCtx.drawImage(stamp, -f.size / 2, -f.size / 2, f.size, f.size);
        }
      }
      snowCtx.restore();
    }
  }

  // =========================================================================
  // 3. GAMES QUEST & MULTI-POSE / COSTUMED CHIIKAWA CAST (8 CHARACTERS!)
  // =========================================================================
  const ALL_GAMES = [
    { id: "objection_court",  slug: "objection-court",                    title: "⚖️ OBJECTION! Grammar Court",   rule: "Win Acquittal (≥75 Trust)", url: "games/objection-court/" },
    { id: "star_card",        slug: "star-card-u1-u5",                    title: "🍀 Positive Penguin Voice Studio", rule: "Clear Deck or K.O. Boss", url: "games/star-card-u1-u5/" },
    { id: "u5_cctv",          slug: "P6_U5_Game1_999_Eyewitness_CCTV",    title: "📹 999 Eyewitness CCTV",        rule: "Solve all 8 CCTV cases",    url: "units/u5/P6_U5_Game1_999_Eyewitness_CCTV.html" },
    { id: "u5_guess_who",     slug: "P6_U5_Game2_Guess_Who_Chester_Town", title: "🕵️ Guess Who? Chester Town",    rule: "Convict culprit & warrant", url: "units/u5/P6_U5_Game2_Guess_Who_Chester_Town.html" },
    { id: "u5_s_quiz",        slug: "P6_U5_Plural_S_Sound_Quiz",          title: "🎯 Plural '-s' Sound Quiz",     rule: "Score ≥70% accuracy",       url: "units/u5/P6_U5_Plural_S_Sound_Quiz.html" },
    { id: "u4_vocab_pop",     slug: "vocab-pop",                          title: "🐰 Vocab Pop! Save the Earth",  rule: "Complete full stage round", url: "https://mrcheunghcy.github.io/students-game/vocab-pop/" },
    { id: "u4_eco_chronicle", slug: "eco-chronicle",                      title: "⚔️ Eco-Chronicle Boss RPG",     rule: "K.O. a Boss / Win Match",   url: "https://mrcheunghcy.github.io/students-game/eco-chronicle/" },
    { id: "u3_weather_vocab", slug: "weather-vocab-game",                 title: "🌪️ Weather Vocab Game",         rule: "Score ≥5 & finish screen",  url: "games/u3/weather-vocab-game/" },
    { id: "u3_conditionals",  slug: "zero-first-conditionals",            title: "⚡ Zero / First Conditionals",  rule: "Score ≥40 pts (2★+)",       url: "games/u3/zero-first-conditionals/" },
    { id: "u1_told_to",       slug: "told-to-game",                       title: "🤒 Told-To Clinic Game",        rule: "Score ≥7 / 10",             url: "games/u1/told-to-game.html" },
    { id: "u1_tug_of_war",    slug: "dictation-tug-of-war",               title: "🪢 Dictation Tug-of-War",       rule: "Win match or Solo round",   url: "games/u1/dictation-tug-of-war/" }
  ];

  if (IS_LOCALHOST) {
    try {
      const qp = new URLSearchParams(location.search).get("qa_demo");
      if (qp === "reset") {
        localStorage.removeItem(QUEST_KEY);
        localStorage.removeItem("hcy_p6_u4_vocab_pop_v1");
        localStorage.removeItem("hcy_p6u5_cctv_best");
      } else if (qp === "all11") {
        const cur = JSON.parse(localStorage.getItem(QUEST_KEY) || "{}") || {};
        cur.clearedGames = {};
        ALL_GAMES.forEach((g) => { cur.clearedGames[g.id] = true; });
        cur.pendingMythicCelebration = true;
        cur.mythicAutoEquipped = false;
        localStorage.setItem(QUEST_KEY, JSON.stringify(cur));
      }
    } catch (_) {}
  }

  function loadQuest() {
    let st = {};
    try { st = JSON.parse(localStorage.getItem(QUEST_KEY) || "{}") || {}; } catch (_) { st = {}; }
    if (!st.clearedGames || typeof st.clearedGames !== "object") st.clearedGames = {};
    if (!Array.isArray(st.solvedQuestions)) st.solvedQuestions = [];
    try {
      const vp = JSON.parse(localStorage.getItem("hcy_p6_u4_vocab_pop_v1") || "null");
      if (vp && vp.bestScore > 0) st.clearedGames["u4_vocab_pop"] = true;
      if (Number(localStorage.getItem("hcy_p6u5_cctv_best") || 0) >= 400) st.clearedGames["u5_cctv"] = true;
    } catch (_) {}
    return st;
  }
  function saveQuest(st) {
    try { localStorage.setItem(QUEST_KEY, JSON.stringify(st)); } catch (_) {}
  }

  let questState = loadQuest();
  function solvedCount() { return questState.solvedQuestions.length; }
  function clearedGamesCount() { return ALL_GAMES.filter((g) => !!questState.clearedGames[g.id]).length; }
  function allGamesCleared() { return clearedGamesCount() >= ALL_GAMES.length; }

  const CAST = {
    usagi: {
      name: "Usagi",
      idle: () => spriteUrl("usagi_idle.png"),
      happy: () => spriteUrl("usagi_happy.png"),
      goldIdle: () => spriteUrl("usagi_gold_idle.png"),
      goldHappy: () => spriteUrl("usagi_gold_happy.png"),
      poses: [
        { id: "idle",        file: "usagi_idle.png",        label: "Ready!",       upright: true },
        { id: "happy",       file: "usagi_happy.png",       label: "YAHA!!",       upright: true },
        { id: "dance",       file: "usagi_dance.png",       label: "Groove Dance!",upright: true },
        { id: "peace",       file: "usagi_peace.png",       label: "Peace ✌️",     upright: true },
        { id: "doublepeace", file: "usagi_doublepeace.png", label: "Double V!!",   upright: true },
        { id: "handstand",   file: "usagi_handstand.png",   label: "Handstand!!",  upright: false },
        { id: "tailshake",   file: "usagi_tailshake.png",   label: "Pom-Pom Tail!",upright: false },
        { id: "slide",       file: "usagi_slide.png",       label: "Ice Slide!",   upright: false },
        { id: "glowstick",   file: "usagi_glowstick.png",   label: "Glow Cheer!",  upright: false },
        { id: "angel",       file: "usagi_angel.png",       label: "Angel Wings!", upright: false }
      ],
      nativeCostumes: {
        party_idol: "usagi_party.png",
        cool_shades: "usagi_cool.png",
        pea_beetle: "usagi_angel.png"
      },
      w: 74, h: 102, hatRatio: 0.69, hatTilt: 11, hatDx: 7, neckRatio: 0.25, handX: 0.42, handY: 0.26,
      pajamaCol: "#a9e34b", aura: "#fff0a8", bubbleBg: "#ffd23f",
      cheers: ["YAHA!!", "UNA!!", "HA-HA!", "URA!!", "MERRY XMAS!"]
    },
    shisa: {
      name: "Shisa",
      idle: () => spriteUrl("shisa_idle.png"),
      happy: () => spriteUrl("shisa_happy.png"),
      poses: [
        { id: "idle",    file: "shisa_idle.png",    label: "Ready!",      upright: true },
        { id: "happy",   file: "shisa_happy.png",   label: "Super!!",     upright: true },
        { id: "peace",   file: "shisa_peace.png",   label: "Peace ✌️",    upright: true },
        { id: "heart",   file: "shisa_heart.png",   label: "Big Heart ♥", upright: true },
        { id: "sparkle", file: "shisa_sparkle.png", label: "Sparkle ✨",  upright: true },
        { id: "wave",    file: "shisa_wave.png",    label: "Haisai Wave!",upright: true },
        { id: "wink",    file: "shisa_wink.png",    label: "Star Wink!",  upright: true }
      ],
      nativeCostumes: {},
      w: 82, h: 84, hatRatio: 0.90, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.40, handY: 0.27,
      pajamaCol: "#ffa94d", aura: "#ffd8a8", bubbleBg: "#ffd8a8",
      cheers: ["SUPER!!", "SHINE!!", "IRASSHAI!", "GREAT!", "YES!!"]
    },
    kani: {
      name: "Kani",
      idle: () => spriteUrl("kani_idle.png"),
      happy: () => spriteUrl("kani_happy.png"),
      poses: [
        { id: "idle",    file: "kani_idle.png",    label: "Bookshop!",   upright: true },
        { id: "happy",   file: "kani_happy.png",   label: "Happy Read!", upright: true },
        { id: "cheer",   file: "kani_cheer.png",   label: "Cheer!!",     upright: true },
        { id: "excited", file: "kani_excited.png", label: "Read First!", upright: true }
      ],
      nativeCostumes: {},
      w: 68, h: 76, hatRatio: 0.81, hatTilt: -3, hatDx: 0, neckRatio: 0.24, handX: 0.41, handY: 0.26,
      pajamaCol: "#ff8787", aura: "#ffe3e3", bubbleBg: "#ffc9c9",
      cheers: ["READ TIME!", "GREAT BOOK!", "YAY~!", "SO SMART!"]
    },
    chii: {
      name: "Chiikawa",
      idle: () => spriteUrl("chii_idle.png"),
      happy: () => spriteUrl("chii_happy.png"),
      poses: [
        { id: "idle",     file: "chii_idle.png",     label: "Ready!",    upright: true },
        { id: "happy",    file: "chii_happy.png",    label: "Waa~!",     upright: true },
        { id: "dance",    file: "chii_dance.png",    label: "Boogie!",   upright: true },
        { id: "peace",    file: "chii_peace.png",    label: "Peace ✌️",  upright: true },
        { id: "cheer",    file: "chii_cheer.png",    label: "Cheer!!",   upright: true },
        { id: "sparkle",  file: "chii_sparkle.png",  label: "Twinkle ✨",upright: true },
        { id: "sasumata", file: "chii_sasumata.png", label: "Sasumata!", upright: false }
      ],
      nativeCostumes: {
        pajama: "chii_pajama_hood.png",
        pea_beetle: "chii_beetle_suit.png",
        sasumata: "chii_sasumata.png"
      },
      w: 64, h: 72, hatRatio: 0.91, hatTilt: -4, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#faa2c1", aura: "#ffd6e8", bubbleBg: "#ffd6e8",
      cheers: ["WAA~!", "YAY!!", "NICE!", "CUTE!"]
    },
    hachi: {
      name: "Hachiware",
      idle: () => spriteUrl("hachi_idle.png"),
      happy: () => spriteUrl("hachi_happy.png"),
      poses: [
        { id: "idle",   file: "hachi_idle.png",   label: "Ready!",      upright: true },
        { id: "happy",  file: "hachi_happy.png",  label: "Spot On!",    upright: true },
        { id: "sing",   file: "hachi_sing.png",   label: "Guitar Song!",upright: false },
        { id: "fly",    file: "hachi_fly.png",    label: "Sky Fly!",    upright: false },
        { id: "cheer",  file: "hachi_cheer.png",  label: "Big Cheer!",  upright: true },
        { id: "love",   file: "hachi_love.png",   label: "Love ♥",      upright: true },
        { id: "fluffy", file: "hachi_fluffy.png", label: "Winter Fur!", upright: true }
      ],
      nativeCostumes: {
        pea_beetle: "hachi_pea_pod.png",
        sasumata: "hachi_sasumata.png"
      },
      w: 64, h: 74, hatRatio: 0.87, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#74c0fc", aura: "#cfe4ff", bubbleBg: "#d0ebff",
      cheers: ["SPOT ON!", "AWESOME!", "WE DID IT!", "OK!!"]
    },
    momonga: {
      name: "Momonga",
      idle: () => spriteUrl("momonga_idle.png"),
      happy: () => spriteUrl("momonga_happy.png"),
      poses: [
        { id: "idle",   file: "momonga_idle.png",   label: "Ready!",      upright: true },
        { id: "happy",  file: "momonga_happy.png",  label: "Praise Me!",  upright: true },
        { id: "praise", file: "momonga_praise.png", label: "Look At Me!", upright: true },
        { id: "peace",  file: "momonga_peace.png",  label: "Peace ✌️",    upright: true },
        { id: "fluff",  file: "momonga_fluff.png",  label: "Fluffy Spin!",upright: false }
      ],
      nativeCostumes: {},
      w: 68, h: 72, hatRatio: 0.89, hatTilt: -5, hatDx: -2, neckRatio: 0.24, handX: 0.40, handY: 0.26,
      pajamaCol: "#d0bfff", aura: "#e6d8ff", bubbleBg: "#e5dbff",
      cheers: ["PRAISE ME!", "TA-DA!!", "SO CUTE!", "HEHE!"]
    },
    rakko: {
      name: "Rakko",
      idle: () => spriteUrl("rakko_idle.png"),
      happy: () => spriteUrl("rakko_happy.png"),
      poses: [
        { id: "idle",  file: "rakko_idle.png",  label: "Ready!",       upright: true },
        { id: "happy", file: "rakko_happy.png", label: "Bravo!",       upright: true },
        { id: "cool",  file: "rakko_cool.png",  label: "Top Ranked!",  upright: true },
        { id: "cape1", file: "rakko_cape1.png", label: "Hero Cape!",   upright: false },
        { id: "cape2", file: "rakko_cape2.png", label: "Master Cape!", upright: false }
      ],
      nativeCostumes: {
        cool_shades: "rakko_cool.png",
        sasumata: "rakko_cape1.png",
        pea_beetle: "rakko_cape2.png"
      },
      w: 66, h: 74, hatRatio: 0.94, hatTilt: 0, hatDx: 0, neckRatio: 0.20, handX: 0.42, handY: 0.25,
      pajamaCol: "#ffd43b", aura: "#fff0c4", bubbleBg: "#ffec99",
      cheers: ["BRAVO!", "HEROIC!", "SHARP!", "STRONG!"]
    },
    kuri: {
      name: "Kurimanju",
      idle: () => spriteUrl("kuri_idle.png"),
      happy: () => spriteUrl("kuri_happy.png"),
      poses: [
        { id: "idle",  file: "kuri_idle.png",  label: "Ready!",    upright: true },
        { id: "happy", file: "kuri_happy.png", label: "Haa~!",     upright: true },
        { id: "peace", file: "kuri_peace.png", label: "Peace ✌️",  upright: true },
        { id: "cup",   file: "kuri_cup.png",   label: "Warm Cup!", upright: true }
      ],
      nativeCostumes: {},
      w: 64, h: 72, hatRatio: 0.94, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#b2f2bb", aura: "#ffe7ba", bubbleBg: "#ffe8cc",
      cheers: ["HAA~!", "SOLID!", "GREAT!", "COZY!"]
    }
  };

  // 17 Free Outfits (including 8 NEW Christmas & Official Cosplay Outfits!) + 4 Golden Practice Milestones + 1 Ultimate 24K Gold Usagi!
  const COSTUME_LIST = [
    { key: "santa",        label: "🎅 Santa Claus",      tier: "free",   cheers: ["HO HO HO!", "MERRY XMAS!", "SANTA POP!"] },
    { key: "reindeer",     label: "🦌 Reindeer",         tier: "free",   cheers: ["JINGLE BELL!", "RUDOLPH!", "DASH AWAY!"] },
    { key: "snowman",      label: "⛄ Winter Scarf",     tier: "free",   cheers: ["LET IT SNOW!", "COZY SCARF!", "FROSTY!"] },
    { key: "xmastree",     label: "🎄 Xmas Star",        tier: "free",   cheers: ["XMAS STAR!", "TWINKLE!!", "FESTIVE!"] },
    { key: "party_idol",   label: "🎉 Party & Glow",     tier: "free",   cheers: ["PARTY TIME!", "GLOW UP!", "ENCORE!!"] },
    { key: "cool_shades",  label: "😎 Cool Shades",      tier: "free",   cheers: ["TOO COOL!", "SMOOTH!", "SHADES ON!"] },
    { key: "pea_beetle",   label: "🫛 Cosplay Suit",     tier: "free",   cheers: ["COSPLAY!!", "OK!!", "FLUTTER!"] },
    { key: "sasumata",     label: "🔱 Weeding Hero",     tier: "free",   cheers: ["SASUMATA!", "YA!!", "BRAVE HERO!"] },
    { key: "ramen",        label: "🍜 Rou Ramen",        tier: "free",   cheers: ["ROU RAMEN!", "SUPER ARBEIT!", "SLURP!!"] },
    { key: "detective",    label: "🕵️ Detective",        tier: "free",   cheers: ["ELEMENTARY!", "CAUGHT!", "CLUE FOUND!"] },
    { key: "royal",        label: "👑 Royal Crown",      tier: "free",   cheers: ["ROYAL POP!", "KING USAGI!", "MAJESTIC!"] },
    { key: "magical",      label: "🪄 Magical",          tier: "free",   cheers: ["MAGICAL POP!", "STARLIGHT!", "SPARKLE!"] },
    { key: "doctor",       label: "🩺 Clinic Doc",       tier: "free",   cheers: ["GET WELL!", "DR. USAGI!", "HEALTHY!"] },
    { key: "pajama",       label: "💤 Pajama Party",     tier: "free",   cheers: ["PAJAMA PARTY!", "COZY POP!", "YAWN~!"] },
    { key: "raincoat",     label: "🌧️ Raincoat",         tier: "free",   cheers: ["SPLASH!!", "STAY DRY!", "RAIN POP!"] },
    { key: "okinawa",      label: "🌺 Okinawa Eco",      tier: "free",   cheers: ["HAISAI!!", "GREEN EARTH!", "BLOOM!"] },
    { key: "classic",      label: "✨ Classic",          tier: "free",   cheers: [] },
    // Hidden Golden Practice Milestones (Every 5 Correct Practice Answers!)
    { key: "gold_idol",    label: "🌟 Gold Star Idol",   tier: "q5",     needQ: 5,  cheers: ["GOLDEN IDOL!", "5-Q STAR!", "ENCORE!!"] },
    { key: "gold_hero",    label: "⚡ Golden Hero Armor",tier: "q10",    needQ: 10, cheers: ["GOLDEN HERO!", "10-Q ARMOR!", "VICTORY!!"] },
    { key: "gold_monarch", label: "💎 Diamond Gold",     tier: "q15",    needQ: 15, cheers: ["DIAMOND GOLD!", "15-Q KING!", "BRILLIANT!"] },
    { key: "gold_samurai", label: "🔥 Golden Sun Shogun",tier: "q20",    needQ: 20, cheers: ["GOLDEN SHOGUN!", "20-Q MASTER!", "BLAZING!!"] },
    // Ultimate Mythic Reward: Requires Playing AND Passing ALL 11 Portal Games
    { key: "super_magical",label: "🏆 24K Gold Usagi",   tier: "mythic", needAllGames: true, cheers: ["24K GOLD USAGI!!", "ALL 11 CLEAR!", "ULTIMATE PRIZE!!"] }
  ];

  function isCostumeUnlocked(c) {
    if (c.tier === "free") return true;
    if (c.needAllGames) return allGamesCleared();
    if (c.needQ) return solvedCount() >= c.needQ;
    return false;
  }
  function unlockRequirementText(c) {
    if (c.tier === "free") return "Unlocked ✓";
    if (c.needAllGames) return `Pass ALL 11 Games (${clearedGamesCount()}/11 Passed)`;
    return `Solve ${c.needQ} Practice Qs (${Math.min(solvedCount(), c.needQ)}/${c.needQ})`;
  }

  const GUEST_ROTATION = ["kani", "chii", "hachi", "momonga", "rakko", "kuri"];

  function pageDefaults() {
    const u = document.body.getAttribute("data-unit") || "";
    if (u === "u1") return { guest: "chii",    costume: "doctor" };
    if (u === "u2") return { guest: "hachi",   costume: "pajama" };
    if (u === "u3") return { guest: "rakko",   costume: "snowman" };
    if (u === "u4") return { guest: "momonga", costume: "okinawa" };
    if (u === "u5") return { guest: "kuri",    costume: "detective" };
    if (u === "reading") return { guest: "kani", costume: "santa" };
    if (u === "rel") return { guest: "hachi",  costume: "reindeer" };
    if (location.pathname.includes("/games")) return { guest: "momonga", costume: "party_idol" };
    return { guest: "kani", costume: "santa" };
  }

  const POSE_LANDMARK_SCALE = {
    "chii_beetle_suit.png": 0.89, "chii_cheer.png": 0.86, "chii_dance.png": 0.92,
    "chii_happy.png": 0.99, "chii_idle.png": 1.00, "chii_pajama_hood.png": 0.76,
    "chii_peace.png": 0.80, "chii_sasumata.png": 0.79, "chii_sparkle.png": 0.63,
    "hachi_cheer.png": 0.75, "hachi_fluffy.png": 0.78, "hachi_fly.png": 0.86,
    "hachi_happy.png": 1.01, "hachi_idle.png": 1.00, "hachi_love.png": 0.83,
    "hachi_pea_pod.png": 0.74, "hachi_sasumata.png": 0.83, "hachi_sing.png": 0.88,
    "kani_cheer.png": 0.98, "kani_excited.png": 0.94, "kani_happy.png": 0.92, "kani_idle.png": 1.00,
    "kuri_cup.png": 0.80, "kuri_happy.png": 1.01, "kuri_idle.png": 1.00, "kuri_peace.png": 0.84,
    "momonga_fluff.png": 0.78, "momonga_happy.png": 1.09, "momonga_idle.png": 1.00,
    "momonga_peace.png": 0.87, "momonga_praise.png": 1.02,
    "rakko_cape1.png": 0.83, "rakko_cape2.png": 0.85, "rakko_cool.png": 0.82,
    "rakko_happy.png": 1.04, "rakko_idle.png": 1.00,
    "shisa_happy.png": 1.02, "shisa_heart.png": 0.93, "shisa_idle.png": 1.00,
    "shisa_peace.png": 0.84, "shisa_sparkle.png": 0.84, "shisa_wave.png": 0.87, "shisa_wink.png": 0.87,
    "usagi_angel.png": 0.71, "usagi_cool.png": 0.67, "usagi_dance.png": 0.80,
    "usagi_doublepeace.png": 0.71, "usagi_glowstick.png": 0.68, "usagi_gold_happy.png": 1.00,
    "usagi_gold_idle.png": 1.00, "usagi_handstand.png": 0.59, "usagi_happy.png": 1.00,
    "usagi_idle.png": 1.00, "usagi_party.png": 0.71, "usagi_peace.png": 0.79,
    "usagi_slide.png": 0.69, "usagi_tailshake.png": 0.82
  };

  function renderBackCostumeSVG(costumeKey, cfg, poseScale = 1) {
    const sc = (cfg.w / 78) * (0.35 + 0.65 * poseScale);
    const midY = -cfg.h * 0.45 * poseScale;
    const haloY = -cfg.h * (cfg.hatRatio + 0.14) * poseScale;

    if (costumeKey === "santa") {
      return `<g transform="translate(0 ${midY.toFixed(1)}) scale(${sc.toFixed(2)})">` +
        `<path d="M-19 -6 Q-31 11 -25 26 L25 26 Q31 11 19 -6 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M-25 23 L25 23 L24 28 L-24 28 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `</g>`;
    }
    if (costumeKey === "gold_hero") {
      return `<g transform="translate(0 ${midY.toFixed(1)}) scale(${sc.toFixed(2)})">` +
        `<path d="M-20 -6 Q-34 12 -28 28 L28 28 Q34 12 20 -6 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `</g>`;
    }
    if (costumeKey === "gold_monarch") {
      return `<g transform="translate(0 ${haloY.toFixed(1)}) scale(${sc.toFixed(2)})">` +
        `<ellipse cx="0" cy="0" rx="22" ry="6" fill="none" stroke="#ffd23f" stroke-width="4"/>` +
        `<ellipse cx="0" cy="0" rx="22" ry="6" fill="none" stroke="#fff9db" stroke-width="1.5"/>` +
        `</g>`;
    }
    if (costumeKey === "gold_samurai") {
      return `<g transform="translate(0 ${(haloY + 14 * sc).toFixed(1)}) scale(${sc.toFixed(2)})">` +
        `<circle cx="0" cy="0" r="24" fill="#fff3bf" stroke="#f59f00" stroke-width="2.5" opacity="0.88"/>` +
        `<circle cx="0" cy="0" r="18" fill="none" stroke="#ff922b" stroke-width="2" stroke-dasharray="6 5"/>` +
        `</g>`;
    }
    if (costumeKey === "super_magical") {
      return (
        `<g transform="translate(0 ${(haloY + 4 * sc).toFixed(1)}) scale(${sc.toFixed(2)})">` +
          `<g class="vp-spin-halo">` +
            `<circle cx="0" cy="0" r="28" fill="none" stroke="#ff6b6b" stroke-width="4" stroke-dasharray="16 130"/>` +
            `<circle cx="0" cy="0" r="28" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="16 130" stroke-dashoffset="-29"/>` +
            `<circle cx="0" cy="0" r="28" fill="none" stroke="#51cf66" stroke-width="4" stroke-dasharray="16 130" stroke-dashoffset="-58"/>` +
            `<circle cx="0" cy="0" r="28" fill="none" stroke="#339af0" stroke-width="4" stroke-dasharray="16 130" stroke-dashoffset="-87"/>` +
            `<circle cx="0" cy="0" r="28" fill="none" stroke="#cc5de8" stroke-width="4" stroke-dasharray="16 130" stroke-dashoffset="-116"/>` +
            `<circle cx="0" cy="0" r="31.5" fill="none" stroke="#ffd23f" stroke-width="1.8" opacity="0.90"/>` +
          `</g>` +
        `</g>` +
        `<g transform="translate(0 ${midY.toFixed(1)}) scale(${sc.toFixed(2)})">` +
          `<path d="M-16 0 Q-44 -18 -40 2 Q-36 14 -16 12 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="M-16 5 Q-38 -4 -33 14 Q-26 20 -15 14 Z" fill="#ff9cee" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M16 0 Q44 -18 40 2 Q36 14 16 12 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="M16 5 Q38 -4 33 14 Q26 20 15 14 Z" fill="#99e9f2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
        `</g>`
      );
    }
    return "";
  }

  function renderCostumeSVG(costumeKey, cfg, poseScale = 1) {
    if (!costumeKey || costumeKey === "classic") return "";
    // If character has an official full-body Nagano costume sprite for this outfit, let Nagano's art shine cleanly!
    if (cfg.nativeCostumes && cfg.nativeCostumes[costumeKey]) return "";

    const sc = (cfg.w / 78) * (0.32 + 0.68 * poseScale);
    const hy = -cfg.h * cfg.hatRatio * poseScale;
    const hdx = (cfg.hatDx || 0) * poseScale;
    const htilt = cfg.hatTilt || 0;
    const ny = -cfg.h * cfg.neckRatio * poseScale;
    const px = cfg.w * cfg.handX * (0.45 + 0.55 * poseScale);
    const py = -cfg.h * cfg.handY * poseScale;
    const lx = -cfg.w * cfg.handX * (0.45 + 0.55 * poseScale);

    const headWrap = (inner) => `<g transform="translate(${hdx.toFixed(1)} ${hy.toFixed(1)}) rotate(${htilt}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const neckWrap = (inner) => `<g transform="translate(0 ${ny.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const propWrap = (inner) => `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const leftPropWrap = (inner) => `<g transform="translate(${lx.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;

    // === NEW FESTIVE CHRISTMAS & COSPLAY WARDROBE ===
    if (costumeKey === "santa") {
      return (
        neckWrap(
          `<path d="M-16 -1 Q0 8 16 -1 L14 8 Q0 14 -14 8 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="M-16 -1 Q0 5 16 -1" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>` +
          `<circle cx="0" cy="6" r="3.8" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        headWrap(
          `<path d="M-18 2 Q-12 -18 10 -15 Q20 -13 24 -2 L15 2 Z" fill="#e03131" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<rect x="-20" y="-1" width="38" height="7.5" rx="3.8" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>` +
          `<circle cx="24" cy="-1.5" r="5.5" fill="#ffffff" stroke="${INK}" stroke-width="2.1"/>`
        ) +
        propWrap(
          `<rect x="-5" y="-5" width="14" height="13" rx="2.5" fill="#2f9e44" stroke="${INK}" stroke-width="2.1"/>` +
          `<line x1="2" y1="-5" x2="2" y2="8" stroke="#ffd23f" stroke-width="2.8"/>` +
          `<line x1="-5" y1="1.5" x2="9" y2="1.5" stroke="#ffd23f" stroke-width="2.8"/>` +
          `<circle cx="2" cy="-6" r="2.6" fill="#e03131" stroke="${INK}" stroke-width="1.5"/>`
        )
      );
    }
    if (costumeKey === "reindeer") {
      return (
        neckWrap(
          `<path d="M-15 0 Q0 8 15 0" fill="none" stroke="#e03131" stroke-width="4.5" stroke-linecap="round"/>` +
          `<circle cx="-5" cy="4" r="3" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>` +
          `<circle cx="5" cy="4" r="3" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>`
        ) +
        headWrap(
          `<path d="M-10 1 L-17 -14 M-14 -8 L-21 -11 M-15 -11 L-11 -17" stroke="#8d5524" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M10 1 L17 -14 M14 -8 L21 -11 M15 -11 L11 -17" stroke="#8d5524" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M-16 2 Q0 -3 16 2" fill="none" stroke="#c92a2a" stroke-width="3.2" stroke-linecap="round"/>` +
          `<circle cx="0" cy="0" r="3.4" fill="#e03131" stroke="${INK}" stroke-width="1.6"/>`
        ) +
        propWrap(
          `<path d="M2 10 L2 -7 A 5 5 0 0 1 11 -7 L11 -3" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>` +
          `<path d="M2 10 L2 -7 A 5 5 0 0 1 11 -7 L11 -3" fill="none" stroke="#e03131" stroke-width="2.8" stroke-dasharray="3.5 3.5" stroke-linecap="round"/>`
        )
      );
    }
    if (costumeKey === "snowman") {
      return (
        neckWrap(
          `<rect x="-16" y="-2" width="32" height="8" rx="4" fill="#e03131" stroke="${INK}" stroke-width="2.1"/>` +
          `<path d="M7 3 L12 17 L5 17 L2 4 Z" fill="#2f9e44" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<line x1="-8" y1="-2" x2="-8" y2="6" stroke="#ffffff" stroke-width="2.4"/>` +
          `<line x1="0" y1="-2" x2="0" y2="6" stroke="#2f9e44" stroke-width="2.6"/>` +
          `<line x1="8" y1="-2" x2="8" y2="6" stroke="#ffffff" stroke-width="2.4"/>`
        ) +
        headWrap(
          `<ellipse cx="0" cy="2" rx="20" ry="4" fill="#334155" stroke="${INK}" stroke-width="2.2"/>` +
          `<rect x="-13" y="-14" width="26" height="16" rx="3" fill="#334155" stroke="${INK}" stroke-width="2.2"/>` +
          `<rect x="-13" y="-4" width="26" height="4.5" fill="#e03131"/>` +
          `<circle cx="9" cy="-2" r="2.6" fill="#51cf66" stroke="${INK}" stroke-width="1.4"/>`
        ) +
        propWrap(
          `<line x1="-2" y1="10" x2="5" y2="-10" stroke="#74c0fc" stroke-width="3.2" stroke-linecap="round"/>` +
          `<circle cx="5" cy="-12" r="6" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="2"/>` +
          `<path d="M5 -17 L5 -7 M0 -12 L10 -12" stroke="#1c7ed6" stroke-width="1.8" stroke-linecap="round"/>`
        )
      );
    }
    if (costumeKey === "xmastree") {
      return (
        neckWrap(
          `<polygon points="0,2 -11,-3 -9,7" fill="#2f9e44" stroke="${INK}" stroke-width="2"/>` +
          `<polygon points="0,2 11,-3 9,7" fill="#e03131" stroke="${INK}" stroke-width="2"/>` +
          `<circle cx="0" cy="2" r="3.4" fill="#ffd23f" stroke="${INK}" stroke-width="1.7"/>`
        ) +
        headWrap(
          `<polygon points="0,-20 -16,2 16,2" fill="#2f9e44" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<circle cx="-5" cy="-4" r="2.3" fill="#ff6b6b"/>` +
          `<circle cx="5" cy="-7" r="2.3" fill="#ffd23f"/>` +
          `<circle cx="0" cy="-1" r="2.3" fill="#74c0fc"/>` +
          `<polygon points="0,-26 2,-21 7,-21 3,-18 4.5,-13 0,-16 -4.5,-13 -3,-18 -7,-21 -2,-21" fill="#ffd23f" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`
        ) +
        propWrap(
          `<circle cx="4" cy="-4" r="6.5" fill="#ffd23f" stroke="${INK}" stroke-width="2.1"/>` +
          `<circle cx="4" cy="1" r="2" fill="${INK}"/>`
        )
      );
    }
    if (costumeKey === "party_idol") {
      return (
        neckWrap(`<polygon points="0,2 -11,-3 -9,7" fill="#ff7ab6" stroke="${INK}" stroke-width="2"/><polygon points="0,2 11,-3 9,7" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="2" r="3.2" fill="#74c0fc" stroke="${INK}" stroke-width="1.7"/>`) +
        headWrap(`<polygon points="0,-19 -13,2 13,2" fill="#ff7ab6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="-20" r="4" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`) +
        propWrap(`<rect x="0" y="-13" width="5.5" height="18" rx="2.7" transform="rotate(14)" fill="#ff7ab6" stroke="${INK}" stroke-width="2"/>`) +
        leftPropWrap(`<rect x="-5.5" y="-13" width="5.5" height="18" rx="2.7" transform="rotate(-14)" fill="#3fdcb0" stroke="${INK}" stroke-width="2"/>`)
      );
    }
    if (costumeKey === "cool_shades") {
      return (
        neckWrap(`<path d="M-12 0 Q0 10 12 0" fill="none" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/><polygon points="0,4 2,8 6,8.5 3,11 4,15 0,13 -4,15 -3,11 -6,8.5 -2,8" fill="#ffd23f" stroke="${INK}" stroke-width="1.4"/>`) +
        `<g transform="translate(0 ${(-cfg.h * 0.56 * poseScale).toFixed(1)}) scale(${sc.toFixed(2)})">` +
          `<rect x="-17" y="-5" width="14" height="9" rx="3" fill="#1e293b" stroke="${INK}" stroke-width="2"/>` +
          `<rect x="3" y="-5" width="14" height="9" rx="3" fill="#1e293b" stroke="${INK}" stroke-width="2"/>` +
          `<line x1="-3" y1="-2" x2="3" y2="-2" stroke="${INK}" stroke-width="2.4"/>` +
          `<line x1="-13" y1="-3" x2="-8" y2="-3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>` +
          `<line x1="7" y1="-3" x2="12" y2="-3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>` +
        `</g>`
      );
    }
    if (costumeKey === "pea_beetle") {
      return (
        neckWrap(`<path d="M-15 -1 L15 -1 L13 11 Q0 15 -13 11 Z" fill="#69db7c" stroke="${INK}" stroke-width="2.1"/><circle cx="-5" cy="5" r="3" fill="#b2f2bb"/><circle cx="5" cy="5" r="3" fill="#b2f2bb"/>`) +
        headWrap(`<ellipse cx="0" cy="-4" rx="16" ry="8" fill="#51cf66" stroke="${INK}" stroke-width="2.2"/><path d="M0 -12 Q5 -18 10 -14" fill="none" stroke="#2b8a3e" stroke-width="2.4" stroke-linecap="round"/>`)
      );
    }
    if (costumeKey === "sasumata") {
      return (
        headWrap(`<path d="M-19 2 Q0 -3 19 2 L18 6 Q0 1 -18 6 Z" fill="#74c0fc" stroke="${INK}" stroke-width="2.1"/>`) +
        propWrap(
          `<line x1="0" y1="12" x2="4" y2="-8" stroke="#ff8787" stroke-width="3.4" stroke-linecap="round"/>` +
          `<path d="M-2 -14 A 6.5 6.5 0 0 0 11 -13" fill="none" stroke="#ff8787" stroke-width="3.4" stroke-linecap="round"/>` +
          `<path d="M-2 -14 A 6.5 6.5 0 0 0 11 -13" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`
        )
      );
    }

    // === ORIGINAL 8 STANDARD OUTFITS ===
    if (costumeKey === "ramen") {
      return (
        neckWrap(`<path d="M-15 -1 L15 -1 L13 15 Q0 18 -13 15 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="0" cy="7" r="5.5" fill="#e03131" stroke="${INK}" stroke-width="1.8"/><text x="0" y="7.5" text-anchor="middle" dominant-baseline="central" font-size="7.5" font-weight="900" fill="#fff">郎</text>`) +
        headWrap(`<path d="M-21 3 Q0 -3 21 3 L20 8 Q0 2 -20 8 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M-14 2 L-8 7 M-3 0.5 L3 5.5 M8 1.5 L14 6.5" stroke="#e03131" stroke-width="2.8" stroke-linecap="round"/><circle cx="0" cy="3" r="4.2" fill="#e03131" stroke="${INK}" stroke-width="2"/>`) +
        propWrap(`<line x1="-2" y1="-9" x2="13" y2="-13" stroke="#8d5524" stroke-width="2.2" stroke-linecap="round"/><path d="M-10 -4 L10 -4 Q9 7 0 7 Q-9 7 -10 -4 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="0" cy="-4" rx="10" ry="3" fill="#fff3bf" stroke="${INK}" stroke-width="2"/><circle cx="-3" cy="-4" r="2.2" fill="#ff922b"/><circle cx="3.5" cy="-4" r="2" fill="#ffa8a8"/>`)
      );
    }
    if (costumeKey === "detective") {
      return (
        neckWrap(`<polygon points="0,1 -9,-4 -9,5" fill="#e03131" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><polygon points="0,1 9,-4 9,5" fill="#e03131" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="1" r="2.8" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`) +
        headWrap(`<ellipse cx="0" cy="2" rx="22" ry="4.5" fill="#c99b68" stroke="${INK}" stroke-width="2.2"/><path d="M-16 2 Q-15 -14 0 -14 Q15 -14 16 2 Z" fill="#dfc196" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M-7 -12 L-7 2 M7 -12 L7 2 M-14 -6 L14 -6" stroke="#8c6239" stroke-width="1.6"/><ellipse cx="0" cy="-14.5" rx="4" ry="2.2" fill="#8c6239" stroke="${INK}" stroke-width="1.8"/>`) +
        propWrap(`<line x1="-2" y1="2" x2="-8" y2="10" stroke="#8c6239" stroke-width="3.4" stroke-linecap="round"/><circle cx="4" cy="-4" r="8.5" fill="#a5d8ff" fill-opacity="0.78" stroke="${INK}" stroke-width="2.5"/><circle cx="4" cy="-4" r="6" fill="none" stroke="#ffd23f" stroke-width="1.8"/><line x1="1" y1="-7" x2="4" y2="-8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`)
      );
    }
    if (costumeKey === "royal") {
      return (
        neckWrap(`<path d="M-17 -2 Q0 9 17 -2 L14 8 Q0 14 -14 8 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="4" r="3.6" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`) +
        headWrap(`<path d="M-15 3 L-17 -11 L-7 -4 L0 -15 L7 -4 L17 -11 L15 3 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="0" cy="-4" r="2.4" fill="#e03131" stroke="${INK}" stroke-width="1.4"/><circle cx="-9" cy="-1" r="1.9" fill="#3b6bff"/><circle cx="9" cy="-1" r="1.9" fill="#3b6bff"/>`) +
        propWrap(`<line x1="-3" y1="10" x2="6" y2="-11" stroke="#ffd23f" stroke-width="3.6" stroke-linecap="round"/><line x1="-3" y1="10" x2="6" y2="-11" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><polygon points="6,-18 8.5,-13 14,-12.5 9.8,-9 11,-3.5 6,-6.5 1,-3.5 2.2,-9 -2,-12.5 3.5,-13" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`)
      );
    }
    if (costumeKey === "magical") {
      return (
        neckWrap(`<polygon points="0,2 -12,-3 -10,7" fill="#ff7ab6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><polygon points="0,2 12,-3 10,7" fill="#ff7ab6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="2" r="3.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`) +
        headWrap(`<path d="M-18 1 Q-10 -10 0 -3 Q10 -10 18 1 Q9 5 0 1 Q-9 5 -18 1 Z" fill="#ff7ab6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="-2" r="4.2" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`) +
        propWrap(`<line x1="-3" y1="10" x2="6" y2="-10" stroke="#ff7ab6" stroke-width="3.4" stroke-linecap="round"/><path d="M-1 -8 Q-9 -12 -6 -4 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.7"/><path d="M12 -6 Q19 -9 14 -1 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.7"/><circle cx="6" cy="-11" r="5.5" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`)
      );
    }
    if (costumeKey === "doctor") {
      return (
        neckWrap(`<path d="M-11 -2 Q-12 10 0 11 Q12 10 11 -2" fill="none" stroke="#495057" stroke-width="2.5" stroke-linecap="round"/><circle cx="4" cy="11" r="3.6" fill="#dee2e6" stroke="${INK}" stroke-width="1.9"/>`) +
        headWrap(`<rect x="-15" y="-11" width="30" height="14" rx="5" fill="#ffffff" stroke="${INK}" stroke-width="2.3"/><path d="M0 -8 L0 -1 M-3.5 -4.5 L3.5 -4.5" stroke="#e03131" stroke-width="2.8" stroke-linecap="round"/>`) +
        propWrap(`<rect x="-5" y="-10" width="14" height="18" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2.1"/><path d="M2 -4 L2 2 M-1 -1 L5 -1" stroke="#20c997" stroke-width="2.4" stroke-linecap="round"/>`)
      );
    }
    if (costumeKey === "pajama") {
      const pcol = cfg.pajamaCol || "#a9e34b";
      return (
        neckWrap(`<path d="M-15 -1 L15 -1 L12 12 Q0 15 -12 12 Z" fill="${pcol}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-6" cy="5" r="1.7" fill="#ffffff"/><circle cx="6" cy="5" r="1.7" fill="#ffffff"/><circle cx="0" cy="8" r="1.8" fill="#ffffff"/>`) +
        headWrap(`<path d="M-17 3 Q-14 -14 4 -13 Q17 -12 22 -2 L15 3 Z" fill="${pcol}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="-5" cy="-4" r="2" fill="#ffffff"/><circle cx="5" cy="-6" r="2" fill="#ffffff"/><circle cx="23" cy="-2" r="4.5" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`) +
        propWrap(`<path d="M6 -11 A 9 9 0 1 0 11 5 A 6.5 6.5 0 1 1 6 -11 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`)
      );
    }
    if (costumeKey === "raincoat") {
      return (
        neckWrap(`<path d="M-16 -1 L16 -1 L19 8 Q0 12 -19 8 Z" fill="#ffd43b" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="4" r="2.6" fill="#4dabf7" stroke="${INK}" stroke-width="1.6"/>`) +
        headWrap(`<path d="M-22 3 Q0 -2 22 3 Q16 7 -16 7 Z" fill="#fab005" stroke="${INK}" stroke-width="2.1"/><path d="M-16 3 Q-15 -13 0 -13 Q15 -13 16 3 Z" fill="#ffd43b" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>`) +
        propWrap(`<line x1="4" y1="-13" x2="2" y2="10" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M-9 -9 Q4 -23 17 -9 Z" fill="#4dabf7" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`)
      );
    }
    if (costumeKey === "okinawa") {
      return (
        neckWrap(`<path d="M-14 0 Q0 10 14 0" fill="none" stroke="#40c057" stroke-width="4" stroke-linecap="round"/><circle cx="-7" cy="4" r="2.6" fill="#ff6b6b" stroke="${INK}" stroke-width="1.4"/><circle cx="7" cy="4" r="2.6" fill="#ffd43b" stroke="${INK}" stroke-width="1.4"/>`) +
        headWrap(`<line x1="0" y1="2" x2="0" y2="-9" stroke="#2b8a3e" stroke-width="2.4" stroke-linecap="round"/><path d="M0 -8 Q-11 -16 -12 -7 Q-6 -3 0 -8 Z" fill="#51cf66" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -8 Q11 -16 12 -7 Q6 -3 0 -8 Z" fill="#51cf66" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="1" r="5.5" fill="#ff4f6d" stroke="${INK}" stroke-width="2"/><circle cx="14" cy="1" r="2" fill="#ffd23f"/>`) +
        propWrap(`<polygon points="-5,0 7,0 5,9 -3,9" fill="#d97706" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M1 0 L1 -7 M1 -6 Q-6 -11 -6 -5 Z M1 -6 Q8 -11 8 -5 Z" fill="#51cf66" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`)
      );
    }

    // === 4 HIDDEN GOLDEN PRACTICE MILESTONE COSTUMES (5, 10, 15, 20 Qs) ===
    if (costumeKey === "gold_idol") {
      return (
        neckWrap(`<path d="M-16 -1 L16 -1 L13 13 Q0 17 -13 13 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.2"/><polygon points="0,1 2.2,5.5 7,6 3.5,9 4.5,13.5 0,11 -4.5,13.5 -3.5,9 -7,6 -2.2,5.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`) +
        headWrap(`<path d="M-18 0 A 18 12 0 0 1 18 0" fill="none" stroke="#ffd23f" stroke-width="4"/><circle cx="-18" cy="0" r="4" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><circle cx="18" cy="0" r="4" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><polygon points="0,-19 3,-12 10,-12 4.5,-7.5 6.5,-0.5 0,-5 -6.5,-0.5 -4.5,-7.5 -10,-12 -3,-12" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`) +
        propWrap(`<rect x="-1" y="-12" width="6" height="18" rx="3" transform="rotate(15)" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><circle cx="3" cy="-12" r="5" fill="#fff3bf" stroke="#f59f00" stroke-width="2"/>`) +
        leftPropWrap(`<rect x="-5" y="-12" width="6" height="18" rx="3" transform="rotate(-15)" fill="#ff7ab6" stroke="${INK}" stroke-width="2"/>`)
      );
    }
    if (costumeKey === "gold_hero") {
      return (
        neckWrap(`<path d="M-17 -2 L17 -2 L14 14 L0 18 L-14 14 Z" fill="#fcc419" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="0" cy="7" r="4" fill="#e03131" stroke="${INK}" stroke-width="1.7"/>`) +
        headWrap(`<path d="M-17 3 Q-16 -12 0 -12 Q16 -12 17 3 Z" fill="#fcc419" stroke="${INK}" stroke-width="2.3"/><path d="M0 -8 L-12 -18 L-4 -9 M0 -8 L12 -18 L4 -9" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`) +
        propWrap(`<line x1="0" y1="12" x2="6" y2="-12" stroke="#fcc419" stroke-width="3.4" stroke-linecap="round"/><path d="M0 -17 Q6 -8 13 -15" fill="none" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>`)
      );
    }
    if (costumeKey === "gold_monarch") {
      return (
        neckWrap(`<path d="M-18 -2 Q0 10 18 -2 L15 11 Q0 17 -15 11 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3"/><circle cx="0" cy="6" r="4" fill="#74c0fc" stroke="${INK}" stroke-width="1.8"/>`) +
        headWrap(`<path d="M-17 3 L-19 -13 L-8 -5 L0 -18 L8 -5 L19 -13 L17 3 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><polygon points="0,-11 3.5,-6 0,-1 -3.5,-6" fill="#e599f7" stroke="${INK}" stroke-width="1.4"/>`) +
        propWrap(`<line x1="-2" y1="11" x2="7" y2="-13" stroke="#ffd23f" stroke-width="3.6" stroke-linecap="round"/><polygon points="7,-20 13,-13 7,-6 1,-13" fill="#a5d8ff" stroke="${INK}" stroke-width="2"/>`)
      );
    }
    if (costumeKey === "gold_samurai") {
      return (
        neckWrap(`<path d="M-18 -2 L18 -2 L15 13 L0 17 L-15 13 Z" fill="#f59f00" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="0" cy="6.5" r="4" fill="#fff3bf" stroke="${INK}" stroke-width="1.7"/>`) +
        headWrap(`<path d="M-18 3 Q-15 -11 0 -11 Q15 -11 18 3 Z" fill="#f59f00" stroke="${INK}" stroke-width="2.3"/><path d="M0 -8 Q-16 -10 -20 -20 Q-10 -15 0 -11 Q10 -15 20 -20 Q16 -10 0 -8 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-5" r="3" fill="#e03131" stroke="${INK}" stroke-width="1.5"/>`) +
        propWrap(`<path d="M-4 4 L-11 -9 A 15 15 0 0 1 13 -7 L3 5 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="1.5" cy="-4" r="3.4" fill="#e03131"/>`)
      );
    }
    if (costumeKey === "super_magical") {
      const goldGlints = cfg.goldIdle
        ? `<g pointer-events="none">` +
            `<path class="vp-gold-glint" d="M-12 ${(-cfg.h * 0.42).toFixed(1)} l2.5 -6 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 Z" fill="#ffffff" stroke="#b45309" stroke-width="1"/>` +
            `<path class="vp-gold-glint delay" d="M11 ${(-cfg.h * 0.80).toFixed(1)} l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 Z" fill="#fff9db" stroke="#b45309" stroke-width="1"/>` +
          `</g>`
        : "";
      return (
        goldGlints +
        neckWrap(
          `<polygon points="0,1 -11,-4 -9,6" fill="#ff7ab6" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>` +
          `<polygon points="0,1 11,-4 9,6" fill="#74c0fc" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="1" r="3.8" fill="#fff9db" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        headWrap(
          `<path d="M-17 1 L-19 -14 L-8 -6 L0 -19 L8 -6 L19 -14 L17 1 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<circle cx="-9" cy="-4" r="2.3" fill="#ff6b6b"/>` +
          `<circle cx="0" cy="-8" r="2.8" fill="#51cf66"/>` +
          `<circle cx="9" cy="-4" r="2.3" fill="#339af0"/>`
        ) +
        propWrap(
          `<line x1="-2" y1="11" x2="7" y2="-12" stroke="#ffd23f" stroke-width="3.8" stroke-linecap="round"/>` +
          `<polygon points="7,-20 9.8,-14 16,-13.5 11.2,-9.5 12.6,-3.5 7,-7 1.4,-3.5 2.8,-9.5 -2,-13.5 4.2,-14" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
        ) +
        leftPropWrap(
          `<line x1="2" y1="11" x2="-6" y2="-11" stroke="#ff7ab6" stroke-width="3.4" stroke-linecap="round"/>` +
          `<circle cx="-6" cy="-13" r="5.2" fill="#99e9f2" stroke="${INK}" stroke-width="2"/>`
        )
      );
    }
    return "";
  }

  let actx = null;
  function playPopChord(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
      const now = actx.currentTime;
      const notes = kind === "unlock"
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : kind === "big"
          ? [523.25, 659.25, 783.99, 1046.5]
          : kind === "oops"
            ? [330, 293.66]
            : [587.33, 880];
      notes.forEach((freq, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = kind === "oops" ? "triangle" : "sine";
        o.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(0.0001, now + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.08, now + i * 0.055 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.20);
        o.connect(g);
        g.connect(actx.destination);
        o.start(now + i * 0.055);
        o.stop(now + i * 0.055 + 0.22);
      });
    } catch (_) {}
  }

  class Spring {
    constructor(val = 1, k = 240, d = 11.5) {
      this.value = val; this.target = val; this.velocity = 0; this.k = k; this.d = d;
    }
    kick(impulse) { this.velocity += impulse; }
    step(dt) {
      const f = -this.k * (this.value - this.target) - this.d * this.velocity;
      this.velocity += f * dt;
      this.value += this.velocity * dt;
    }
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  mountSkyAndClouds();
  mountChiikawaSnowfall();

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
      const spd = 120 + Math.random() * 210;
      const isStar = i % 2 === 0;
      const col = COLORS[i % COLORS.length];
      const node = document.createElementNS("http://www.w3.org/2000/svg", isStar ? "path" : "circle");
      if (isStar) {
        const r = 7 + Math.random() * 5.5;
        const r2 = r * 0.42;
        node.setAttribute("d", `M 0 ${-r} L ${r2} ${-r2} L ${r} 0 L ${r2} ${r2} L 0 ${r} L ${-r2} ${r2} L ${-r} 0 L ${-r2} ${-r2} Z`);
      } else {
        node.setAttribute("r", (4 + Math.random() * 3.5).toFixed(1));
      }
      node.setAttribute("fill", col);
      node.setAttribute("stroke", INK);
      node.setAttribute("stroke-width", "2");
      fxSvg.appendChild(node);
      particles.push({
        node, x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 75,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 520,
        life: 0,
        maxLife: 0.58 + Math.random() * 0.30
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
    setTimeout(() => b.remove(), 980);
  }

  function showUnlockBanner(htmlMsg) {
    const old = document.querySelector(".vp-unlock-banner");
    if (old) old.remove();
    const b = document.createElement("div");
    b.className = "vp-unlock-banner";
    b.innerHTML = htmlMsg;
    document.body.appendChild(b);
    spawnStarBurst(window.innerWidth * 0.35, 95, 18);
    spawnStarBurst(window.innerWidth * 0.65, 95, 18);
    playPopChord("unlock");
    setTimeout(() => { if (b.parentNode) b.remove(); }, 5200);
  }

  function launchFlyingWordPill(fromRect, labelText, targetStage) {
    const sx = fromRect.left + fromRect.width / 2;
    const sy = fromRect.top + fromRect.height / 2;
    let tx = sx;
    let ty = Math.max(70, sy - 115);
    if (targetStage && targetStage.el) {
      const sr = targetStage.el.getBoundingClientRect();
      if (sr.bottom > 0 && sr.top < window.innerHeight) {
        tx = sr.left + sr.width * 0.45;
        ty = sr.top + 42;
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
      if (k < 1) requestAnimationFrame(anim);
      else { pill.remove(); spawnStarBurst(tx, ty, 10); }
    }
    requestAnimationFrame(anim);
  }

  const stages = [];
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };

  class BuddyActor {
    constructor(svg, speciesKey, costumeKey, homeX, homeY, id) {
      this.svg = svg;
      this.x = homeX;
      this.y = homeY;
      this.id = id;
      this.costumeKey = costumeKey || "classic";
      this.lift = 0; this.rot = 0; this.stretchX = 1;
      this.pose = "idle";
      this.poseIdx = 0;
      this.customPoseUntil = 0;
      this.sq = new Spring(1, 250, 11.2);
      this.lean = new Spring(0, 150, 12);
      this.animState = null; this.happyUntil = 0; this.sweatUntil = 0;
      this.root = svgEl("g", {}, svg);
      this.setSpecies(speciesKey);
    }

    setSpecies(speciesKey) {
      this.key = CAST[speciesKey] ? speciesKey : "kani";
      this.cfg = CAST[this.key];
      this.root.innerHTML = "";
      this.pose = "idle";
      this.poseIdx = 0;
      this.customPoseUntil = 0;

      this.shadow = svgEl("ellipse", {
        cx: 0, cy: 0, rx: this.cfg.w * 0.36, ry: 7, fill: INK, opacity: "0.17"
      }, this.root);

      this.bodyG = svgEl("g", {}, this.root);
      this.aura = svgEl("circle", {
        cx: 0, cy: -this.cfg.h * 0.45, r: Math.max(this.cfg.w, this.cfg.h) * 0.45,
        fill: this.cfg.aura, opacity: "0.52"
      }, this.bodyG);

      this.backCostumeG = svgEl("g", { class: "vp-back-costume" }, this.bodyG);
      this.img = svgEl("image", {
        x: -this.cfg.w / 2, y: -this.cfg.h, width: this.cfg.w, height: this.cfg.h,
        preserveAspectRatio: "xMidYMax meet", href: this.cfg.idle()
      }, this.bodyG);
      this.costumeG = svgEl("g", { class: "vp-costume-layer" }, this.bodyG);
      this.applyCostume(this.costumeKey);

      const wx = this.cfg.w * 0.46;
      this.sparkles = svgEl("g", { opacity: "0", transform: `translate(0 ${-this.cfg.h + 6})` }, this.bodyG);
      this.sparkles.innerHTML =
        `<path d="M${-wx} 12 L${-wx + 3.5} 3 L${-wx + 7} 12 L${-wx + 16} 15.5 L${-wx + 7} 19 L${-wx + 3.5} 28 L${-wx} 19 L${-wx - 9} 15.5 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M${wx - 3} 4 L${wx} -4 L${wx + 3} 4 L${wx + 11} 7.5 L${wx + 3} 11 L${wx} 19 L${wx - 3} 11 L${wx - 11} 7.5 Z" fill="#ff7ab6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;

      this.sweat = svgEl("path", {
        d: `M${this.cfg.w * 0.36} ${-this.cfg.h + 16} Q${this.cfg.w * 0.46} ${-this.cfg.h + 28} ${this.cfg.w * 0.36} ${-this.cfg.h + 35} Q${this.cfg.w * 0.26} ${-this.cfg.h + 28} ${this.cfg.w * 0.36} ${-this.cfg.h + 16} Z`,
        fill: "#7fd8ff", stroke: INK, "stroke-width": "2", opacity: "0"
      }, this.bodyG);
    }

    currentPoseMeta() {
      const list = this.cfg.poses || [];
      return list[this.poseIdx] || null;
    }

    refreshVisualLayers() {
      const use24k = this.costumeKey === "super_magical" && this.cfg.goldIdle;
      const nativeFile = (!use24k && this.cfg.nativeCostumes) ? this.cfg.nativeCostumes[this.costumeKey] : null;
      const pMeta = this.currentPoseMeta();

      let targetHref;
      let activeFile;
      let showOverlayHat = true;

      if (use24k) {
        activeFile = this.pose === "happy" ? "usagi_gold_happy.png" : "usagi_gold_idle.png";
        targetHref = this.pose === "happy" ? this.cfg.goldHappy() : this.cfg.goldIdle();
        showOverlayHat = true;
      } else if (this.customPoseUntil > 0 && pMeta) {
        activeFile = pMeta.file;
        targetHref = spriteUrl(pMeta.file);
        showOverlayHat = pMeta.upright !== false && !nativeFile;
      } else if (nativeFile) {
        activeFile = nativeFile;
        targetHref = spriteUrl(nativeFile);
        showOverlayHat = false;
      } else {
        activeFile = this.pose === "happy"
          ? ((this.cfg.poses && this.cfg.poses[1] && this.cfg.poses[1].file) || "")
          : ((this.cfg.poses && this.cfg.poses[0] && this.cfg.poses[0].file) || "");
        targetHref = this.pose === "happy" ? this.cfg.happy() : this.cfg.idle();
        showOverlayHat = true;
      }

      const pScale = POSE_LANDMARK_SCALE[activeFile] || 1;
      if (this.img) this.img.setAttribute("href", targetHref);
      if (this.backCostumeG) {
        this.backCostumeG.innerHTML = renderBackCostumeSVG(this.costumeKey, this.cfg, pScale);
        this.backCostumeG.style.display = (showOverlayHat || use24k) ? "" : "none";
      }
      if (this.costumeG) {
        this.costumeG.innerHTML = renderCostumeSVG(this.costumeKey, this.cfg, pScale);
        this.costumeG.style.display = showOverlayHat ? "" : "none";
      }
      if (this.sparkles) this.sparkles.setAttribute("opacity", (this.pose === "happy" || this.customPoseUntil > 0) ? "1" : "0");
    }

    applyCostume(cKey) {
      this.costumeKey = cKey || "classic";
      this.customPoseUntil = 0;
      if (this.aura) {
        const is24k = this.costumeKey === "super_magical" && this.cfg.goldIdle;
        this.aura.setAttribute("fill", is24k ? "#ffd43b" : this.cfg.aura);
        this.aura.setAttribute("opacity", is24k ? "0.75" : "0.52");
      }
      this.refreshVisualLayers();
    }

    cyclePose(now, explicitIdx) {
      const list = this.cfg.poses || [];
      if (list.length <= 1) return null;
      if (typeof explicitIdx === "number" && explicitIdx >= 0 && explicitIdx < list.length) {
        this.poseIdx = explicitIdx;
      } else {
        this.poseIdx = (this.poseIdx + 1) % list.length;
        if (this.poseIdx === 0 && list.length > 2) this.poseIdx = 2; // Jump right into expressive poses!
      }
      this.customPoseUntil = now + 9000;
      this.pose = "happy";
      this.happyUntil = now + 9000;
      this.refreshVisualLayers();
      this.sq.value = 0.78;
      this.sq.kick(2.7);
      this.animState = { kind: pick(["starjump", "doublehop", "hop"]), start: now, dur: 480, height: 29, spin: 0 };
      return list[this.poseIdx];
    }

    cheerLines() {
      const cMeta = COSTUME_LIST.find((c) => c.key === this.costumeKey);
      const extra = cMeta && cMeta.cheers ? cMeta.cheers : [];
      return this.cfg.cheers.concat(extra);
    }

    setPose(p) {
      this.pose = p;
      this.refreshVisualLayers();
    }

    triggerGesture(moveName, now, randomActionPose = false) {
      const mv = moveName || pick(["spinjump", "doublehop", "starjump", "wiggle"]);
      if (randomActionPose && this.cfg.poses && this.cfg.poses.length > 2 && !(this.costumeKey === "super_magical" && this.cfg.goldIdle)) {
        this.poseIdx = 1 + Math.floor(Math.random() * (this.cfg.poses.length - 1));
        this.customPoseUntil = now + 2600;
      }
      this.setPose("happy");
      this.happyUntil = Math.max(this.happyUntil, now + 1500);
      this.sweatUntil = 0;
      this.sq.value = 0.78;
      this.sq.kick(2.6);

      if (mv === "spinjump") this.animState = { kind: "hop", start: now, dur: 520, height: 34, spin: 360 };
      else if (mv === "starjump") this.animState = { kind: "starjump", start: now, dur: 460, height: 31 };
      else if (mv === "doublehop") this.animState = { kind: "doublehop", start: now, dur: 540, height: 25 };
      else this.animState = { kind: "wiggle", start: now, dur: 440 };
    }

    triggerSweat(now) {
      this.customPoseUntil = 0;
      this.setPose("idle");
      this.happyUntil = 0;
      this.sweatUntil = now + 1100;
      this.sq.kick(-1.5);
      this.animState = { kind: "wiggle", start: now, dur: 360 };
    }

    step(dt, now) {
      this.sq.step(dt);
      this.lean.step(dt);
      this.lift = 0; this.rot = 0; this.stretchX = 1;

      if (this.animState) {
        const st = this.animState;
        const k = (now - st.start) / st.dur;
        if (k >= 1) {
          this.animState = null;
          this.sq.value = 0.82;
          this.sq.kick(2.0);
        } else if (st.kind === "hop") {
          this.lift = Math.sin(k * Math.PI) * st.height;
          this.rot = (st.spin || 0) * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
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

      if (this.customPoseUntil && now > this.customPoseUntil) {
        this.customPoseUntil = 0;
        this.refreshVisualLayers();
      }
      if (this.happyUntil && now > this.happyUntil) {
        this.happyUntil = 0;
        this.setPose("idle");
      }
      this.sweat.setAttribute("opacity", this.sweatUntil && now < this.sweatUntil ? "1" : "0");

      const breath = Math.sin(now / 430 + this.id * 1.6) * 0.032;
      const sy = this.sq.value + breath;
      const sx = this.stretchX / Math.sqrt(Math.max(0.35, sy));
      const sway = Math.sin(now / 680 + this.id * 2.0) * 1.8 + this.rot + this.lean.value;
      const by = this.y - this.lift;

      this.bodyG.setAttribute("transform", `translate(${this.x.toFixed(1)} ${by.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
      const shScale = clamp(1 - this.lift / 95, 0.38, 1);
      this.shadow.setAttribute("transform", `translate(${this.x.toFixed(1)} ${(this.y - 2).toFixed(1)}) scale(${(shScale * sx).toFixed(3)} ${shScale.toFixed(3)})`);
    }
  }

  function refreshGameCardStamps() {
    document.querySelectorAll("a.card[href]").forEach((card) => {
      const href = card.getAttribute("href") || "";
      const matched = ALL_GAMES.find((g) => href.includes(g.slug));
      if (!matched) return;
      let badge = card.querySelector(".vp-game-stamp");
      if (!badge) {
        badge = document.createElement("span");
        card.appendChild(badge);
      }
      const passed = !!questState.clearedGames[matched.id];
      badge.className = "vp-game-stamp" + (passed ? " passed" : "");
      badge.textContent = passed ? "🏅 STAGE PASSED ✓" : ("🎯 To Pass: " + matched.rule);
    });
  }

  // =========================================================================
  // WARDROBE, POSE GALLERY & 11-GAME QUEST MODAL
  // =========================================================================
  const modalBack = document.createElement("div");
  modalBack.className = "vp-modal-backdrop";
  modalBack.id = "vp-quest-modal";
  modalBack.innerHTML = `
    <div class="vp-modal-card" role="dialog" aria-label="Wardrobe, Pose Studio & Game Quest">
      <div class="vp-modal-head">
        <h3>🎄 Chiikawa Winter Wardrobe, Poses &amp; Quest</h3>
        <button type="button" class="vp-close-btn" id="vp-close-modal">✕ Close</button>
      </div>
      <div class="vp-track-box" style="border-color:#93c5fd;background:#f8fbff">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <strong>🎅 Free Christmas &amp; Cosplay Wardrobe (Tap Any Outfit to Wear!)</strong>
          <span style="font-weight:900;color:#2563eb;font-size:0.82rem">17 Outfits Ready</span>
        </div>
        <div class="vp-wardrobe-grid" id="vp-free-grid"></div>
      </div>
      <div class="vp-track-box" style="border-color:#f9a8d4;background:#fff5f9">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <strong>💃 Character Pose Studio (Tap a Pose Chip to Strike That Pose!)</strong>
          <span style="font-weight:900;color:#be185d;font-size:0.82rem">43 Multi-Pose Sprites</span>
        </div>
        <div class="vp-pose-strip" id="vp-pose-gallery"></div>
      </div>
      <div class="vp-track-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <strong>🌟 Track 1 · Hidden Golden Outfits (Every 5 Correct Practice Answers!)</strong>
          <span id="vp-q-stat" style="font-weight:900;color:#b45309">Solved: 0 Qs</span>
        </div>
        <p style="margin:4px 0 6px;font-size:0.82rem;color:#475569;font-weight:700">
          Solve interactive questions in <a href="${ROOT}grammar/relative-clauses/#practice" style="color:#6d28d9;font-weight:900">Relative Clauses (22 Qs)</a> or <a href="${ROOT}units/u5/#practice" style="color:#b45309;font-weight:900">Unit 5 Practice</a> — every 5 correct answers auto-unlocks a Golden Outfit!
        </p>
        <div class="vp-wardrobe-grid" id="vp-golden-grid"></div>
      </div>
      <div class="vp-track-box mythic">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <strong>🏆 Track 2 · Ultimate Prize: 24K Solid Gold Usagi + Rainbow Halo</strong>
          <span id="vp-g-stat" style="font-weight:900;color:#6d28d9">Games Passed: 0 / 11</span>
        </div>
        <p style="margin:4px 0 8px;font-size:0.85rem;color:#475569;font-weight:700">
          Play AND pass all 11 P.6 games to transform the <strong>entire Usagi into gleaming 24K Solid Gold</strong> with spinning 360° Rainbow Halo &amp; Prism Wings!
        </p>
        <div id="vp-mythic-slot"></div>
        <div class="vp-stamp-grid" id="vp-stamp-grid"></div>
      </div>
    </div>
  `;
  document.body.appendChild(modalBack);
  modalBack.addEventListener("click", (e) => { if (e.target === modalBack) modalBack.classList.remove("open"); });
  document.getElementById("vp-close-modal").addEventListener("click", () => modalBack.classList.remove("open"));

  function equipCostumeAcrossStages(costKey, persist = true) {
    const meta = COSTUME_LIST.find((c) => c.key === costKey);
    if (!meta || !isCostumeUnlocked(meta)) return false;
    if (persist) {
      questState = loadQuest();
      questState.equippedCostume = meta.key;
      saveQuest(questState);
    }
    stages.forEach((st) => st.setCostume(meta.key));
    return true;
  }

  function renderQuestModal() {
    questState = loadQuest();
    const qCnt = solvedCount();
    const gCnt = clearedGamesCount();
    document.getElementById("vp-q-stat").textContent = `Correct Practice Qs: ${qCnt} / 20+`;
    document.getElementById("vp-g-stat").textContent = `Games Passed: ${gCnt} / ${ALL_GAMES.length}`;

    const activeKey = stages[0] ? stages[0].currentCostumeKey() : "";

    // Free Festive & Cosplay Grid
    const fGrid = document.getElementById("vp-free-grid");
    fGrid.innerHTML = "";
    COSTUME_LIST.filter((c) => c.tier === "free").forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vp-outfit-tile" + (activeKey === c.key ? " active-wear" : "");
      btn.innerHTML =
        `<strong>${c.label}</strong>` +
        `<small>${activeKey === c.key ? "★ Wearing Now!" : "Tap to Wear ✨"}</small>`;
      btn.onclick = () => {
        equipCostumeAcrossStages(c.key);
        modalBack.classList.remove("open");
        playPopChord("big");
      };
      fGrid.appendChild(btn);
    });

    // Multi-Pose Studio Strip
    const pGal = document.getElementById("vp-pose-gallery");
    pGal.innerHTML = "";
    const st0 = stages[0];
    const actorsForGallery = st0 ? [st0.usagi, st0.shisa, st0.guest] : [];
    actorsForGallery.forEach((actor) => {
      (actor.cfg.poses || []).slice(1).forEach((p, idxOffset) => {
        const pIdx = idxOffset + 1;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "vp-pose-chip";
        chip.innerHTML = `<img src="${spriteUrl(p.file)}" alt="${escHtml(p.label)}"/><span>${escHtml(actor.cfg.name)}: ${escHtml(p.label)}</span>`;
        chip.onclick = () => {
          actor.cyclePose(performance.now(), pIdx);
          modalBack.classList.remove("open");
          const r = st0.el.getBoundingClientRect();
          if (r.width > 0) {
            showPopBubble(r.left + r.width * 0.5, r.top + 14, `${actor.cfg.name}: ${p.label}`, actor.cfg.bubbleBg);
            spawnStarBurst(r.left + r.width * 0.5, r.top + 66, 14);
          }
          playPopChord("big");
        };
        pGal.appendChild(chip);
      });
    });

    // Golden 5-Q / 10-Q / 15-Q / 20-Q cards
    const gGrid = document.getElementById("vp-golden-grid");
    gGrid.innerHTML = "";
    COSTUME_LIST.filter((c) => c.tier.startsWith("q")).forEach((c) => {
      const unlocked = isCostumeUnlocked(c);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vp-outfit-tile" + (unlocked ? "" : " locked") + (activeKey === c.key ? " active-wear" : "");
      btn.innerHTML =
        `<strong>${unlocked ? c.label : "🔒 " + c.label}</strong>` +
        `<small>${unlocked ? (activeKey === c.key ? "★ Wearing Now!" : "Tap to Wear ✨") : unlockRequirementText(c)}</small>`;
      btn.onclick = () => {
        if (unlocked) {
          equipCostumeAcrossStages(c.key);
          modalBack.classList.remove("open");
        } else {
          showUnlockBanner(`🔒 Keep going! ${unlockRequirementText(c)} to unlock <strong>${c.label}</strong>!`);
        }
      };
      gGrid.appendChild(btn);
    });

    // Mythic Super Magical Slot
    const mythic = COSTUME_LIST.find((c) => c.key === "super_magical");
    const mUnlocked = isCostumeUnlocked(mythic);
    const mSlot = document.getElementById("vp-mythic-slot");
    mSlot.innerHTML = "";
    const mBtn = document.createElement("button");
    mBtn.type = "button";
    mBtn.style.width = "100%";
    mBtn.className = "vp-outfit-tile" + (mUnlocked ? "" : " locked") + (activeKey === mythic.key ? " active-wear" : "");
    mBtn.innerHTML =
      `<strong style="font-size:0.98rem">${mUnlocked ? "🏆✨ 24K Solid Gold Usagi · Super Magical Rainbow Halo (UNLOCKED!)" : "🔒 🏆✨ 24K Solid Gold Usagi · Super Magical Rainbow Halo (Ultimate Prize)"}</strong>` +
      `<small>${mUnlocked ? "★ Tap to Transform Full-Body 24K Gold Usagi Now!" : ("Requirement: " + unlockRequirementText(mythic))}</small>`;
    mBtn.onclick = () => {
      if (mUnlocked) {
        equipCostumeAcrossStages("super_magical");
        modalBack.classList.remove("open");
      } else {
        showUnlockBanner(`🔒 Play &amp; pass all 11 games first! Currently <strong>${gCnt} / 11 Games Passed</strong>.`);
      }
    };
    mSlot.appendChild(mBtn);

    const sGrid = document.getElementById("vp-stamp-grid");
    sGrid.innerHTML = "";
    ALL_GAMES.forEach((g) => {
      const done = !!questState.clearedGames[g.id];
      const a = document.createElement("a");
      a.className = "vp-stamp-item" + (done ? " done" : "");
      a.href = g.url.startsWith("http") ? g.url : (ROOT + g.url);
      a.innerHTML = `<span>${g.title}</span><span>${done ? "✓ PASSED" : "Play →"}</span>`;
      sGrid.appendChild(a);
    });
  }

  function refreshQuestButtons() {
    const gCnt = clearedGamesCount();
    const allOk = allGamesCleared();
    document.querySelectorAll(".vp-ctrl-btn.quest-btn").forEach((b) => {
      b.textContent = allOk ? `🌈 11/11 · ${solvedCount()}Q` : `🏆 ${gCnt}/11 · ${solvedCount()}Q`;
      b.classList.toggle("all-clear", allOk);
    });
    refreshGameCardStamps();
  }

  function recordPracticeSolved(uniqueId) {
    questState = loadQuest();
    if (questState.solvedQuestions.includes(uniqueId)) return;
    const beforeUnlocked = COSTUME_LIST.filter((c) => isCostumeUnlocked(c)).map((c) => c.key);
    questState.solvedQuestions.push(uniqueId);
    saveQuest(questState);
    refreshQuestButtons();

    const afterUnlocked = COSTUME_LIST.filter((c) => isCostumeUnlocked(c));
    const newly = afterUnlocked.find((c) => !beforeUnlocked.includes(c.key));
    if (newly) {
      equipCostumeAcrossStages(newly.key);
      showUnlockBanner(
        newly.key === "super_magical"
          ? `🌈🏆 LEGENDARY UNLOCK! All 11 Games Passed + Practice Complete → <strong>${newly.label}</strong> Equipped!`
          : `🎉 ${solvedCount()} CORRECT ANSWERS! Hidden Golden Costume Unlocked &amp; Equipped: <strong>${newly.label}</strong>!`
      );
    }
  }

  window.hcyRecordPracticeSolved = recordPracticeSolved;
  window.hcyCelebrateReading = celebrateAll;

  // =========================================================================
  // MOUNT TOP-NAV SNOW TOGGLE + PERSONALIZED DAILY READING PILL
  // =========================================================================
  let navDrPill = null;
  let navSiPill = null;
  function mountTopNavUtilities() {
    const navInner = document.querySelector(".topnav-inner");
    if (!navInner) return;
    const utilWrap = document.createElement("span");
    utilWrap.className = "vp-nav-utils";

    navSiPill = document.createElement("a");
    navSiPill.href = selfIntroStudioUrl();
    navSiPill.className = "vp-dr-nav-pill";
    navSiPill.style.cssText = "text-decoration:none;background:#ecfdf5;border-color:#22c55e;color:#14532d";
    navSiPill.textContent = "🍀 Self-Intro";
    navSiPill.title = "Daily Speaking Habit: Read Your Self-Introduction Aloud First!";

    navDrPill = document.createElement("button");
    navDrPill.type = "button";
    navDrPill.className = "vp-dr-nav-pill";
    navDrPill.textContent = "📖 Reading";
    navDrPill.title = "Check My Daily Self-Intro & Reading Status";
    navDrPill.addEventListener("click", () => {
      openDailyReadingModal();
      playPopChord("pop");
    });

    const snowBtn = document.createElement("button");
    snowBtn.type = "button";
    snowBtn.className = "vp-snow-toggle" + (snowEnabled ? "" : " off");
    snowBtn.textContent = snowEnabled ? "❄️ Snow" : "❄️ Off";
    snowBtn.title = "Toggle Chiikawa Christmas Snowfall";
    snowBtn.addEventListener("click", () => {
      snowEnabled = !snowEnabled;
      try { localStorage.setItem(SNOW_PREF_KEY, snowEnabled ? "1" : "0"); } catch (_) {}
      snowBtn.classList.toggle("off", !snowEnabled);
      snowBtn.textContent = snowEnabled ? "❄️ Snow" : "❄️ Off";
      if (snowCanvas) snowCanvas.style.display = snowEnabled ? "block" : "none";
      playPopChord("pop");
    });

    const iwbBtn = document.createElement("button");
    iwbBtn.type = "button";
    iwbBtn.className = "vp-iwb-toggle" + (iwbModeEnabled ? " on" : "");
    iwbBtn.textContent = iwbModeEnabled ? "👨‍🏫 IWB ON" : "👨‍🏫 IWB";
    iwbBtn.title = "Teacher Classroom IWB Mode (hide Daily Reading reminder & boost board view)";
    iwbBtn.addEventListener("click", () => {
      iwbModeEnabled = !iwbModeEnabled;
      try { localStorage.setItem(IWB_PREF_KEY, iwbModeEnabled ? "1" : "0"); } catch (_) {}
      document.body.classList.toggle("vp-iwb-mode", iwbModeEnabled);
      iwbBtn.classList.toggle("on", iwbModeEnabled);
      iwbBtn.textContent = iwbModeEnabled ? "👨‍🏫 IWB ON" : "👨‍🏫 IWB";
      if (iwbModeEnabled && drModalBack) drModalBack.classList.remove("open");
      playPopChord("pop");
    });

    utilWrap.append(navSiPill, navDrPill, snowBtn, iwbBtn);
    navInner.appendChild(utilWrap);
  }
  mountTopNavUtilities();

  // =========================================================================
  // MOUNT HERO WINTER STAGE WITH 4 CONTROLS (OUTFIT · POSE · QUEST · BUDDY)
  // =========================================================================
  const defs = pageDefaults();

  document.querySelectorAll(".hero-mascots").forEach((box, idx) => {
    box.innerHTML = "";
    box.classList.add("vp-stage");
    const svg = svgEl("svg", { viewBox: "0 0 336 158" }, box);

    // Snowy icy winter stage platform
    svgEl("rect", {
      x: "14", y: "120", width: "308", height: "23", rx: "11.5",
      fill: "#bae6fd", stroke: INK, "stroke-width": "2.8"
    }, svg);
    svgEl("path", {
      d: "M 22 126 Q 90 121 168 126 T 314 126",
      fill: "none", stroke: "#ffffff", "stroke-width": "3.2", "stroke-linecap": "round"
    }, svg);

    let guestIdx = Math.max(0, GUEST_ROTATION.indexOf(defs.guest));
    let savedMeta = questState.equippedCostume ? COSTUME_LIST.find((c) => c.key === questState.equippedCostume) : null;
    let curCostKey = (savedMeta && isCostumeUnlocked(savedMeta))
      ? savedMeta.key
      : (allGamesCleared() ? "super_magical" : defs.costume);

    const usagi = new BuddyActor(svg, "usagi", curCostKey, 74, 132, idx * 3 + 1);
    const shisa = new BuddyActor(svg, "shisa", curCostKey, 172, 132, idx * 3 + 2);
    const guest = new BuddyActor(svg, GUEST_ROTATION[guestIdx], curCostKey, 264, 132, idx * 3 + 3);

    const ctrlBar = document.createElement("div");
    ctrlBar.className = "vp-stage-controls";

    const costBtn = document.createElement("button");
    costBtn.type = "button";
    costBtn.className = "vp-ctrl-btn outfit-btn";
    costBtn.title = "Switch Christmas & Cosplay Outfits";

    const poseBtn = document.createElement("button");
    poseBtn.type = "button";
    poseBtn.className = "vp-ctrl-btn pose-btn";
    poseBtn.textContent = "💃 Pose";
    poseBtn.title = "Strike a New Chiikawa Pose!";

    const questBtn = document.createElement("button");
    questBtn.type = "button";
    questBtn.className = "vp-ctrl-btn quest-btn";
    questBtn.title = "Open Full Wardrobe, Pose Studio & 11-Game Quest!";

    const guestBtn = document.createElement("button");
    guestBtn.type = "button";
    guestBtn.className = "vp-ctrl-btn pal-btn";
    guestBtn.textContent = "↻ " + guest.cfg.name;
    guestBtn.title = "Invite Another Chiikawa Friend";

    ctrlBar.append(costBtn, poseBtn, questBtn, guestBtn);
    box.appendChild(ctrlBar);

    function setCostume(cKey) {
      const meta = COSTUME_LIST.find((c) => c.key === cKey) || COSTUME_LIST[0];
      curCostKey = meta.key;
      costBtn.textContent = meta.label;
      box.classList.toggle("mythic-glow", curCostKey === "super_magical");
      document.querySelectorAll(".brand-pop-duo img:first-child").forEach((navImg) => {
        navImg.setAttribute("src", curCostKey === "super_magical" ? CAST.usagi.goldIdle() : CAST.usagi.idle());
      });
      [usagi, shisa, guest].forEach((a) => a.applyCostume(curCostKey));

      const now = performance.now();
      usagi.triggerGesture("spinjump", now);
      setTimeout(() => shisa.triggerGesture("starjump", performance.now()), 70);
      setTimeout(() => guest.triggerGesture("doublehop", performance.now()), 140);

      const r = box.getBoundingClientRect();
      if (r.width > 0) {
        const shout = meta.cheers.length ? pick(meta.cheers) : pick(usagi.cfg.cheers);
        showPopBubble(r.left + r.width * 0.46, r.top + 14, shout, "#ffd23f");
        spawnStarBurst(r.left + r.width * 0.35, r.top + 68, 12);
        spawnStarBurst(r.left + r.width * 0.65, r.top + 68, 12);
      }
    }

    const initMeta = COSTUME_LIST.find((c) => c.key === curCostKey) || COSTUME_LIST[0];
    costBtn.textContent = initMeta.label;
    box.classList.toggle("mythic-glow", curCostKey === "super_magical");
    if (curCostKey === "super_magical") {
      document.querySelectorAll(".brand-pop-duo img:first-child").forEach((navImg) => {
        navImg.setAttribute("src", CAST.usagi.goldIdle());
      });
    }

    costBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      questState = loadQuest();
      const unlockedList = COSTUME_LIST.filter((c) => isCostumeUnlocked(c));
      const curPos = unlockedList.findIndex((c) => c.key === curCostKey);
      const nextMeta = unlockedList[(curPos + 1) % unlockedList.length];
      questState.equippedCostume = nextMeta.key;
      saveQuest(questState);
      setCostume(nextMeta.key);
      playPopChord("big");
    });

    poseBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      const p1 = usagi.cyclePose(now);
      const p2 = shisa.cyclePose(now);
      const p3 = guest.cyclePose(now);
      const r = box.getBoundingClientRect();
      if (r.width > 0) {
        const label = p1 ? `Usagi: ${p1.label}` : (p2 ? p2.label : "POSE!!");
        showPopBubble(r.left + r.width * 0.48, r.top + 12, label, "#ffe3f1");
        spawnStarBurst(r.left + r.width * 0.25, r.top + 66, 10);
        spawnStarBurst(r.left + r.width * 0.75, r.top + 66, 10);
      }
      playPopChord("big");
      void p3;
    });

    questBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      renderQuestModal();
      modalBack.classList.add("open");
      playPopChord("pop");
    });

    guestBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      guestIdx = (guestIdx + 1) % GUEST_ROTATION.length;
      guest.setSpecies(GUEST_ROTATION[guestIdx]);
      guest.applyCostume(curCostKey);
      guestBtn.textContent = "↻ " + guest.cfg.name;

      const now = performance.now();
      guest.triggerGesture("spinjump", now, true);
      usagi.triggerGesture("doublehop", now);
      shisa.triggerGesture("wiggle", now);

      const r = box.getBoundingClientRect();
      showPopBubble(r.left + r.width * 0.80, r.top + 16, pick(guest.cheerLines()), guest.cfg.bubbleBg);
      spawnStarBurst(r.left + r.width * 0.80, r.top + 74, 14);
      playPopChord("big");
    });

    const t0 = performance.now();
    usagi.triggerGesture("doublehop", t0);
    setTimeout(() => shisa.triggerGesture("wiggle", performance.now()), 140);
    setTimeout(() => guest.triggerGesture("doublehop", performance.now()), 280);

    const stObj = {
      el: box, svg, usagi, shisa, guest, actors: [usagi, shisa, guest],
      nextIdleAt: t0 + 3600,
      setCostume,
      currentCostumeKey: () => curCostKey
    };
    stages.push(stObj);

    box.addEventListener("pointermove", (e) => {
      const r = box.getBoundingClientRect();
      const relX = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      stObj.actors.forEach((a) => { a.lean.target = clamp(relX * 7, -8, 8); });
    });
    box.addEventListener("pointerleave", () => {
      stObj.actors.forEach((a) => { a.lean.target = 0; });
    });

    box.addEventListener("click", (e) => {
      if (e.target.closest(".vp-ctrl-btn")) return;
      const r = box.getBoundingClientRect();
      const ratio = (e.clientX - r.left) / Math.max(1, r.width);
      const pickedIdx = ratio < 0.37 ? 0 : ratio < 0.70 ? 1 : 2;
      const lead = stObj.actors[pickedIdx];
      const now = performance.now();
      const struck = lead.cyclePose(now);
      lead.triggerGesture(pick(["spinjump", "starjump", "doublehop"]), now);
      stObj.actors.forEach((other, oi) => {
        if (oi !== pickedIdx) setTimeout(() => other.triggerGesture(pick(["wiggle", "doublehop"]), performance.now()), 95);
      });

      const bx = r.left + r.width * [0.22, 0.52, 0.80][pickedIdx];
      const msg = struck ? `${struck.label}` : pick(lead.cheerLines());
      showPopBubble(bx, r.top + 14, msg, lead.cfg.bubbleBg);
      spawnStarBurst(e.clientX || bx, e.clientY || (r.top + 66), 16);
      playPopChord("big");
    });
  });

  refreshQuestButtons();
  if (allGamesCleared() && (questState.pendingMythicCelebration || !questState.mythicAutoEquipped)) {
    questState.pendingMythicCelebration = false;
    questState.mythicAutoEquipped = true;
    questState.equippedCostume = "super_magical";
    saveQuest(questState);
    setTimeout(() => {
      equipCostumeAcrossStages("super_magical", true);
      showUnlockBanner("🌈🏆 ALL 11 / 11 GAMES PASSED! Ultimate Mythic Costume <strong>24K Solid Gold Usagi</strong> Unlocked &amp; Equipped!");
    }, 380);
  }

  // =========================================================================
  // 4. PERSONALIZED DAILY READING FIRST-VISIT CHECK-IN & REMINDER SYSTEM
  //    (100% Privacy-Safe: Zero Student Names or Passcodes in Code!)
  // =========================================================================
  let drState = {
    mode: "loading", // "unlinked" | "pending" | "done"
    student: null,   // { seat, name, streakGood, completedCount, totalPool }
    targetPack: null,// { packId, titleEn, difficulty, completed, scorePct, isCatchup }
    todayPack: null,
    catchupPack: null,
    serverSelfIntro: null
  };

  function getSelfIntroTodayStatus() {
    const today = hkTodayStr();
    const activeSeat = (drState.student && drState.student.seat)
      || (loadDrBridge() && loadDrBridge().seat)
      || "";
    let localBr = null;
    try {
      if (activeSeat) {
        localBr = JSON.parse(localStorage.getItem(SI_DAILY_BRIDGE_KEY + "_" + activeSeat) || "null");
      }
      if (!localBr) {
        const g = JSON.parse(localStorage.getItem(SI_DAILY_BRIDGE_KEY) || "null");
        if (g && (!activeSeat || !g.seat || g.seat === activeSeat)) localBr = g;
      }
      // Also inspect raw Self-Intro store key directly in case student practiced before v4 bridge write
      if (!localBr || !localBr.practisedToday || localBr.today !== today) {
        const rawKey = activeSeat ? `${SI_LEGACY_STORE_KEY}_${activeSeat}` : SI_LEGACY_STORE_KEY;
        const rawSt = JSON.parse(localStorage.getItem(rawKey) || localStorage.getItem(SI_LEGACY_STORE_KEY) || "null");
        if (rawSt && rawSt.stampsByDate && rawSt.stampsByDate[today]) {
          localBr = {
            today,
            practisedToday: true,
            stampedToday: true,
            bestAcc: Number(rawSt.stampsByDate[today].bestAcc || 100),
            totalStamps: Object.keys(rawSt.stampsByDate).length,
            streakDays: 1,
            hasScript: Boolean(rawSt.scriptText && rawSt.scriptText.trim())
          };
        }
      }
    } catch (_) {}

    const srv = drState.serverSelfIntro || null;
    const localDoneToday = Boolean(localBr && localBr.today === today && localBr.practisedToday);
    const srvDoneToday = Boolean(srv && srv.practisedToday);
    const practisedToday = localDoneToday || srvDoneToday;
    const stampedToday = Boolean((localBr && localBr.today === today && localBr.stampedToday) || (srv && srv.stampedToday));
    const todayBestAcc = Math.max(
      localDoneToday ? Number(localBr.bestAcc || 0) : 0,
      srvDoneToday ? Number(srv.todayBestAcc || 0) : 0
    );
    const totalStamps = Math.max(
      localBr ? Number(localBr.totalStamps || 0) : 0,
      srv ? Number(srv.totalStamps || 0) : 0
    );
    const streakDays = Math.max(
      localBr ? Number(localBr.streakDays || 0) : 0,
      srv ? Number(srv.streakDays || 0) : 0
    );
    return {
      practisedToday,
      stampedToday,
      todayBestAcc,
      totalStamps,
      streakDays
    };
  }

  let drBannerEl = null;
  const drModalBack = document.createElement("div");
  drModalBack.className = "vp-modal-backdrop";
  drModalBack.id = "vp-dr-modal";
  drModalBack.innerHTML = `<div class="vp-dr-modal-card" id="vp-dr-modal-card" role="dialog" aria-label="Daily Reading Reminder"></div>`;
  document.body.appendChild(drModalBack);
  drModalBack.addEventListener("click", (e) => {
    if (e.target === drModalBack) snoozeDailyReadingModal(40);
  });

  function loadDrBridge() {
    try {
      const tabObj = JSON.parse(sessionStorage.getItem(DR_TAB_BRIDGE_KEY) || "null");
      if (tabObj && tabObj.seat && tabObj.sessionToken) return tabObj;
      return JSON.parse(localStorage.getItem(DR_BRIDGE_KEY) || "null");
    } catch (_) { return null; }
  }
  function saveDrBridge(obj, sessionOnly = false) {
    try {
      if (!obj) {
        sessionStorage.removeItem(DR_TAB_BRIDGE_KEY);
        localStorage.removeItem(DR_BRIDGE_KEY);
      } else if (sessionOnly) {
        localStorage.removeItem(DR_BRIDGE_KEY);
        sessionStorage.setItem(DR_TAB_BRIDGE_KEY, JSON.stringify(obj));
      } else {
        sessionStorage.removeItem(DR_TAB_BRIDGE_KEY);
        localStorage.setItem(DR_BRIDGE_KEY, JSON.stringify(obj));
      }
    } catch (_) {}
  }
  function loadDrSnooze() {
    try { return JSON.parse(localStorage.getItem(DR_SNOOZE_KEY) || "{}") || {}; } catch (_) { return {}; }
  }
  function saveDrSnooze(obj) {
    try { localStorage.setItem(DR_SNOOZE_KEY, JSON.stringify(obj)); } catch (_) {}
  }

  function snoozeDailyReadingModal(minutes) {
    const sn = loadDrSnooze();
    const today = hkTodayStr();
    sn.date = today;
    sn.until = Date.now() + (minutes || 40) * 60 * 1000;
    if (drState.mode === "unlinked") {
      sn.unlinkedDismissedDate = today;
    }
    saveDrSnooze(sn);
    drModalBack.classList.remove("open");
  }

  function shouldAutoOpenDrModal() {
    if (iwbModeEnabled) return false;
    // Do not pop modal on top of Positive Penguin Voice Studio itself (student is already there!)
    if (location.pathname.includes("star-card-u1-u5")) return false;
    const sn = loadDrSnooze();
    const today = hkTodayStr();
    if (sn.date === today && sn.until && Date.now() < sn.until) return false;

    const si = getSelfIntroTodayStatus();
    // 1) ALWAYS encourage reading Self-Introduction FIRST every day across the website!
    if (!si.practisedToday) {
      return true;
    }
    // 2) If Self-Intro is done today, still remind if Daily Reading is pending
    if (drState.mode === "pending") {
      return true;
    }
    if (drState.mode === "unlinked") {
      const isHub = !document.body.getAttribute("data-unit") && !location.pathname.includes("/games");
      if (!isHub) return false;
      return sn.unlinkedDismissedDate !== today;
    }
    return false;
  }

  function openDailyReadingModal() {
    renderDrModalContent();
    drModalBack.classList.add("open");
  }

  function applyServerSessionData(data) {
    const stu = data.student;
    const tp = data.todayPack || null;
    const cp = data.catchupPack || null;
    let pendingPack = null;
    if (tp && !tp.completed) {
      pendingPack = Object.assign({ isCatchup: false }, tp);
    } else if (cp && !cp.completed) {
      pendingPack = Object.assign({ isCatchup: true }, cp);
    }
    drState = {
      mode: pendingPack ? "pending" : "done",
      student: stu,
      targetPack: pendingPack || tp || cp,
      todayPack: tp,
      catchupPack: cp,
      serverSelfIntro: data.selfIntro || null
    };
  }

  function renderDrBannerAndNav() {
    const wrap = document.querySelector("main.wrap");
    if (wrap && !drBannerEl) {
      drBannerEl = document.createElement("section");
      drBannerEl.id = "vp-dr-banner";
      drBannerEl.className = "vp-dr-banner unlinked";
      wrap.insertBefore(drBannerEl, wrap.firstChild);
    }

    const drUrl = dailyReadingPortalUrl();
    const siUrl = selfIntroStudioUrl();
    const si = getSelfIntroTodayStatus();

    if (navSiPill) {
      navSiPill.href = siUrl;
      if (si.practisedToday) {
        navSiPill.style.cssText = "text-decoration:none;background:#dcfce7;border-color:#16a34a;color:#14532d";
        navSiPill.textContent = `✅ Self-Intro 💮${si.totalStamps ? " " + si.totalStamps : ""}`;
      } else {
        navSiPill.style.cssText = "text-decoration:none;background:#fef9c3;border-color:#16a34a;color:#14532d;font-weight:900";
        navSiPill.textContent = "🍀 Speak Self-Intro First!";
      }
    }

    const siCtaBtn = !si.practisedToday
      ? `<a class="vp-dr-cta green" href="${siUrl}" style="background:#16a34a;border-color:#15803d;color:#fff">🍀 Read My Self-Intro First →</a>`
      : `<a class="vp-dr-subbtn" href="${siUrl}" style="border-color:#86efac;color:#15803d">💮 Self-Intro Done${si.todayBestAcc ? " (" + si.todayBestAcc + "%)" : ""}</a>`;

    if (drState.mode === "pending" && drState.student) {
      const stu = drState.student;
      const pk = drState.targetPack;
      if (navDrPill) {
        navDrPill.className = "vp-dr-nav-pill";
        navDrPill.textContent = `📖 ${stu.name}: Do Reading!`;
      }
      if (drBannerEl) {
        drBannerEl.className = "vp-dr-banner";
        const headline = !si.practisedToday
          ? `🍀 Hi ${escHtml(stu.name)} (${escHtml(stu.seat)})! Step 1: Read your Self-Introduction aloud first, then complete Daily Reading!`
          : `💮 Awesome Self-Intro today, ${escHtml(stu.name)} (${escHtml(stu.seat)})! Now complete Step 2: Daily Reading 📖`;
        drBannerEl.innerHTML =
          `<div class="vp-dr-b-left">` +
            `<img class="vp-dr-b-ava" src="${spriteUrl("kani_excited.png")}" alt="Kani"/>` +
            `<div class="vp-dr-b-copy">` +
              `<div class="vp-dr-b-title">${headline}</div>` +
              `<div class="vp-dr-b-sub">${si.practisedToday ? `✅ Self-Intro Stamped (💮 ${si.totalStamps}) · ` : `⏳ Step 1: Self-Intro Not Read Yet · `}${pk ? `${pk.isCatchup ? "📌 Catch-up" : "📖 Step 2"}: <strong>${escHtml(pk.packId)} · ${escHtml(pk.titleEn)}</strong> · ` : ""}🔥 Reading Streak: ${stu.streakGood}</div>` +
            `</div>` +
          `</div>` +
          `<div class="vp-dr-b-actions">` +
            siCtaBtn +
            `<a class="vp-dr-cta" href="${drUrl}">📖 Daily Reading →</a>` +
            `<button type="button" class="vp-dr-subbtn" id="vp-dr-switch-btn">Switch Seat</button>` +
          `</div>`;
        const sw = document.getElementById("vp-dr-switch-btn");
        if (sw) sw.onclick = () => {
          saveDrBridge(null);
          drState = { mode: "unlinked", student: null, targetPack: null, todayPack: null, catchupPack: null, serverSelfIntro: null };
          renderDrBannerAndNav();
          openDailyReadingModal();
        };
      }
    } else if (drState.mode === "done" && drState.student) {
      const stu = drState.student;
      const tp = drState.todayPack;
      if (navDrPill) {
        navDrPill.className = "vp-dr-nav-pill done";
        navDrPill.textContent = `✅ ${stu.name} · Reading Done`;
      }
      if (drBannerEl) {
        drBannerEl.className = si.practisedToday ? "vp-dr-banner done" : "vp-dr-banner";
        const scoreBit = (tp && tp.completed && tp.scorePct != null)
          ? `Reading <strong>${escHtml(tp.packId)}</strong> Done (${tp.scorePct}%) · `
          : `Daily Reading Done · `;
        const titleTxt = si.practisedToday
          ? `🌟 Double Daily Win, ${escHtml(stu.name)} (${escHtml(stu.seat)})! ✅ Self-Intro Stamped &amp; ✅ Daily Reading Complete!`
          : `🍀 Hi ${escHtml(stu.name)} (${escHtml(stu.seat)})! Daily Reading is done — remember to read your Self-Introduction aloud today too!`;
        drBannerEl.innerHTML =
          `<div class="vp-dr-b-left">` +
            `<img class="vp-dr-b-ava" src="${spriteUrl("trio_march.png")}" alt="Chiikawa Trio"/>` +
            `<div class="vp-dr-b-copy">` +
              `<div class="vp-dr-b-title">${titleTxt}</div>` +
              `<div class="vp-dr-b-sub">${si.practisedToday ? `💮 Self-Intro Stamps: ${si.totalStamps} · ` : `⏳ Today’s Self-Intro Stamp waiting! · `}${scoreBit}🔥 Streak: ${stu.streakGood}</div>` +
            `</div>` +
          `</div>` +
          `<div class="vp-dr-b-actions">` +
            siCtaBtn +
            `<a class="vp-dr-subbtn" href="${drUrl}">📚 Review Passages</a>` +
            `<button type="button" class="vp-dr-subbtn" id="vp-dr-switch-btn">Switch Seat</button>` +
          `</div>`;
        const sw = document.getElementById("vp-dr-switch-btn");
        if (sw) sw.onclick = () => {
          saveDrBridge(null);
          drState = { mode: "unlinked", student: null, targetPack: null, todayPack: null, catchupPack: null, serverSelfIntro: null };
          renderDrBannerAndNav();
          openDailyReadingModal();
        };
      }
    } else {
      if (navDrPill) {
        navDrPill.className = "vp-dr-nav-pill";
        navDrPill.textContent = "📖 Daily Check-In";
      }
      if (drBannerEl) {
        drBannerEl.className = si.practisedToday ? "vp-dr-banner done" : "vp-dr-banner unlinked";
        drBannerEl.innerHTML =
          `<div class="vp-dr-b-left">` +
            `<img class="vp-dr-b-ava" src="${spriteUrl("kani_happy.png")}" alt="Bookshop Kani"/>` +
            `<div class="vp-dr-b-copy">` +
              `<div class="vp-dr-b-title">${!si.practisedToday ? "🍀 Start Today by Reading Your Self-Introduction Aloud First! 💮" : "💮 Self-Intro Practised Today! Now check your Daily Reading 📖"}</div>` +
              `<div class="vp-dr-b-sub">Step 1: Read your personal Self-Introduction aloud for today’s 💮 Hanamaru Stamp · Step 2: Complete your Daily Reading passage!</div>` +
            `</div>` +
          `</div>` +
          `<div class="vp-dr-b-actions">` +
            siCtaBtn +
            `<button type="button" class="vp-dr-cta blue" id="vp-dr-link-btn">📖 Check Daily Reading (6D01–6D35)</button>` +
          `</div>`;
        const lb = document.getElementById("vp-dr-link-btn");
        if (lb) lb.onclick = () => openDailyReadingModal();
      }
    }
  }

  function renderDrModalContent() {
    const card = document.getElementById("vp-dr-modal-card");
    if (!card) return;
    const drUrl = dailyReadingPortalUrl();
    const siUrl = selfIntroStudioUrl();
    const si = getSelfIntroTodayStatus();

    const step1SelfIntroBox = !si.practisedToday
      ? `<div style="background:linear-gradient(135deg,#ecfdf5 0%,#fef9c3 100%);border:2.5px solid #16a34a;border-radius:14px;padding:11px 13px;margin-bottom:10px">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">` +
            `<span style="font-size:0.8rem;font-weight:900;color:#15803d;text-transform:uppercase">🍀 Step 1 (Do This First Every Day!)</span>` +
            `<span style="font-size:0.78rem;font-weight:900;color:#b45309">⏳ Today’s 💮 Stamp Waiting</span>` +
          `</div>` +
          `<div style="font-size:1.02rem;font-weight:900;color:#14532d;margin-bottom:4px">🎙️ Read Your Self-Introduction Aloud First!</div>` +
          `<div style="font-size:0.85rem;color:#166534;font-weight:700;margin-bottom:9px">Warm up your English speaking voice every day — turn words 🟢 Green, train 🔴 Red words, and collect your daily Hanamaru Stamp!</div>` +
          `<a class="vp-dr-cta green" href="${siUrl}" style="width:100%;justify-content:center;background:#16a34a;border-color:#15803d;color:#fff;font-size:0.97rem;padding:0.55rem 1rem">🍀 Start Step 1: Read My Self-Introduction Now →</a>` +
        `</div>`
      : `<div style="background:#f0fdf4;border:2px solid #86efac;border-radius:13px;padding:9px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
          `<div style="font-size:0.9rem;font-weight:900;color:#15803d">✅ Step 1 Complete · Today’s Self-Introduction Read! ${si.todayBestAcc ? `(${si.todayBestAcc}% · 💮 ${si.totalStamps})` : ""}</div>` +
          `<a class="vp-dr-subbtn" href="${siUrl}" style="font-size:0.8rem">Practise Again →</a>` +
        `</div>`;

    if (drState.mode === "pending" && drState.student) {
      const stu = drState.student;
      const pk = drState.targetPack;
      card.innerHTML =
        `<div class="vp-modal-head">` +
          `<h3>🍀 Hi ${escHtml(stu.name)} (${escHtml(stu.seat)})! Daily Warm-Up</h3>` +
          `<button type="button" class="vp-close-btn" id="vp-dr-close-x">✕</button>` +
        `</div>` +
        step1SelfIntroBox +
        `<div class="vp-dr-pack-box">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">` +
            `<span style="font-size:0.78rem;font-weight:900;color:#b45309;text-transform:uppercase">${pk && pk.isCatchup ? "📌 Step 2 · Catch-up Reading" : "📖 Step 2 · Today’s Daily Reading"}</span>` +
            `<span style="font-size:0.8rem;font-weight:900;color:#15803d">🔥 Streak: ${stu.streakGood} · 📚 ${stu.completedCount}/${stu.totalPool}</span>` +
          `</div>` +
          `<div style="font-size:1.03rem;font-weight:900;color:#1e293b">${pk ? `${escHtml(pk.packId)} · ${escHtml(pk.titleEn)}` : "Today's Personal Reading Passage"}</div>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">` +
          `<a class="vp-dr-cta" href="${drUrl}" style="flex:1;justify-content:center;font-size:0.93rem;padding:0.5rem 1rem">📖 Step 2: Open My Daily Reading →</a>` +
          `<button type="button" class="vp-dr-subbtn" id="vp-dr-snooze-btn">⏰ In Lesson (Snooze 40m)</button>` +
        `</div>`;
      document.getElementById("vp-dr-close-x").onclick = () => snoozeDailyReadingModal(40);
      document.getElementById("vp-dr-snooze-btn").onclick = () => snoozeDailyReadingModal(40);
      return;
    }

    if (drState.mode === "done" && drState.student) {
      const stu = drState.student;
      const tp = drState.todayPack;
      card.innerHTML =
        `<div class="vp-modal-head">` +
          `<h3>🌟 Hi ${escHtml(stu.name)} (${escHtml(stu.seat)})!</h3>` +
          `<button type="button" class="vp-close-btn" id="vp-dr-close-x">✕</button>` +
        `</div>` +
        step1SelfIntroBox +
        `<div class="vp-dr-pack-box done">` +
          `<div style="font-weight:900;color:#166534;font-size:0.94rem">✅ Step 2 Complete · ${tp ? `${escHtml(tp.packId)} · ${escHtml(tp.titleEn)} (${tp.scorePct != null ? tp.scorePct + "%" : "Done"})` : "All Assigned Passages Completed"}</div>` +
          `<div style="font-size:0.83rem;font-weight:800;color:#15803d;margin-top:4px">🔥 Reading Streak: ${stu.streakGood} · 📚 Total Completed: ${stu.completedCount} / ${stu.totalPool}</div>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between">` +
          `<a class="vp-dr-subbtn" href="${drUrl}">📚 Review Completed Passages</a>` +
          `<button type="button" class="vp-dr-subbtn" id="vp-dr-done-close">Continue to Portal ✨</button>` +
        `</div>`;
      document.getElementById("vp-dr-close-x").onclick = () => snoozeDailyReadingModal(40);
      document.getElementById("vp-dr-done-close").onclick = () => snoozeDailyReadingModal(40);
      return;
    }

    // Unlinked First-Visit Check-In Form: Step 1 Self-Intro FIRST + Step 2 Seat Link!
    let seatOpts = `<option value="">Seat (6D01–6D35)</option>`;
    for (let i = 1; i <= 35; i++) {
      const s = "6D" + String(i).padStart(2, "0");
      seatOpts += `<option value="${s}">${s}</option>`;
    }
    card.innerHTML =
      `<div class="vp-modal-head">` +
        `<h3>🍀 Daily English Check-In · Start with Self-Intro!</h3>` +
        `<button type="button" class="vp-close-btn" id="vp-dr-close-x">✕</button>` +
      `</div>` +
      step1SelfIntroBox +
      `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:13px;padding:10px 12px">` +
        `<div style="font-weight:900;font-size:0.93rem;color:#1e293b;margin-bottom:3px">📖 Step 2 · Link Your Class 6D Seat for Daily Reading</div>` +
        `<div style="font-size:0.82rem;color:#475569;font-weight:700;margin-bottom:8px">Enter your 6D Seat &amp; 6-character Personal Passcode once to check today’s reading passage and sync your Self-Intro stamps across devices.</div>` +
        `<form id="vp-dr-login-form">` +
          `<div class="vp-dr-login-row">` +
            `<select class="vp-dr-select" id="vp-dr-seat" required>${seatOpts}</select>` +
            `<input class="vp-dr-input" id="vp-dr-pass" type="password" maxlength="12" placeholder="6-Char Passcode" autocomplete="off" required/>` +
          `</div>` +
          `<label style="display:inline-flex;align-items:center;gap:6px;font-size:0.8rem;font-weight:800;color:#475569;margin:4px 0 2px;cursor:pointer">` +
            `<input type="checkbox" id="vp-dr-shared-ipad" style="width:16px;height:16px;accent-color:#2563eb;cursor:pointer"/>` +
            `<span>Shared school iPad (auto sign-out when tab closes)</span>` +
          `</label>` +
          `<div class="vp-dr-err" id="vp-dr-err"></div>` +
          `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center;justify-content:space-between">` +
            `<button type="submit" class="vp-dr-cta blue" id="vp-dr-submit-btn">✨ Link My 6D Seat</button>` +
            `<a class="vp-dr-subbtn" href="${drUrl}">Open Reading Portal →</a>` +
            `<button type="button" class="vp-dr-subbtn" id="vp-dr-skip-btn">⏰ Later (40m)</button>` +
          `</div>` +
        `</form>` +
      `</div>`;

    document.getElementById("vp-dr-close-x").onclick = () => snoozeDailyReadingModal(40);
    document.getElementById("vp-dr-skip-btn").onclick = () => snoozeDailyReadingModal(40);

    document.getElementById("vp-dr-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const seat = document.getElementById("vp-dr-seat").value.trim().toUpperCase();
      const pass = document.getElementById("vp-dr-pass").value.trim().toUpperCase();
      const errBox = document.getElementById("vp-dr-err");
      const subBtn = document.getElementById("vp-dr-submit-btn");
      if (!seat || !pass) return;
      errBox.classList.remove("show");
      subBtn.disabled = true;
      subBtn.textContent = "Checking your passage…";
      try {
        const res = await fetch(DR_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "session", seat: seat, passcode: pass })
        });
        const data = await res.json();
        if (!data || !data.ok) {
          errBox.textContent = (data && data.message) || "Incorrect Seat or Personal Passcode. Check your daily reading email!";
          errBox.classList.add("show");
          subBtn.disabled = false;
          subBtn.textContent = "✨ Personalize & Check My Reading";
          return;
        }
        const sharedOnly = !!(document.getElementById("vp-dr-shared-ipad") && document.getElementById("vp-dr-shared-ipad").checked);
        saveDrBridge({ seat: data.student.seat, sessionToken: data.sessionToken, updatedAt: Date.now() }, sharedOnly);
        applyServerSessionData(data);
        renderDrBannerAndNav();
        renderDrModalContent();
        spawnStarBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 18);
        playPopChord("unlock");
      } catch (_) {
        errBox.textContent = "Could not reach Reading Server. Please check Wi-Fi and try again.";
        errBox.classList.add("show");
        subBtn.disabled = false;
        subBtn.textContent = "✨ Personalize & Check My Reading";
      }
    });
  }

  async function syncDailyReadingStatus(allowAutoModal) {
    // Localhost-only deterministic QA modes (uses neutral name "Ken", zero real student names!)
    if (IS_LOCALHOST) {
      const qaDr = new URLSearchParams(location.search).get("qa_dr");
      if (qaDr === "pending") {
        drState = {
          mode: "pending",
          student: { seat: "6D01", name: "Ken", streakGood: 6, completedCount: 14, totalPool: 59 },
          targetPack: { packId: "P15", titleEn: "The Winter Rooftop Garden", difficulty: "Mid", completed: false, isCatchup: false },
          todayPack: { packId: "P15", titleEn: "The Winter Rooftop Garden", difficulty: "Mid", completed: false },
          catchupPack: null
        };
        renderDrBannerAndNav();
        if (allowAutoModal && !iwbModeEnabled) openDailyReadingModal();
        return;
      }
      if (qaDr === "done") {
        drState = {
          mode: "done",
          student: { seat: "6D01", name: "Ken", streakGood: 7, completedCount: 15, totalPool: 59 },
          targetPack: { packId: "P15", titleEn: "The Winter Rooftop Garden", difficulty: "Mid", completed: true, scorePct: 88 },
          todayPack: { packId: "P15", titleEn: "The Winter Rooftop Garden", difficulty: "Mid", completed: true, scorePct: 88 },
          catchupPack: null
        };
        renderDrBannerAndNav();
        return;
      }
      if (qaDr === "unlinked") {
        drState = { mode: "unlinked", student: null, targetPack: null, todayPack: null, catchupPack: null };
        renderDrBannerAndNav();
        if (allowAutoModal && !iwbModeEnabled) openDailyReadingModal();
        return;
      }
    }

    const br = loadDrBridge();
    if (!br || !br.seat || !br.sessionToken) {
      drState = { mode: "unlinked", student: null, targetPack: null, todayPack: null, catchupPack: null };
      renderDrBannerAndNav();
      if (allowAutoModal && shouldAutoOpenDrModal()) {
        setTimeout(() => openDailyReadingModal(), 420);
      }
      return;
    }

    // Render initial bar right away, then refresh from live Google Sheet session
    renderDrBannerAndNav();
    try {
      const res = await fetch(DR_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "session", seat: br.seat, sessionToken: br.sessionToken })
      });
      const data = await res.json();
      if (data && data.ok && data.student) {
        applyServerSessionData(data);
        renderDrBannerAndNav();
        if (allowAutoModal && shouldAutoOpenDrModal()) {
          setTimeout(() => openDailyReadingModal(), 360);
        }
      } else {
        saveDrBridge(null);
        drState = { mode: "unlinked", student: null, targetPack: null, todayPack: null, catchupPack: null };
        renderDrBannerAndNav();
      }
    } catch (_) {
      // Keep quiet on offline hiccup without wiping saved bridge token
    }
  }

  syncDailyReadingStatus(true);

  window.addEventListener("focus", () => {
    questState = loadQuest();
    refreshQuestButtons();
    if (allGamesCleared() && (questState.pendingMythicCelebration || !questState.mythicAutoEquipped)) {
      questState.pendingMythicCelebration = false;
      questState.mythicAutoEquipped = true;
      questState.equippedCostume = "super_magical";
      saveQuest(questState);
      equipCostumeAcrossStages("super_magical", true);
      showUnlockBanner("🌈🏆 ALL 11 / 11 GAMES PASSED! Ultimate Mythic Costume <strong>24K Solid Gold Usagi</strong> Unlocked &amp; Equipped!");
    }
    syncDailyReadingStatus(false);
  });

  // =========================================================================
  // NAVBAR POP DUO, TRAP AVATARS, VOCAB CHIPS & PRACTICE FEEDBACK OBSERVERS
  // =========================================================================
  document.querySelectorAll(".brand-pop-duo").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.remove("popping");
      void btn.offsetWidth;
      btn.classList.add("popping");
      const r = btn.getBoundingClientRect();
      const pickWho = Math.random() < 0.52 ? CAST.usagi : CAST.shisa;
      showPopBubble(r.left + r.width / 2, r.bottom + 8, pick(pickWho.cheers), pickWho.bubbleBg, true);
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
      playPopChord("big");
      const now = performance.now();
      stages.forEach((st) => {
        st.usagi.triggerGesture("spinjump", now, true);
        st.shisa.triggerGesture("starjump", now, true);
        st.guest.triggerGesture("doublehop", now, true);
      });
    });
  });

  function castFromSrc(src) {
    for (const k of Object.keys(CAST)) { if (src.includes(k + "_")) return CAST[k]; }
    return CAST.usagi;
  }

  document.querySelectorAll(".trap-ava").forEach((ava) => {
    const who = castFromSrc(ava.getAttribute("src") || "");
    ava.setAttribute("title", `Tap ${who.name}!`);
    ava.addEventListener("click", () => {
      const r = ava.getBoundingClientRect();
      showPopBubble(r.left + r.width / 2, r.top, pick(who.cheers), who.bubbleBg);
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, 12);
      playPopChord("pop");
    });
  });

  function celebrateAll(originEl, wordLabel, big = false) {
    const now = performance.now();
    const st = stages[0];
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      spawnStarBurst(r.left + r.width / 2, r.top + r.height / 2, big ? 16 : 10);
      if (wordLabel) launchFlyingWordPill(r, wordLabel, st);
    }
    if (st) {
      st.usagi.triggerGesture(big ? "spinjump" : "doublehop", now, big);
      st.shisa.triggerGesture(big ? "starjump" : "wiggle", now, big);
      st.guest.triggerGesture("doublehop", now, big);
      const sr = st.el.getBoundingClientRect();
      if (sr.bottom > 20 && sr.top < window.innerHeight) {
        const roll = Math.random();
        const idx = roll < 0.40 ? 0 : roll < 0.78 ? 1 : 2;
        const speaker = st.actors[idx];
        showPopBubble(sr.left + sr.width * [0.22, 0.52, 0.80][idx], sr.top + 14, pick(speaker.cheerLines()), speaker.cfg.bubbleBg);
      }
    }
  }

  function encourageAll(originEl) {
    const now = performance.now();
    const st = stages[0];
    if (st) st.actors.forEach((a) => a.triggerSweat(now));
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      showPopBubble(r.left + r.width / 2, r.top, "TRY AGAIN!", "#ffe3e3");
    }
    playPopChord("oops");
  }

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

  let lastClickedBtn = null;
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (b) lastClickedBtn = b;
  }, true);

  const pageKey = (document.body.getAttribute("data-unit") || location.pathname || "page").replace(/[^a-z0-9]/gi, "_");

  document.querySelectorAll(".feedback").forEach((fb, fbIdx) => {
    let prevClass = fb.className;
    let prevText = fb.textContent;
    const obs = new MutationObserver(() => {
      if (fb.className === prevClass && fb.textContent === prevText) return;
      prevClass = fb.className;
      prevText = fb.textContent;

      document.querySelectorAll(".cloze-input.ok").forEach((inp) => {
        recordPracticeSolved(`${pageKey}_cloze_${inp.id}`);
      });

      if (fb.classList.contains("ok")) {
        celebrateAll(lastClickedBtn || fb, "SPOT ON!", true);
        playPopChord("big");
        let extraKey = fb.id || ("fb" + fbIdx);
        if (fb.id === "ext-fb" && document.getElementById("ext-word")) {
          extraKey += "_" + document.getElementById("ext-word").textContent.trim();
        } else if (fb.id === "ps-fb" && document.getElementById("ps-word")) {
          extraKey += "_" + document.getElementById("ps-word").textContent.trim();
        }
        if (fb.id !== "cloze-fb") {
          recordPracticeSolved(`${pageKey}_${extraKey}`);
        }
      } else if (fb.classList.contains("no")) {
        encourageAll(lastClickedBtn || fb);
      }
    });
    obs.observe(fb, { attributes: true, childList: true, characterData: true, attributeFilter: ["class"] });
  });

  // =========================================================================
  // MASTER 60FPS ANIMATION LOOP (SNOWFALL + STAGE SPRINGS + STAR PARTICLES)
  // =========================================================================
  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    stepSnowfall(dt, now / 1000);

    for (const st of stages) {
      if (now > st.nextIdleAt) {
        st.nextIdleAt = now + 3400 + Math.random() * 2200;
        const roll = Math.random();
        const who = roll < 0.40 ? st.usagi : roll < 0.76 ? st.shisa : st.guest;
        if (!who.animState) who.triggerGesture(pick(["wiggle", "doublehop"]), now, Math.random() < 0.35);
      }
      st.actors.forEach((a) => a.step(dt, now));
    }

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
})();

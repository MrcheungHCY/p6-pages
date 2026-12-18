/* ============================================================================
 * Positive Penguin (正能量企鵝 / Koupen-chan) Self-Introduction Daily Studio
 * + Authentic Japanese Cheer Soundboard + OCR + Green/Red Word Alignment
 * + Separate Red-Word Pronunciation Trainer + Daily Hanamaru Stamp Passport
 * ============================================================================ */
(function () {
  "use strict";

  const STORE_KEY = "hcy_p6_koupen_self_intro_v1";
  const DEFAULT_BACKEND_URL = "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";
  const BACKEND_URL_KEY = "hcy_p6_self_intro_backend_url_v1";
  const ACTIVE_SEAT_KEY = "hcy_p6_self_intro_active_seat_v1";
  const DAILY_BRIDGE_KEY = "hcy_p6_self_intro_daily_bridge_v1";
  const OUTBOX_KEY = "hcy_p6_self_intro_outbox_v1";
  const DEVICE_LOG_KEY = "hcy_p6_self_intro_device_logs_v1";
  const DR_BRIDGE_KEY = "hcy_6d_dr_bridge_v3";
  const DR_TAB_BRIDGE_KEY = "hcy_6d_dr_tab_bridge_v3";

  const MOTIVATIONAL_QUOTES = [
    { jp: "ちゃんと練習してえら〜い！💮", en: "Practising your self-introduction today is already a big win! Every clear word builds confidence!" },
    { jp: "いこ〜♪ 🍀", en: "Take a warm breath, smile gently, and let your voice shine naturally!" },
    { jp: "応援してるよー！📣", en: "Red words are just future green words waiting for two more tries — cheering for you!" },
    { jp: "すご〜い！✨", en: "Your pronunciation gets smoother every single day you read aloud!" },
    { jp: "いいことがあるおまじない〜🪄", en: "Good-luck magic spell cast! Eye contact, a bright smile, and a steady pace!" },
    { jp: "とってもえらい〜🍀", en: "Be proud of your own story — teachers love hearing an honest, cheerful voice!" },
    { jp: "おめでとう！💮🎉", en: "Consistency beats perfection! One daily Hanamaru stamp at a time!" }
  ];

  const COMPANION_TIERS = [
    { minStamps: 0,  id: "clover",     img: "penguins/clover.png",     apng: "penguins/apng/clover_wave.png",    name: "🍀 Lucky Clover Penguin",   voice: "iko" },
    { minStamps: 3,  id: "headphones", img: "penguins/headphones.png", apng: "penguins/apng/dance_music.png",    name: "🎧 Rhythm Coach Penguin",   voice: "mochi" },
    { minStamps: 7,  id: "wizard",     img: "penguins/wizard.png",     apng: "penguins/apng/magic_hanamaru.png", name: "🪄 Magic Hanamaru Penguin", voice: "omajinai" },
    { minStamps: 14, id: "crown",      img: "penguins/crown.png",      apng: "penguins/apng/cheer_jump.png",     name: "👑 Golden Crown Penguin",   voice: "omedetou" }
  ];

  const UK_US_EQUIV = {
    "favourite": "favorite", "favourites": "favorites", "colour": "color", "colours": "colors",
    "practise": "practice", "practising": "practicing", "practised": "practiced",
    "programme": "program", "programmes": "programs", "centre": "center", "centres": "centers",
    "theatre": "theater", "travelling": "traveling", "travelled": "traveled",
    "honour": "honor", "maths": "math", "organise": "organize", "organised": "organized",
    "recognise": "recognize", "apologise": "apologize", "memorise": "memorize"
  };

  const NUM_WORDS = {
    "1": "one", "2": "two", "3": "three", "4": "four", "5": "five",
    "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
    "11": "eleven", "12": "twelve", "13": "thirteen", "1st": "first",
    "2nd": "second", "3rd": "third", "4th": "fourth", "5th": "fifth", "6th": "sixth",
    "p6": "primary six", "6d": "six d", "6a": "six a", "6b": "six b", "6c": "six c", "6e": "six e"
  };

  function getTodayHkt() {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      const m = {};
      parts.forEach((p) => { m[p.type] = p.value; });
      if (m.year && m.month && m.day) return `${m.year}-${m.month}-${m.day}`;
    } catch (_) {}
    return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  }

  function prevDateYmd(ymd) {
    const [y, mo, d] = ymd.split("-").map(Number);
    const dt = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
    dt.setUTCDate(dt.getUTCDate() - 1);
    return dt.toISOString().slice(0, 10);
  }

  function detectPortalBridge() {
    try {
      const tab = JSON.parse(sessionStorage.getItem(DR_TAB_BRIDGE_KEY) || "null");
      if (tab && tab.seat) return tab;
      const loc = JSON.parse(localStorage.getItem(DR_BRIDGE_KEY) || "null");
      if (loc && loc.seat) return loc;
    } catch (_) {}
    return null;
  }

  function detectInitialSeatCode() {
    try {
      const sharedMode = sessionStorage.getItem("hcy_si_shared_ipad") === "1";
      const tabSeat = sessionStorage.getItem(ACTIVE_SEAT_KEY);
      if (tabSeat && /^6[A-E][0-9]{2}$/.test(tabSeat)) return tabSeat;
      if (!sharedMode) {
        const br = detectPortalBridge();
        if (br && /^6[A-E][0-9]{2}$/.test(br.seat)) return br.seat;
        const saved = localStorage.getItem(ACTIVE_SEAT_KEY);
        if (saved && /^6[A-E][0-9]{2}$/.test(saved)) return saved;
      }
    } catch (_) {}
    return "";
  }

  let activeSeatCode = detectInitialSeatCode();

  function seatStoreKey(seat) {
    return seat ? `${STORE_KEY}_${seat}` : STORE_KEY;
  }

  function loadStateForSeat(seat) {
    let st = {};
    const targetKey = seatStoreKey(seat);
    try {
      const raw = localStorage.getItem(targetKey);
      if (raw) {
        st = JSON.parse(raw) || {};
      } else if (seat) {
        // One-time migration from legacy unseated key if present on personal device
        const legacyRaw = localStorage.getItem(STORE_KEY);
        if (legacyRaw) {
          const leg = JSON.parse(legacyRaw) || {};
          if (leg.scriptText || (leg.stampsByDate && Object.keys(leg.stampsByDate).length)) {
            st = leg;
            localStorage.setItem(targetKey, JSON.stringify(st));
            localStorage.removeItem(STORE_KEY);
          }
        }
      } else {
        st = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {};
      }
    } catch (_) { st = {}; }
    if (typeof st.scriptText !== "string") st.scriptText = "";
    if (!st.stampsByDate || typeof st.stampsByDate !== "object") st.stampsByDate = {};
    if (!Array.isArray(st.redWords)) st.redWords = [];
    if (typeof st.koupenVoiceOn !== "boolean") st.koupenVoiceOn = true;
    if (typeof st.selectedCompanion !== "string") st.selectedCompanion = "clover";
    if (typeof st.totalReads !== "number") st.totalReads = 0;
    if (typeof st.lastReadDate !== "string") st.lastReadDate = "";
    if (typeof st.todayLastAcc !== "number") st.todayLastAcc = 0;
    return st;
  }

  function writePortalDailyBridge() {
    try {
      const today = getTodayHkt();
      const dates = Object.keys(siState.stampsByDate || {}).sort();
      let streak = 0;
      let cur = (siState.stampsByDate && siState.stampsByDate[today]) ? today : prevDateYmd(today);
      while (cur && siState.stampsByDate && siState.stampsByDate[cur]) {
        streak++;
        cur = prevDateYmd(cur);
      }
      const stampedToday = !!(siState.stampsByDate && siState.stampsByDate[today]);
      const practisedToday = stampedToday || siState.lastReadDate === today;
      const bestAcc = stampedToday
        ? Number(siState.stampsByDate[today].bestAcc || 0)
        : (practisedToday ? Number(siState.todayLastAcc || 0) : 0);
      const summary = {
        seat: activeSeatCode || "",
        today,
        practisedToday,
        stampedToday,
        bestAcc,
        totalStamps: dates.length,
        streakDays: streak,
        hasScript: Boolean(siState.scriptText && siState.scriptText.trim()),
        updatedAt: Date.now()
      };
      localStorage.setItem(DAILY_BRIDGE_KEY, JSON.stringify(summary));
      if (activeSeatCode) {
        localStorage.setItem(DAILY_BRIDGE_KEY + "_" + activeSeatCode, JSON.stringify(summary));
      }
    } catch (_) {}
  }

  function saveState() {
    try { localStorage.setItem(seatStoreKey(activeSeatCode), JSON.stringify(siState)); } catch (_) {}
    writePortalDailyBridge();
    updateTopStampPill();
    updateDailyWarmupNudge();
  }

  let siState = loadStateForSeat(activeSeatCode);
  let activeSubTab = siState.scriptText.trim() ? "read" : "edit"; // 'read' | 'edit' | 'red' | 'stamps'
  let tokens = []; // [{ idx, paraIdx, display, clean, norm, isProper, status: 'idle'|'green'|'red', sentence, tip }]
  let readCursor = 0;
  let siReadingLive = false;
  let siGradingBusy = false;
  let siManualCheckMode = false;
  let siRecognizer = null;
  let siPassageRecorder = null;
  let siLastRecordedBlob = null;
  let siLastAudioBlobUrl = "";
  let siExplicitManualFallback = false;
  let siStartTime = 0;
  let siTimerInterval = null;
  let siFullTtsPlaying = false;
  let siSlowPace = false;

  // Red-Word Separate Trainer State
  let rwIndex = 0;
  let rwListening = false;
  let rwRecognizer = null;
  let rwVadWatcher = null;
  let rwWaveStream = null;
  let rwWaveRaf = null;
  let rwWaveCharge = 0;

  // Koupen Voice & Healing Chime Player
  let koupenAudioEl = null;
  let quoteIdx = 0;
  let apngRevertTimer = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function canonWord(raw) {
    let w = String(raw || "")
      .toLowerCase()
      .replace(/[\u2018\u2019'`]/g, "'")
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    if (!w) return "";
    if (NUM_WORDS[w]) w = NUM_WORDS[w];
    const noApos = w.replace(/'/g, "");
    if (UK_US_EQUIV[w]) return UK_US_EQUIV[w];
    if (UK_US_EQUIV[noApos]) return UK_US_EQUIV[noApos];
    return w;
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  const CONTRACTION_EXPANSIONS = {
    "i'm": ["im", "i", "am", "l'm", "lm"],
    "l'm": ["im", "i", "am", "i'm"],
    "it's": ["its", "it", "is"],
    "don't": ["dont", "do", "not"],
    "can't": ["cant", "cannot", "can"],
    "won't": ["wont", "will"],
    "i've": ["ive", "i", "have"],
    "i'd": ["id", "i", "would"],
    "we're": ["were", "we", "are"],
    "that's": ["thats", "that", "is"],
    "there's": ["theres", "there", "is"]
  };

  const HK_PHONETIC_EQUIV = {
    "tsuen": ["tsun", "chuen", "cheun", "tusen", "swan", "soon", "train"],
    "tusen": ["tsuen", "tsun", "chuen", "swan", "soon"],
    "wan": ["one", "won", "when"],
    "ho": ["whole", "oh", "hoe", "who", "home"],
    "chuen": ["chun", "cheun", "tsuen", "train", "chin", "jun"],
    "cheun": ["chuen", "chun", "tsuen", "train"],
    "yiu": ["you", "yew", "yao", "year", "yu", "u"],
    "cheung": ["chang", "zhang", "chunk", "jung"],
    "shan": ["sun", "shine", "san", "sean"],
    "memorial": ["memory", "memories"],
    "pe": ["p", "physical"],
    "math": ["maths", "mass", "maps"],
    "maths": ["math", "mass", "maps"]
  };

  function normalizeScriptSpacing(rawText) {
    return String(rawText || "")
      .replace(/\r\n/g, "\n")
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[\u201C\u201D「」『』]/g, '"')
      .replace(/，|、/g, ", ")
      .replace(/。|．/g, ". ")
      .replace(/！/g, "! ")
      .replace(/？/g, "? ")
      .replace(/；/g, "; ")
      .replace(/：/g, ": ")
      .replace(/（/g, " (")
      .replace(/）/g, ") ")
      // Fix missing space after English period/comma/exclamation/question between letters (e.g. "morning.My", "mum,my", "old.I")
      .replace(/([A-Za-z0-9])([.,!?;:])([A-Za-z])/g, "$1$2 $3")
      // Fix leading dot glued to word (e.g. "School .There")
      .replace(/\s+([.,!?;:])([A-Za-z])/g, "$1 $2")
      // Split hyphenated compounds (e.g. "national-level" -> "national level") so SpeechRecognition matches each spoken word
      .replace(/([A-Za-z])[-–—]+([A-Za-z])/g, "$1 $2");
  }

  function singleWordMatchesNorm(sw, tw, isProper) {
    if (!sw || !tw) return false;
    if (sw === tw) return true;
    const a = sw.replace(/'/g, "");
    const b = tw.replace(/'/g, "");
    if (a === b) return true;

    if (CONTRACTION_EXPANSIONS[tw] && CONTRACTION_EXPANSIONS[tw].includes(sw)) return true;
    if (HK_PHONETIC_EQUIV[b] && HK_PHONETIC_EQUIV[b].includes(a)) return true;
    if (tw.includes(" ") && tw.split(" ").includes(sw)) return true;

    // Gentle tolerance for multi-syllable words & Romanized HK proper names (Chuen, Yiu, Tsuen, personal names)
    if (b.length >= 4 && a.length >= 3) {
      const dist = levenshtein(a, b);
      if (isProper && dist <= 2) return true;
      if (b.length >= 8 && dist <= 2) return true;
      if (b.length >= 5 && dist <= 1) return true;
      // Prefix / stem match for inflected endings when Web Speech drops -s / -ed
      if (b.length >= 6 && a.length >= 5 && (b.startsWith(a) || a.startsWith(b)) && Math.abs(b.length - a.length) <= 2) {
        return true;
      }
    }
    return false;
  }

  function wordMatchesToken(spokenRaw, tok) {
    const sw = canonWord(spokenRaw);
    if (!sw || !tok || !tok.norm) return false;
    if (singleWordMatchesNorm(sw, tok.norm, tok.isProper)) return true;
    if (Array.isArray(tok.altNorms)) {
      for (let i = 0; i < tok.altNorms.length; i++) {
        if (singleWordMatchesNorm(sw, tok.altNorms[i], tok.isProper)) return true;
      }
    }
    return false;
  }

  function tokenizeScript(text) {
    const out = [];
    const normalizedText = normalizeScriptSpacing(text);
    const paras = normalizedText.split(/\n+/);
    let globalIdx = 0;

    // Map existing red words for visual memory if not freshly reset
    const redSet = new Set((siState.redWords || []).filter((r) => !r.mastered).map((r) => r.norm));

    paras.forEach((para, pIdx) => {
      const trimmed = para.trim();
      if (!trimmed) return;
      const sentences = trimmed.match(/[^.!?]+[.!?]*/g) || [trimmed];
      sentences.forEach((sent) => {
        const cleanSent = sent.trim();
        const rawWords = cleanSent.split(/\s+/).filter(Boolean);
        rawWords.forEach((rw, wInSent) => {
          // Support slash alternatives like "morning/afternoon!" -> saying EITHER "morning" OR "afternoon" turns it green!
          let altNorms = null;
          if (rw.includes("/")) {
            const slashParts = rw.split("/").map((p) => canonWord(p)).filter(Boolean);
            if (slashParts.length >= 2) altNorms = slashParts;
          }
          const norm = altNorms ? altNorms[0] : canonWord(rw);
          if (!norm) return;
          const stripped = rw.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
          const speakWord = altNorms ? rw.split("/")[0].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "") : (stripped || rw);
          const isProper = wInSent > 0 && /^[A-Z][a-z]{1,}/.test(stripped);
          out.push({
            idx: globalIdx++,
            paraIdx: pIdx,
            display: rw,
            clean: speakWord || stripped || rw,
            norm: norm,
            altNorms: altNorms,
            isProper: isProper,
            sentence: cleanSent,
            status: redSet.has(norm) ? "red-hint" : "idle"
          });
        });
      });
    });
    return out;
  }

  function computeStampStats() {
    const dates = Object.keys(siState.stampsByDate || {}).sort();
    const totalStamps = dates.length;
    const today = getTodayHkt();
    let streak = 0;
    let cur = siState.stampsByDate[today] ? today : prevDateYmd(today);
    while (siState.stampsByDate[cur]) {
      streak++;
      cur = prevDateYmd(cur);
    }
    return { totalStamps, streak, todayStamped: !!siState.stampsByDate[today], dates };
  }

  function getActiveCompanion() {
    const { totalStamps } = computeStampStats();
    const unlocked = COMPANION_TIERS.filter((t) => totalStamps >= t.minStamps);
    return unlocked.find((t) => t.id === siState.selectedCompanion) || unlocked[unlocked.length - 1] || COMPANION_TIERS[0];
  }

  // ---------- Koupen-chan Sound Effects, Real Japanese Voice & Emoji Burst ----------

  function playHealingChime(kind) {
    if (typeof sfxMuted !== "undefined" && sfxMuted) return;
    try {
      if (typeof ensureAudio === "function") ensureAudio();
      const ctx = (typeof audioCtx !== "undefined" && audioCtx)
        ? audioCtx
        : (window.__koupenCtx = window.__koupenCtx || new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const notes = kind === "stamp"
        ? [523.25, 659.25, 783.99, 1046.50, 1318.51]
        : kind === "word_ok"
          ? [659.25, 880.0]
          : [523.25, 659.25, 783.99, 1046.50];
      const dur = kind === "word_ok" ? 0.13 : 0.24;
      const step = kind === "word_ok" ? 0.04 : 0.065;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * step);
        gain.gain.setValueAtTime(0.001, now + i * step);
        gain.gain.exponentialRampToValueAtTime(kind === "word_ok" ? 0.028 : 0.055, now + i * step + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * step + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * step);
        osc.stop(now + i * step + dur + 0.02);
      });
    } catch (_) {}
  }

  function burstKoupenParticles(stageId, emojis) {
    const stage = document.getElementById(stageId || "si-penguin-stage");
    if (!stage) return;
    const list = emojis || ["🍀", "💮", "🌿", "✨", "⭐"];
    for (let i = 0; i < 8; i++) {
      const sp = document.createElement("span");
      sp.className = "koupen-burst-particle";
      sp.textContent = list[i % list.length];
      sp.style.left = "50%";
      sp.style.top = "46%";
      sp.style.setProperty("--dx", (Math.random() * 136 - 68).toFixed(0) + "px");
      sp.style.setProperty("--dy", (Math.random() * -92 - 16).toFixed(0) + "px");
      stage.appendChild(sp);
      setTimeout(() => sp.remove(), 920);
    }
  }

  function setHeroPenguinAnimation(apngPath, badgeLabel, revertMs) {
    const img = document.getElementById("si-penguin-img");
    const badge = document.getElementById("si-apng-badge");
    if (!img) return;
    if (apngRevertTimer) clearTimeout(apngRevertTimer);
    img.src = apngPath;
    if (badge && badgeLabel) {
      badge.textContent = badgeLabel;
      badge.style.display = "inline-block";
    }
    if (revertMs) {
      apngRevertTimer = setTimeout(() => {
        const comp = getActiveCompanion();
        if (img) img.src = comp.apng;
        if (badge) badge.style.display = "none";
      }, revertMs);
    }
  }

  function playKoupenCheer(voiceKey, customQuoteEn, apngFile, badgeTxt, customQuoteJp) {
    // Gate any active speech recognizer briefly so Koupen-chan's voice never enters English mic transcript!
    if (typeof window.bumpModelVoiceCooldown === "function") {
      window.bumpModelVoiceCooldown(1750);
    }
    const bank = window.__KOUPEN_SPEAKING_VOICES__ || {};
    const clip = bank[voiceKey] || bank.erai;
    const qJpEl = document.getElementById("si-quote-jp");
    const qEnEl = document.getElementById("si-quote-en");
    if (clip && qJpEl && qEnEl) {
      const jpLine = customQuoteJp || (voiceKey === "erai" ? "えら〜い！💮" : clip.jp);
      qJpEl.textContent = `「${jpLine}」`;
      qEnEl.textContent = customQuoteEn || clip.en;
    }
    if (apngFile) {
      setHeroPenguinAnimation(apngFile, badgeTxt || "💮 正能量應援中！", 4200);
    }
    burstKoupenParticles("si-penguin-stage", ["🍀", "💮", "🌿", "✨", "⭐"]);

    if (!siState.koupenVoiceOn || (typeof sfxMuted !== "undefined" && sfxMuted)) return;
    if (clip && clip.src) {
      try {
        if (!koupenAudioEl) {
          koupenAudioEl = new Audio();
          koupenAudioEl.playsInline = true;
        }
        koupenAudioEl.pause();
        koupenAudioEl.src = clip.src;
        koupenAudioEl.currentTime = 0;
        const p = koupenAudioEl.play();
        if (p && p.catch) p.catch(() => playHealingChime("cheer"));
        return;
      } catch (_) {}
    }
    playHealingChime("cheer");
  }

  window.playKoupenCheer = playKoupenCheer;
  window.toggleKoupenVoiceSetting = function () {
    siState.koupenVoiceOn = !siState.koupenVoiceOn;
    saveState();
    const lbl = document.getElementById("gear-koupen-voice-lbl");
    if (lbl) lbl.textContent = siState.koupenVoiceOn ? "Penguin Voice: ON 🔊" : "Penguin Voice: OFF 🔇";
    if (siState.koupenVoiceOn) playKoupenCheer("erai");
  };

  window.pokeSelfIntroPenguin = function () {
    const cycle = [
      { v: "erai",     a: "penguins/apng/clap.png",           b: "👏 Clapping for you!" },
      { v: "iko",      a: "penguins/apng/clover_wave.png",    b: "🍀 Lucky Clover!" },
      { v: "sugoi",    a: "penguins/apng/cheer_jump.png",     b: "✨ Super Sparkling!" },
      { v: "ouen",     a: "penguins/apng/flower_wave.png",    b: "🌿 Cheering for you!" },
      { v: "omajinai", a: "penguins/apng/magic_hanamaru.png", b: "🪄 Good-Luck Magic!" },
      { v: "mochi",    a: "penguins/apng/dance_music.png",    b: "🎵 Smooth Rhythm!" }
    ];
    const pick = cycle[quoteIdx % cycle.length];
    const q = MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];
    quoteIdx++;
    playKoupenCheer(pick.v, q.en, pick.a, pick.b, q.jp);
  };

  function updateTopStampPill() {
    const pill = document.getElementById("top-stamp-pill");
    if (!pill) return;
    const { totalStamps, streak } = computeStampStats();
    pill.innerHTML = `<img src="penguins/hanamaru.png" alt="" style="width:18px;height:18px;object-fit:contain;vertical-align:middle"> 💮 ${totalStamps} Stamp${totalStamps === 1 ? "" : "s"}${streak > 0 ? " · 🔥" + streak : ""}`;
  }

  // ---------- Speech Synthesis Helper (Shares 4-Layer Anti-Echo Gate with Star Card!) ----------

  function speakModelSafe(text, customRate, onDone) {
    if (!("speechSynthesis" in window)) {
      if (onDone) onDone();
      return;
    }
    if (typeof window.speakBritishWithRate === "function") {
      window.speakBritishWithRate(text, customRate, onDone);
    } else if (typeof window.speakBritish === "function") {
      window.speakBritish(text);
      if (onDone) setTimeout(onDone, 1200);
    }
  }

  // ---------- OCR Engine (Canvas Contrast Enhancer + Tesseract.js v5 English OCR) ----------

  function preprocessOcrImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxDim = 1900;
          const scale = Math.min(1.6, maxDim / Math.max(img.width, img.height, 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));

          // 1) Crisp unfiltered color image for Google AI Studio Gemini 4 Frontier Vision
          const visCanvas = document.createElement("canvas");
          visCanvas.width = w;
          visCanvas.height = h;
          const vCtx = visCanvas.getContext("2d");
          vCtx.fillStyle = "#FFFFFF";
          vCtx.fillRect(0, 0, w, h);
          vCtx.drawImage(img, 0, 0, w, h);

          // 2) White-margin padded contrast image for offline Tesseract fallback
          const pad = 28;
          const canvas = document.createElement("canvas");
          canvas.width = w + pad * 2;
          canvas.height = h + pad * 2;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.filter = "grayscale(100%) contrast(125%)";
          ctx.drawImage(img, pad, pad, w, h);
          resolve({
            visionDataUrl: visCanvas.toDataURL("image/jpeg", 0.92),
            cleanDataUrl: canvas.toDataURL("image/jpeg", 0.92),
            thumbUrl: e.target.result
          });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function cleanExtractedSelfIntroText(raw) {
    return String(raw || "")
      .replace(/[|¦_~^`<>[\]{}]+/g, " ")
      .replace(/([a-z])-\s*\n\s*([a-z])/gi, "$1$2")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((ln) => ln.replace(/\s+/g, " ").trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/([^\n.!?])\n([a-z])/g, "$1 $2")
      .trim();
  }

  async function runSelfIntroOcr(file) {
    if (!file) return;
    const statusBox = document.getElementById("si-ocr-status");
    const statusTxt = document.getElementById("si-ocr-status-txt");
    const progFill = document.getElementById("si-ocr-prog-fill");
    const thumb = document.getElementById("si-ocr-thumb");
    statusBox.classList.remove("hidden");
    statusTxt.textContent = "🪄 Magic Wizard Penguin is preparing your script photo…";
    progFill.style.width = "12%";
    setHeroPenguinAnimation("penguins/apng/magic_hanamaru.png", "🪄 Scanning Script…", 8000);

    try {
      const { visionDataUrl, cleanDataUrl, thumbUrl } = await preprocessOcrImage(file);
      thumb.src = thumbUrl;
      thumb.classList.remove("hidden");

      let cleaned = "";
      let usedEngine = "Tesseract OCR";

      // Tier 1: Google AI Studio Frontier Gemini 4 Vision OCR (handwritten & printed worksheets!)
      if (window.KoupenCloudVoice && window.KoupenCloudVoice.isConfigured()) {
        try {
          statusTxt.textContent = "☁️ Frontier Gemini AI Vision reading your handwritten / printed script…";
          progFill.style.width = "56%";
          const cloudOcr = await window.KoupenCloudVoice.ocrScriptPhoto(visionDataUrl || cleanDataUrl);
          if (cloudOcr && cloudOcr.ok && cloudOcr.text) {
            cleaned = cleanExtractedSelfIntroText(cloudOcr.text);
            usedEngine = cloudOcr.engine ? `AI Studio (${cloudOcr.engine})` : "Cloud AI Vision";
          }
        } catch (_) {}
      }

      // Tier 2: Local Tesseract.js v5 fallback
      if (!cleaned || cleaned.split(/\s+/).length < 3) {
        if (!window.Tesseract) {
          statusTxt.textContent = "⏳ Loading English OCR Engine (Tesseract.js)…";
          progFill.style.width = "24%";
          await new Promise((res, rej) => {
            const sc = document.createElement("script");
            sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
            sc.onload = res;
            sc.onerror = () => rej(new Error("Could not load OCR library — please check Wi-Fi or type/paste your script below."));
            document.head.appendChild(sc);
          });
        }

        const ret = await window.Tesseract.recognize(cleanDataUrl, "eng", {
          logger: (m) => {
            if (m && m.status === "recognizing text" && typeof m.progress === "number") {
              const pct = Math.min(98, Math.max(28, Math.round(m.progress * 100)));
              progFill.style.width = pct + "%";
              statusTxt.textContent = `🪄 Wizard Penguin reading your English script… ${pct}%`;
            }
          }
        });

        const rawText = (ret && ret.data && ret.data.text) || "";
        cleaned = cleanExtractedSelfIntroText(rawText);
      }
      progFill.style.width = "100%";

      if (!cleaned || cleaned.split(/\s+/).length < 3) {
        statusTxt.textContent = "⚠️ Photo text was too blurry — please snap closer in bright light or edit in the box below.";
        return;
      }

      const ta = document.getElementById("si-script-textarea");
      ta.value = cleaned;
      updateScriptWordCounter();
      statusTxt.textContent = `✅ ${usedEngine} Complete! Extracted ${cleaned.split(/\s+/).length} words — check any spelling below, then tap Save & Practise!`;
      playKoupenCheer("omajinai", "Script scanned by magic! Check your words below and tap Save to start reading! 🪄");
    } catch (err) {
      statusTxt.textContent = "⚠️ " + (err && err.message ? err.message : String(err));
    }
  }

  // ---------- Live Passage Reading & Green/Red Word Alignment ----------

  function stopPassageMic(keepRecorder) {
    siReadingLive = false;
    if (!keepRecorder) {
      siStartTime = 0;
    }
    if (siTimerInterval) {
      clearInterval(siTimerInterval);
      siTimerInterval = null;
    }
    if (siRecognizer) {
      try {
        siRecognizer.onresult = null;
        siRecognizer.onend = null;
        siRecognizer.onerror = null;
        siRecognizer.stop();
      } catch (_) {}
      siRecognizer = null;
    }
    if (!keepRecorder && siPassageRecorder) {
      try { siPassageRecorder.cancel(); } catch (_) {}
      siPassageRecorder = null;
    }
  }

  function stopFullScriptTts() {
    siFullTtsPlaying = false;
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    document.querySelectorAll(".si-word.tts-now").forEach((el) => el.classList.remove("tts-now"));
    const btn = document.getElementById("si-hear-all-btn");
    if (btn) btn.textContent = "🔊 Hear Full Script";
  }

  function alignSpokenWordsToPassage(spokenWordsArray) {
    if (!tokens.length || !spokenWordsArray.length) return;
    let madeNewGreen = false;

    for (let s = 0; s < spokenWordsArray.length; s++) {
      const sw = spokenWordsArray[s];
      if (!sw) continue;

      // 1) Primary window: 3 words lookback (self-correction) and 14 words lookahead
      const winStart = Math.max(0, readCursor - 3);
      const winEnd = Math.min(tokens.length - 1, readCursor + 14);
      let matchedIdx = -1;

      for (let k = winStart; k <= winEnd; k++) {
        if (tokens[k].status === "green") continue;
        if (wordMatchesToken(sw, tokens[k])) {
          matchedIdx = k;
          break;
        }
      }

      // 2) Elastic Jump-Ahead Recovery: never let 1 skipped clause or school-name cluster freeze the cursor!
      if (matchedIdx === -1 && readCursor + 15 < tokens.length) {
        const nextSw = s + 1 < spokenWordsArray.length ? spokenWordsArray[s + 1] : "";
        if (nextSw) {
          for (let j = readCursor + 15; j < tokens.length - 1; j++) {
            if (tokens[j].status !== "green" &&
                wordMatchesToken(sw, tokens[j]) &&
                wordMatchesToken(nextSw, tokens[j + 1])) {
              matchedIdx = j;
              break;
            }
          }
        }
        if (matchedIdx === -1 && canonWord(sw).length >= 6) {
          const farEnd = Math.min(tokens.length - 1, readCursor + 34);
          for (let j = readCursor + 15; j <= farEnd; j++) {
            if (tokens[j].status !== "green" && wordMatchesToken(sw, tokens[j])) {
              matchedIdx = j;
              break;
            }
          }
        }
      }

      if (matchedIdx !== -1) {
        tokens[matchedIdx].status = "green";
        madeNewGreen = true;
        if (matchedIdx >= readCursor) {
          readCursor = matchedIdx + 1;
        }
      }
    }

    if (madeNewGreen) {
      playHealingChime("word_ok");
      renderPassageWordsDOM();
      updateReadingLiveCounters();
      if (tokens.every((t) => t.status === "green")) {
        finishAndGradePassageRead();
      }
    }
  }

  function buildAutoPronunciationTip(wordStr) {
    const w = String(wordStr || "").trim();
    const low = w.toLowerCase();
    if (/(?:ches|shes|sses|xes|zes|ces|ges)$/.test(low)) return "Don’t drop the extra /ɪz/ ending syllable!";
    if (/s$/.test(low) && !/ss$/.test(low)) return "Remember to pronounce the final -s sound clearly!";
    if (/(?:ted|ded)$/.test(low)) return "Pronounce the final -ed (/ɪd/) ending clearly!";
    if (/ed$/.test(low)) return "Don’t swallow the past-tense -ed ending!";
    if (/th/.test(low)) return "Place your tongue gently between your teeth for 'th'!";
    if (w.length >= 9) return "Break this longer word into steady syllables and try Slow (0.64×) first!";
    return "Listen once to Hear Model, then speak each vowel clearly!";
  }

  function showMicrophonePermissionRescueCard(errObj) {
    stopPassageMic(false);
    siManualCheckMode = false;
    tokens.forEach((t) => { t.status = "idle"; });
    renderPassageWordsDOM();
    renderReadControls();
    updateReadingLiveCounters();

    const errName = String((errObj && errObj.name) || "");
    const ua = navigator.userAgent || "";
    const isCriOS = /\bCriOS\b/i.test(ua);
    const isBusy = errName === "NotReadableError" || errName === "TrackStartError" || errName === "AbortError";

    const pill = document.getElementById("si-live-heard-pill");
    if (pill) {
      pill.textContent = isBusy
        ? "⚠️ Microphone is busy (another app or iPad Screen Recording is using the mic). Close it & tap Read My Script Aloud!"
        : "⚠️ Microphone permission is turned OFF! Enable Microphone in iPad Settings → Chrome / Safari, then retry.";
    }

    const sumBox = document.getElementById("si-read-summary-box");
    if (!sumBox) return;
    sumBox.classList.remove("hidden");

    const guideHtml = isBusy
      ? `<div style="font-size:13.5px;line-height:1.55;color:#7C2D12;margin-top:6px">` +
          `<strong>原因 (Why):</strong> iPad 麥克風正被其他分頁／App 或「螢幕錄影連收音」佔用（<code>${esc(errName || "Mic Busy")}</code>）。<br>` +
          `<strong>解決方法 (Fix):</strong> 請先關閉其他收音分頁或停止螢幕錄影，然後撳下面 <strong>🔄 Retry Microphone</strong>。` +
        `</div>`
      : `<div style="font-size:13.5px;line-height:1.55;color:#7C2D12;margin-top:6px">` +
          `<strong>原因 (Why):</strong> 瀏覽器未獲授權使用麥克風（<code>${esc(errName || "Permission Blocked")}</code>）。<br>` +
          `<strong>iPad 2 步開啟方法 (2-Step Fix):</strong><br>` +
          `1️⃣ 打開 iPad <strong>「設定 Settings」→「${isCriOS ? "Chrome" : "Safari / Chrome"}」→ 開啟「麥克風 Microphone」</strong>（並喺網址列撳「允許 Allow」）；或直接改用 <strong>iPad Safari</strong> 開啟本頁。<br>` +
          `2️⃣ 返嚟呢頁撳下面 <strong>🔄 Retry Microphone</strong> 即可正常錄音及 AI 批改紅綠字！` +
        `</div>`;

    sumBox.innerHTML =
      `<div style="background:#FFF7ED;border:2px solid #FB923C;border-radius:16px;padding:12px 14px">` +
        `<div style="font-size:15.5px;font-weight:900;color:#9A3412">🎙️ Microphone Not Active Yet — No Voice Was Recorded</div>` +
        guideHtml +
        `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">` +
          `<button type="button" class="koupen-btn primary" id="si-retry-mic-btn">🔄 Retry Microphone Now</button>` +
          `<button type="button" class="koupen-btn secondary" id="si-explicit-manual-btn">👆 Self-Check Without Mic (Practice Only · No Stamp)</button>` +
        `</div>` +
      `</div>`;

    const retryBtn = document.getElementById("si-retry-mic-btn");
    if (retryBtn) retryBtn.onclick = () => startPassageReadingAloud();

    const manBtn = document.getElementById("si-explicit-manual-btn");
    if (manBtn) {
      manBtn.onclick = () => {
        sumBox.classList.add("hidden");
        siExplicitManualFallback = true;
        siManualCheckMode = true;
        siReadingLive = true;
        siStartTime = Date.now();
        tokens.forEach((t) => { t.status = "green"; });
        renderPassageWordsDOM();
        renderReadControls();
        updateReadingLiveCounters();
        if (pill) pill.textContent = "👆 Practice-Only Self-Check (No Mic): Tap any tricky word to mark it Red, then tap Finish.";
      };
    }
  }

  async function startPassageReadingAloud() {
    if (siGradingBusy) return;
    stopFullScriptTts();
    stopRedWordMic();
    if (!tokens.length) {
      switchSubTab("edit");
      return;
    }

    if (!ensureSeatSelectedBeforeAction()) return;

    if (siReadingLive) {
      finishAndGradePassageRead();
      return;
    }

    // Unlock iOS/iPadOS AudioContext & play-and-record session synchronously inside user tap gesture!
    if (window.KoupenCloudVoice && window.KoupenCloudVoice.unlockAudioForRecording) {
      window.KoupenCloudVoice.unlockAudioForRecording();
    }

    // Reset tokens & timer cleanly for a fresh read (fixes accumulating timer across retries!)
    tokens.forEach((t) => { t.status = "idle"; t.tip = ""; });
    readCursor = 0;
    siManualCheckMode = false;
    siExplicitManualFallback = false;
    siStartTime = Date.now();
    const timerEl0 = document.getElementById("si-timer-lbl");
    if (timerEl0) timerEl0.textContent = "⏱️ 0s";
    document.getElementById("si-read-summary-box").classList.add("hidden");

    const cloudReady = Boolean(window.KoupenCloudVoice && window.KoupenCloudVoice.isConfigured());
    const isAppleMobile = Boolean(
      (window.KoupenCloudVoice && window.KoupenCloudVoice.isAppleMobileDevice && window.KoupenCloudVoice.isAppleMobileDevice())
      || /\b(iPad|iPhone|iPod|CriOS|FxiOS|EdgiOS)\b/i.test(navigator.userAgent || "")
    );
    const isIosThirdPartyBrowser = /\b(CriOS|FxiOS|EdgiOS)\b/i.test(navigator.userAgent || "");
    // CRITICAL iPadOS Fix:
    // On iPad Safari & iPad Chrome, running webkitSpeechRecognition AND getUserMedia simultaneously
    // deadlocks iOS AVAudioSession! When Cloud AI (Gemini 4) is active on any iPad/iPhone, use the
    // single clean AudioRecorder -> Gemini 4 pipeline exclusively!
    const SR = (isIosThirdPartyBrowser || (isAppleMobile && cloudReady))
      ? null
      : (window.SpeechRecognition || window.webkitSpeechRecognition);
    let lastHeardPreview = "";

    function renderLiveRecordingPill(levelPct) {
      const pill = document.getElementById("si-live-heard-pill");
      if (!pill || !siReadingLive) return;
      const bars = Math.max(1, Math.min(8, Math.round((levelPct || 0) / 12.5)));
      const meter = "▮".repeat(bars) + "▯".repeat(8 - bars);
      if (lastHeardPreview) {
        pill.textContent = `🎙️ Mic [${meter}] Heard: “${lastHeardPreview.slice(-46)}”`;
      } else if (siPassageRecorder && cloudReady) {
        pill.textContent = `☁️ AI Recording [${meter}] Read your script aloud clearly, then tap Finish!`;
      } else {
        pill.textContent = `🎙️ Mic [${meter}] Read your self-introduction aloud, then tap Finish!`;
      }
    }

    // Start real voice recorder (Native AAC/WebM + Parallel 16kHz WAV fallback for 100% iPad Chrome & Safari reliability)
    let recorderErr = null;
    if (window.KoupenCloudVoice && window.KoupenCloudVoice.createPassageRecorder) {
      try {
        siPassageRecorder = await window.KoupenCloudVoice.createPassageRecorder((pct) => {
          renderLiveRecordingPill(pct);
        });
      } catch (err) {
        recorderErr = err;
        siPassageRecorder = null;
      }
    }

    function activateGuidedSelfCheckWithMic(noteText, keepNeutralForCloudAi) {
      siManualCheckMode = !keepNeutralForCloudAi;
      siReadingLive = true;
      siStartTime = Date.now();
      const tEl = document.getElementById("si-timer-lbl");
      if (tEl) tEl.textContent = "⏱️ 0s";
      if (!keepNeutralForCloudAi) {
        tokens.forEach((t) => { t.status = "green"; });
      }
      renderPassageWordsDOM();
      renderReadControls();
      updateReadingLiveCounters();
      const livePill = document.getElementById("si-live-heard-pill");
      if (livePill) {
        livePill.textContent = noteText || "🎙️ Recording your voice! Read aloud clearly, then tap Finish!";
      }
      if (siTimerInterval) clearInterval(siTimerInterval);
      siTimerInterval = setInterval(() => {
        const el = document.getElementById("si-timer-lbl");
        if (el && siReadingLive) {
          const sec = Math.round((Date.now() - siStartTime) / 1000);
          el.textContent = `⏱️ ${sec}s`;
        }
      }, 500);
    }

    // If neither SpeechRecognition nor Microphone Recorder started, NEVER silently turn all words 100% Green!
    // Show a clear iPad/browser microphone permission guide with 1-tap retry instead.
    if (!SR && !siPassageRecorder) {
      showMicrophonePermissionRescueCard(recorderErr);
      return;
    }

    // On iPad Chrome & iPad Safari (when Cloud AI is active), record clean single-stream audio for Gemini 4 Frontier grading!
    if (!SR && siPassageRecorder) {
      activateGuidedSelfCheckWithMic(
        cloudReady
          ? "☁️ AI Recording Live… Read your whole script aloud clearly, then tap Finish for Green / Red Check!"
          : "🎙️ Mic Recording! Read your script aloud, tap any tricky word to mark Red, then tap Finish!",
        cloudReady
      );
      return;
    }

    let processedFinalCount = 0;
    let processedFinalWordsInSlot = {};
    let srLang = "en-HK";

    if (SR) {
      try {
        siRecognizer = new SR();
        siRecognizer.lang = srLang;
        siRecognizer.continuous = true;
        siRecognizer.interimResults = true;

        siRecognizer.onresult = (ev) => {
          if (typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) {
            return;
          }
          let latestDisplay = "";
          const freshWords = [];

          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const transcript = String(ev.results[i][0].transcript || "").trim();
            if (!transcript) continue;
            latestDisplay = transcript;
            const words = transcript.split(/\s+/).filter(Boolean);
            const prevCnt = processedFinalWordsInSlot[i] || 0;
            if (words.length > prevCnt) {
              for (let w = prevCnt; w < words.length; w++) {
                freshWords.push(words[w]);
              }
              processedFinalWordsInSlot[i] = words.length;
            } else if (words.length > 0) {
              freshWords.push(words[words.length - 1]);
            }
            if (ev.results[i].isFinal && i >= processedFinalCount) {
              processedFinalCount = i + 1;
            }
          }

          if (latestDisplay) {
            lastHeardPreview = latestDisplay;
            renderLiveRecordingPill(55);
          }
          if (freshWords.length) {
            alignSpokenWordsToPassage(freshWords);
          }
        };

        siRecognizer.onend = () => {
          processedFinalWordsInSlot = {};
          if (siReadingLive && siRecognizer && !siManualCheckMode) {
            try { siRecognizer.start(); } catch (_) {}
          }
        };

        siRecognizer.onerror = (ev) => {
          const code = ev && ev.error ? String(ev.error) : "";
          if (code === "no-speech" || code === "aborted") return;
          if (code === "language-not-supported" && srLang === "en-HK") {
            srLang = "en-GB";
            try { siRecognizer.lang = "en-GB"; siRecognizer.start(); return; } catch (_) {}
          }
          if (code === "not-allowed" || code === "service-not-allowed") {
            if (siPassageRecorder) {
              try { siRecognizer.onend = null; siRecognizer.stop(); } catch (_) {}
              siRecognizer = null;
              activateGuidedSelfCheckWithMic(
                cloudReady
                  ? "☁️ AI Recording… Read your script aloud, then tap Finish for AI Pronunciation Check!"
                  : "🎙️ Recording your voice! Read aloud, tap any tricky word to mark Red, then tap Finish!",
                cloudReady
              );
              return;
            }
            stopPassageMic();
            const pill = document.getElementById("si-live-heard-pill");
            if (pill) pill.textContent = "⚠️ Please allow Microphone access in Safari / browser settings, or open in Safari on iPad.";
            renderReadControls();
          }
        };

        siRecognizer.start();
      } catch (err) {
        if (siPassageRecorder) {
          activateGuidedSelfCheckWithMic("🎙️ Recording your voice! Read aloud, tap any tricky word to mark Red, then tap Finish!");
          return;
        }
        stopPassageMic();
        renderReadControls();
        return;
      }
    }

    siReadingLive = true;
    siStartTime = Date.now();
    const pill = document.getElementById("si-live-heard-pill");
    if (pill) {
      pill.textContent = siPassageRecorder
        ? "☁️ Cloud AI Recording your voice… Read clearly, then tap Finish!"
        : "🎙️ Listening… Read your self-introduction aloud at a natural pace!";
    }
    renderPassageWordsDOM();
    renderReadControls();
    updateReadingLiveCounters();

    siTimerInterval = setInterval(() => {
      const el = document.getElementById("si-timer-lbl");
      if (el && siReadingLive) {
        const sec = Math.round((Date.now() - siStartTime) / 1000);
        el.textContent = `⏱️ ${sec}s`;
      }
    }, 500);
  }

  async function finishAndGradePassageRead(reuseSavedBlob, prevElapsedSec) {
    if (siGradingBusy) return;
    const elapsedSec = prevElapsedSec || (siStartTime ? Math.max(1, Math.round((Date.now() - siStartTime) / 1000)) : 30);
    const wasManualOnly = siExplicitManualFallback;
    const activeRec = siPassageRecorder;
    siPassageRecorder = null;
    stopPassageMic(true);
    siStartTime = 0;
    siManualCheckMode = false;

    if (!tokens.length) return;

    let cloudCoachNote = "";
    let cloudEngineUsed = wasManualOnly ? "manual-self-check" : "";

    // Collect recorded audio blob (for both Replay My Voice AND Cloud AI acoustic pronunciation grading!)
    let recordedAudioBlob = reuseSavedBlob || null;
    if (!recordedAudioBlob && activeRec) {
      try {
        recordedAudioBlob = await activeRec.stopAndCollect();
      } catch (_) {}
    }
    if (recordedAudioBlob && recordedAudioBlob.size >= 400) {
      siLastRecordedBlob = recordedAudioBlob;
      if (siLastAudioBlobUrl) {
        try { URL.revokeObjectURL(siLastAudioBlobUrl); } catch (_) {}
      }
      siLastAudioBlobUrl = URL.createObjectURL(recordedAudioBlob);
    }

    if (recordedAudioBlob && recordedAudioBlob.size >= 600 && window.KoupenCloudVoice && window.KoupenCloudVoice.isConfigured()) {
      siGradingBusy = true;
      renderReadControls();
      const pill = document.getElementById("si-live-heard-pill");
      if (pill) pill.textContent = "☁️ Positive Penguin AI Coach is checking every word of your recording…";
      setHeroPenguinAnimation("penguins/apng/magic_hanamaru.png", "☁️ AI Checking Voice…", 8000);
      try {
        let cloudRes = null;
        let lastCloudErr = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            if (attempt === 1) {
              if (pill) pill.textContent = "☁️ Reconnecting to AI Coach for your recording…";
              await new Promise((r) => setTimeout(r, 900));
            }
            cloudRes = await window.KoupenCloudVoice.gradePassageAudio(recordedAudioBlob, tokens, siState.scriptText);
            if (cloudRes && cloudRes.ok) break;
          } catch (e) {
            lastCloudErr = e;
          }
        }
        if (!cloudRes || !cloudRes.ok) {
          throw lastCloudErr || new Error("cloud_ai_unreachable");
        }
        cloudEngineUsed = cloudRes.engine || "Cloud AI";
        cloudCoachNote = cloudRes.coachNote || "";
        if (Array.isArray(cloudRes.wordStatuses) && cloudRes.wordStatuses.length === tokens.length) {
          tokens.forEach((t, i) => {
            t.status = cloudRes.wordStatuses[i] === "green" ? "green" : "red";
            const tip = cloudRes.tipsByIndex && (cloudRes.tipsByIndex[String(i)] || cloudRes.tipsByIndex[i]);
            t.tip = tip ? String(tip) : "";
          });
        } else if (typeof cloudRes.transcript === "string") {
          tokens.forEach((t) => { t.status = "idle"; });
          readCursor = 0;
          alignSpokenWordsToPassage(cloudRes.transcript.split(/\s+/).filter(Boolean));
        }
        if (pill) {
          pill.textContent = cloudRes.transcript
            ? `☁️ AI Heard: “${cloudRes.transcript.slice(-62)}”`
            : "☁️ Recording checked — no clear spoken English words detected. Check your mic & try reading closer!";
        }
      } catch (cloudErr) {
        // If no live Web Speech tokens were captured (e.g. iPad recording mode), keep the student's recording safe
        // and offer 1-tap "Retry AI Check" instead of faking 100% Green!
        if (!tokens.some((t) => t.status === "green")) {
          siGradingBusy = false;
          renderPassageWordsDOM();
          renderReadControls();
          updateReadingLiveCounters();
          const pill2 = document.getElementById("si-live-heard-pill");
          if (pill2) pill2.textContent = "⚠️ Wi-Fi hiccup while checking your recording — your voice clip is saved! Tap Retry AI Check below.";
          const sumBoxErr = document.getElementById("si-read-summary-box");
          if (sumBoxErr) {
            sumBoxErr.classList.remove("hidden");
            sumBoxErr.innerHTML =
              `<div style="background:#FFF7ED;border:2px solid #FB923C;border-radius:16px;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">` +
                `<div style="font-size:13.5px;font-weight:800;color:#9A3412">☁️ Your ${elapsedSec}s voice recording is saved, but Wi-Fi blinked before AI finished checking (${esc((cloudErr && cloudErr.message) || "network error")}).</div>` +
                `<div style="display:flex;gap:8px;flex-wrap:wrap">` +
                  (siLastAudioBlobUrl ? `<button type="button" class="koupen-btn secondary" id="si-err-replay-btn">▶️ Replay My Voice</button>` : "") +
                  `<button type="button" class="koupen-btn primary" id="si-err-retry-ai-btn">🔄 Retry AI Pronunciation Check</button>` +
                `</div>` +
              `</div>`;
            const rep = document.getElementById("si-err-replay-btn");
            if (rep && siLastAudioBlobUrl) {
              rep.onclick = () => { try { const a = new Audio(siLastAudioBlobUrl); a.playsInline = true; a.play(); } catch (_) {} };
            }
            const ret = document.getElementById("si-err-retry-ai-btn");
            if (ret && siLastRecordedBlob) {
              ret.onclick = () => finishAndGradePassageRead(siLastRecordedBlob, elapsedSec);
            }
          }
          return;
        }
      } finally {
        siGradingBusy = false;
      }
    } else if (!wasManualOnly && !tokens.some((t) => t.status === "green") && (!recordedAudioBlob || recordedAudioBlob.size < 600)) {
      // Zero audio bytes captured and 0 words heard -> tell student clearly instead of silent 0% or fake 100%!
      renderReadControls();
      const pillEmpty = document.getElementById("si-live-heard-pill");
      if (pillEmpty) pillEmpty.textContent = "⚠️ Recording was too short or silent (< 1s). Hold iPad closer, tap Read My Script Aloud, read aloud, then tap Finish!";
      return;
    }

    // Mark every non-green word as RED (Room for Improvement)!
    let greenCnt = 0;
    let redCnt = 0;
    const redMap = new Map();

    tokens.forEach((t) => {
      if (t.status === "green") {
        greenCnt++;
      } else {
        t.status = "red";
        redCnt++;
        if (t.norm.length >= 2 && !redMap.has(t.norm)) {
          redMap.set(t.norm, {
            norm: t.norm,
            display: t.clean,
            sentence: t.sentence,
            tip: t.tip || buildAutoPronunciationTip(t.clean),
            hits: 0,
            mastered: false
          });
        }
      }
    });

    // Sort tricky Red Words with longer/content words first so students polish key vocabulary first
    siState.redWords = Array.from(redMap.values()).sort((a, b) => b.display.length - a.display.length);
    siState.totalReads = (siState.totalReads || 0) + 1;

    const total = tokens.length;
    const accPct = total > 0 ? Math.round((greenCnt / total) * 100) : 0;
    const today = getTodayHkt();
    siState.lastReadDate = today;
    siState.todayLastAcc = Math.max(siState.lastReadDate === today ? (siState.todayLastAcc || 0) : 0, accPct);

    // Award Daily Stamp when student reads at least 55% of their passage with real voice (never on no-mic manual fallback)!
    const qualifiesForStamp = !wasManualOnly && (greenCnt >= Math.min(10, Math.ceil(total * 0.5)) || accPct >= 55);
    let newlyStampedToday = false;
    if (qualifiesForStamp) {
      const prevRec = siState.stampsByDate[today];
      newlyStampedToday = !prevRec;
      siState.stampsByDate[today] = {
        bestAcc: prevRec ? Math.max(prevRec.bestAcc || 0, accPct) : accPct,
        reads: ((prevRec && prevRec.reads) || 0) + 1,
        words: total,
        stampedAt: new Date().toISOString()
      };
      if (window.hcyRecordPracticeSolved) {
        window.hcyRecordPracticeSolved("self_intro_daily_" + today);
      }
    }

    saveState();
    pushSelfIntroBackendLog({
      eventType: "passage_read",
      date: today,
      accuracyPct: accPct,
      greenCount: greenCnt,
      redCount: redCnt,
      totalWords: total,
      durationSec: elapsedSec,
      stampEarned: qualifiesForStamp,
      redWordsList: siState.redWords.filter((r) => !r.mastered).map((r) => r.display),
      engineUsed: cloudEngineUsed || "web-speech"
    });
    renderPassageWordsDOM();
    renderReadControls();
    updateReadingLiveCounters();
    renderSubTabBadges();
    renderHeroStage();

    // Show Encouraging Result Card
    const sumBox = document.getElementById("si-read-summary-box");
    sumBox.classList.remove("hidden");

    const stampLine = newlyStampedToday
      ? `<div class="si-stamp-award-pill"><img src="penguins/hanamaru.png" alt="" width="28" height="28"> <span>💮 <strong>Today’s Daily Hanamaru Stamp Collected!</strong> (${today})</span></div>`
      : qualifiesForStamp
        ? `<div class="si-stamp-award-pill subtle"><img src="penguins/hanamaru.png" alt="" width="24" height="24"> <span>💮 Today’s Stamp Recorded · Best Accuracy Today: <strong>${siState.stampsByDate[today].bestAcc}%</strong></span></div>`
        : `<div class="si-stamp-award-pill warn">🍀 Read a little more of your script aloud (at least half the words green) to earn today’s Hanamaru Stamp!</div>`;

    const redActionBtn = siState.redWords.length > 0
      ? `<button type="button" class="koupen-btn coral" id="si-jump-red-btn">🎯 Train My ${siState.redWords.length} Red Word${siState.redWords.length === 1 ? "" : "s"} Separately →</button>`
      : `<span class="perfect-green-tag">👑 100% Green Words — Flawless Self-Introduction!</span>`;

    const coachLine = cloudCoachNote
      ? `<div style="margin-top:6px;font-size:13px;font-weight:800;color:#15803D">☁️ Penguin Voice Note: ${esc(cloudCoachNote)}</div>`
      : "";

    const replayVoiceBtn = siLastAudioBlobUrl
      ? `<button type="button" class="koupen-btn secondary" id="si-replay-my-voice-btn">▶️ Replay My Voice</button> `
      : "";

    sumBox.innerHTML =
      `<div class="si-sum-top">` +
        `<div>` +
          `<div class="si-sum-title">${accPct >= 85 ? "🌟 Wonderful Reading!" : accPct >= 60 ? "💮 Great Daily Practice!" : "🍀 Nice Try — Let’s Polish Together!"}</div>` +
          `<div class="si-sum-stats">` +
            `<span class="g-pill">🟢 ${greenCnt} Correct</span>` +
            `<span class="r-pill">🔴 ${redCnt} To Polish</span>` +
            `<span class="t-pill">🎯 ${accPct}% Accuracy · ⏱️ ${elapsedSec}s${cloudEngineUsed ? " · ☁️ AI Verified" : ""}</span>` +
          `</div>` +
          coachLine +
        `</div>` +
        `<div class="si-sum-cta" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${replayVoiceBtn}${redActionBtn}</div>` +
      `</div>` +
      stampLine;

    const replayBtn = document.getElementById("si-replay-my-voice-btn");
    if (replayBtn && siLastAudioBlobUrl) {
      replayBtn.onclick = () => {
        try {
          const a = new Audio(siLastAudioBlobUrl);
          a.playsInline = true;
          a.play();
        } catch (_) {}
      };
    }

    const jumpBtn = document.getElementById("si-jump-red-btn");
    if (jumpBtn) {
      jumpBtn.onclick = () => {
        rwIndex = 0;
        switchSubTab("red");
      };
    }

    if (newlyStampedToday) {
      playHealingChime("stamp");
      playKoupenCheer(
        "omedetou",
        cloudCoachNote || `Congratulations! You earned today’s Daily Self-Introduction Hanamaru Stamp (${accPct}% green)! 💮🎉`,
        "penguins/apng/magic_hanamaru.png",
        "💮 Stamp Collected!"
      );
    } else if (accPct >= 85) {
      playKoupenCheer("sugoi", cloudCoachNote || `Amazing! ${greenCnt} green words read clearly! ✨`, "penguins/apng/cheer_jump.png", "✨ Super Clear!");
    } else {
      playKoupenCheer("ouen", cloudCoachNote || `Good effort! Tap "Train My Red Words" to polish the ${redCnt} red words step by step! 📣`, "penguins/apng/clap.png", "📣 Keep Going!");
    }
  }

  function hearFullScriptSequentially() {
    if (siReadingLive) stopPassageMic();
    if (siFullTtsPlaying) {
      stopFullScriptTts();
      return;
    }
    const text = siState.scriptText.trim();
    if (!text || !("speechSynthesis" in window)) return;

    const sentences = text.replace(/\r\n/g, " ").match(/[^.!?]+[.!?]*/g) || [text];
    let sIdx = 0;
    siFullTtsPlaying = true;
    const btn = document.getElementById("si-hear-all-btn");
    if (btn) btn.textContent = "⏹ Stop Model";

    function nextSentence() {
      if (!siFullTtsPlaying || sIdx >= sentences.length) {
        stopFullScriptTts();
        return;
      }
      const sent = sentences[sIdx++].trim();
      if (!sent) {
        nextSentence();
        return;
      }
      document.querySelectorAll(".si-word").forEach((el) => {
        const idx = Number(el.dataset.idx);
        const tok = tokens[idx];
        el.classList.toggle("tts-now", !!(tok && tok.sentence === sent));
      });
      speakModelSafe(sent, siSlowPace ? 0.72 : 0.92, () => {
        if (siFullTtsPlaying) setTimeout(nextSentence, 180);
      });
    }
    nextSentence();
  }

  function togglePinWordToRedList(tok) {
    if (!tok || !tok.norm) return;
    const existingIdx = siState.redWords.findIndex((r) => r.norm === tok.norm && !r.mastered);
    if (existingIdx >= 0) {
      siState.redWords.splice(existingIdx, 1);
      if (tok.status === "red" || tok.status === "red-hint") tok.status = "green";
    } else {
      tok.status = "red";
      siState.redWords.unshift({
        norm: tok.norm,
        display: tok.clean,
        sentence: tok.sentence,
        tip: tok.tip || buildAutoPronunciationTip(tok.clean),
        hits: 0,
        mastered: false
      });
    }
    saveState();
    renderPassageWordsDOM();
    renderSubTabBadges();
    updateReadingLiveCounters();
  }

  // ---------- Separate Red-Word Pronunciation Trainer ----------

  function stopRedWordMic() {
    rwListening = false;
    if (rwVadWatcher) {
      try { rwVadWatcher.stop(); } catch (_) {}
      rwVadWatcher = null;
    }
    if (rwRecognizer) {
      try {
        rwRecognizer.onresult = null;
        rwRecognizer.onend = null;
        rwRecognizer.onerror = null;
        rwRecognizer.stop();
      } catch (_) {}
      rwRecognizer = null;
    }
    if (rwWaveRaf) {
      cancelAnimationFrame(rwWaveRaf);
      rwWaveRaf = null;
    }
    if (rwWaveStream) {
      rwWaveStream.getTracks().forEach((t) => t.stop());
      rwWaveStream = null;
    }
  }

  function getActiveRedWords() {
    return (siState.redWords || []).filter((r) => !r.mastered);
  }

  function onRedWordSpokenHit(item) {
    item.hits = (item.hits || 0) + 1;
    playHealingChime("word_ok");
    burstKoupenParticles("si-penguin-stage", ["💮", "✨", "🍀"]);

    if (item.hits >= 2) {
      item.mastered = true;
      // Graduate all matching words in the passage from Red -> Green!
      tokens.forEach((t) => {
        if (t.norm === item.norm) t.status = "green";
      });
      saveState();
      renderSubTabBadges();

      const remaining = getActiveRedWords();
      if (rwIndex >= remaining.length) rwIndex = 0;

      if (remaining.length === 0) {
        stopRedWordMic();
        // If student polished all red words today, also award today's Daily Stamp!
        const today = getTodayHkt();
        let stampedNow = false;
        if (!siState.stampsByDate[today] && tokens.length >= 5) {
          siState.stampsByDate[today] = {
            bestAcc: 100,
            reads: 1,
            words: tokens.length,
            stampedAt: new Date().toISOString()
          };
          stampedNow = true;
          saveState();
          renderHeroStage();
        }
        pushSelfIntroBackendLog({
          eventType: "all_red_words_mastered",
          date: today,
          accuracyPct: 100,
          greenCount: tokens.length,
          redCount: 0,
          totalWords: tokens.length,
          durationSec: 0,
          stampEarned: stampedNow || !!(siState.stampsByDate && siState.stampsByDate[today]),
          redWordsList: [],
          engineUsed: "red-word-trainer"
        });
        playHealingChime("stamp");
        playKoupenCheer(
          "sugoi",
          "All Red Words mastered and turned Green! Your self-introduction is sparkling! 🌟💮",
          "penguins/apng/cheer_jump.png",
          "🌟 All Red Words Cleared!"
        );
      } else {
        playKoupenCheer(
          "erai",
          `“${item.display}” graduated to Green! ${remaining.length} more word${remaining.length === 1 ? "" : "s"} to polish! 💮`,
          "penguins/apng/clap.png",
          "💮 Word Mastered!"
        );
      }
      renderRedWordTrainer();
    } else {
      saveState();
      const fb = document.getElementById("rw-feedback-line");
      if (fb) {
        fb.innerHTML = `<span style="color:#047857;font-weight:900">★ ☆ Nice pronunciation of “${esc(item.display)}”! Say it clearly <u>one more time</u> to lock it in!</span>`;
      }
      const starsEl = document.getElementById("rw-stars-pill");
      if (starsEl) starsEl.textContent = "Mastery: ★ ☆ (1 / 2)";
    }
  }

  async function toggleRedWordMic() {
    const activeList = getActiveRedWords();
    if (!activeList.length) return;
    if (rwListening) {
      stopRedWordMic();
      renderRedWordTrainer();
      return;
    }

    if (window.KoupenCloudVoice && window.KoupenCloudVoice.unlockAudioForRecording) {
      window.KoupenCloudVoice.unlockAudioForRecording();
    }

    let lastHitTs = 0;

    // Tier 1: Cloud AI Smart VAD Utterance Verifier (acoustically checks single-word pronunciation on ALL browsers incl. iPad!)
    if (window.KoupenCloudVoice && window.KoupenCloudVoice.isConfigured()) {
      try {
        rwVadWatcher = await window.KoupenCloudVoice.startVadUtteranceWatcher({
          getTargets: () => {
            const curList = getActiveRedWords();
            const curItem = curList[rwIndex] || curList[0];
            return curItem ? [curItem.display] : [];
          },
          onStatus: (msg) => {
            const fb = document.getElementById("rw-feedback-line");
            if (fb) fb.textContent = msg;
          },
          onResult: (res) => {
            const curList = getActiveRedWords();
            const curItem = curList[rwIndex] || curList[0];
            if (!curItem) return;
            const fb = document.getElementById("rw-feedback-line");
            const fakeTok = { norm: curItem.norm, isProper: /^[A-Z]/.test(curItem.display) };
            const txWords = String(res.transcript || "").split(/\s+/).filter(Boolean);
            const matched = (res.matchedTarget && canonWord(res.matchedTarget) === curItem.norm && res.clear !== false)
              || (res.clear !== false && txWords.some((w) => wordMatchesToken(w, fakeTok)));
            if (matched && Date.now() - lastHitTs > 950) {
              lastHitTs = Date.now();
              onRedWordSpokenHit(curItem);
            } else if (fb) {
              if (res.tip) {
                curItem.tip = res.tip;
                fb.innerHTML = `<span style="color:#B91C1C;font-weight:800">☁️ Almost! Tip: ${esc(res.tip)} (Heard: “${esc(res.transcript || "…")}”)</span>`;
              } else if (res.transcript) {
                fb.textContent = `☁️ Heard: “${res.transcript}” — try saying “${curItem.display}” clearly!`;
              }
            }
          }
        });
        if (rwVadWatcher) {
          rwListening = true;
          renderRedWordTrainer();
          return;
        }
      } catch (_) {}
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        rwRecognizer = new SR();
        rwRecognizer.lang = "en-GB";
        rwRecognizer.continuous = true;
        rwRecognizer.interimResults = true;

        rwRecognizer.onresult = (ev) => {
          if (typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) return;
          const curList = getActiveRedWords();
          const curItem = curList[rwIndex] || curList[0];
          if (!curItem) return;

          let txt = "";
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            txt += " " + ev.results[i][0].transcript;
          }
          const clean = txt.trim();
          const fb = document.getElementById("rw-feedback-line");
          if (fb && clean) fb.textContent = `🎙️ Heard: “${clean}”`;

          const words = clean.split(/\s+/).filter(Boolean);
          const fakeTok = { norm: curItem.norm, isProper: /^[A-Z]/.test(curItem.display) };
          if (words.some((w) => wordMatchesToken(w, fakeTok)) && Date.now() - lastHitTs > 950) {
            lastHitTs = Date.now();
            onRedWordSpokenHit(curItem);
          }
        };
        rwRecognizer.onend = () => {
          if (rwListening && getActiveRedWords().length > 0) {
            try { rwRecognizer.start(); } catch (_) { rwListening = false; renderRedWordTrainer(); }
          }
        };
        rwRecognizer.onerror = (ev) => {
          if (ev && (ev.error === "no-speech" || ev.error === "aborted")) return;
          rwListening = false;
          renderRedWordTrainer();
        };
        rwRecognizer.start();
        rwListening = true;
        renderRedWordTrainer();
        return;
      } catch (_) {}
    }

    // Voice-Wave fallback if SpeechRecognition is unavailable on device
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        rwWaveStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        const ctx = (window.__koupenCtx = window.__koupenCtx || new (window.AudioContext || window.webkitAudioContext)());
        if (ctx.state === "suspended") await ctx.resume();
        const src = ctx.createMediaStreamSource(rwWaveStream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        rwListening = true;
        rwWaveCharge = 0;
        let lastT = performance.now();
        let cooldown = 0;

        const tick = () => {
          if (!rwListening) return;
          const now = performance.now();
          const dt = Math.min(0.1, (now - lastT) / 1000);
          lastT = now;
          if ((typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) || now < cooldown) {
            rwWaveCharge = 0;
          } else {
            const buf = new Uint8Array(an.frequencyBinCount);
            an.getByteFrequencyData(buf);
            let s = 0;
            for (let i = 2; i < 40; i++) s += buf[i];
            const avg = s / 38;
            if (avg > 42) rwWaveCharge += dt / 0.62;
            else rwWaveCharge = Math.max(0, rwWaveCharge - dt * 0.5);
            if (rwWaveCharge >= 1) {
              rwWaveCharge = 0;
              cooldown = now + 1000;
              const curList = getActiveRedWords();
              const curItem = curList[rwIndex] || curList[0];
              if (curItem) onRedWordSpokenHit(curItem);
            }
          }
          rwWaveRaf = requestAnimationFrame(tick);
        };
        renderRedWordTrainer();
        rwWaveRaf = requestAnimationFrame(tick);
      } catch (_) {
        alert("Please enable microphone access to practise speaking aloud.");
      }
    }
  }

  // ---------- UI Rendering ----------

  function renderHeroStage() {
    const comp = getActiveCompanion();
    const { totalStamps, streak, todayStamped } = computeStampStats();
    const img = document.getElementById("si-penguin-img");
    if (img && (!apngRevertTimer)) img.src = comp.apng;

    const compTag = document.getElementById("si-companion-tag");
    if (compTag) compTag.textContent = comp.name;

    const missionPill = document.getElementById("si-daily-mission-pill");
    if (missionPill) {
      missionPill.className = "si-mission-pill " + (todayStamped ? "done" : "todo");
      missionPill.innerHTML = todayStamped
        ? `<img src="penguins/hanamaru.png" alt="" width="20" height="20"> <span>Today’s Daily Stamp Collected! · 🔥 ${streak} Day Streak</span>`
        : `<span>📅 Daily Goal: Read your Self-Introduction aloud once today to collect your 💮 Stamp!</span>`;
    }

    // Render 7-slot mini preview on right of hero
    const miniStrip = document.getElementById("si-mini-stamp-strip");
    if (miniStrip) {
      let slotsHtml = "";
      for (let i = 0; i < 7; i++) {
        const earned = i < Math.min(7, totalStamps);
        slotsHtml += `<div class="mini-stamp-circle ${earned ? "stamped" : ""}" title="${earned ? "Hanamaru Stamp Earned!" : "Practise daily to collect!"}">` +
          (earned ? `<img src="penguins/hanamaru.png" alt="Stamped">` : `<span>${i + 1}</span>`) +
          `</div>`;
      }
      miniStrip.innerHTML = slotsHtml;
    }
    updateTopStampPill();
  }

  function renderSubTabBadges() {
    const redCnt = getActiveRedWords().length;
    const { totalStamps } = computeStampStats();
    const redBtn = document.getElementById("si-tab-red");
    if (redBtn) {
      redBtn.innerHTML = `🎯 Train Red Words <span class="tab-cnt ${redCnt > 0 ? "has-red" : ""}">${redCnt}</span>`;
    }
    const stBtn = document.getElementById("si-tab-stamps");
    if (stBtn) {
      stBtn.innerHTML = `💮 Stamp Book <span class="tab-cnt">${totalStamps}</span>`;
    }
    ["read", "edit", "red", "stamps"].forEach((k) => {
      const b = document.getElementById("si-tab-" + k);
      if (b) b.classList.toggle("active", activeSubTab === k);
      const p = document.getElementById("si-panel-" + k);
      if (p) p.classList.toggle("hidden", activeSubTab !== k);
    });
  }

  function switchSubTab(tab) {
    stopPassageMic();
    stopFullScriptTts();
    stopRedWordMic();
    activeSubTab = tab;
    renderSubTabBadges();
    if (tab === "read") {
      renderPassageWordsDOM();
      renderReadControls();
      updateReadingLiveCounters();
    } else if (tab === "edit") {
      const ta = document.getElementById("si-script-textarea");
      if (ta && !ta.value && siState.scriptText) ta.value = siState.scriptText;
      updateScriptWordCounter();
    } else if (tab === "red") {
      renderRedWordTrainer();
    } else if (tab === "stamps") {
      renderStampPassport();
    }
  }
  window.switchSelfIntroTab = switchSubTab;

  function renderReadControls() {
    const mainBtn = document.getElementById("si-read-main-btn");
    const hearBtn = document.getElementById("si-hear-all-btn");
    const paceBtn = document.getElementById("si-pace-btn");
    if (!mainBtn) return;

    mainBtn.onclick = startPassageReadingAloud;
    if (siGradingBusy) {
      mainBtn.className = "koupen-btn secondary";
      mainBtn.disabled = true;
      mainBtn.innerHTML = "☁️ AI Checking Pronunciation…";
    } else if (siReadingLive) {
      mainBtn.disabled = false;
      mainBtn.className = "koupen-btn mic-recording";
      mainBtn.innerHTML = "⏹ Finish &amp; Check Green / Red Words";
    } else {
      mainBtn.disabled = false;
      mainBtn.className = "koupen-btn primary";
      mainBtn.innerHTML = "🎙️ Read My Script Aloud";
    }
    if (hearBtn) {
      hearBtn.textContent = siFullTtsPlaying ? "⏹ Stop Model" : "🔊 Hear Full Script";
      hearBtn.onclick = hearFullScriptSequentially;
    }
    if (paceBtn) {
      paceBtn.textContent = siSlowPace ? "🐢 Pace: Slow" : "🐇 Pace: Natural";
      paceBtn.onclick = () => {
        siSlowPace = !siSlowPace;
        renderReadControls();
      };
    }
  }

  function updateReadingLiveCounters() {
    const gCnt = tokens.filter((t) => t.status === "green").length;
    const rCnt = tokens.filter((t) => t.status === "red" || t.status === "red-hint").length;
    const statEl = document.getElementById("si-live-word-stats");
    if (statEl) {
      statEl.innerHTML =
        `<span class="g-pill">🟢 ${gCnt} Green</span> ` +
        `<span class="r-pill">🔴 ${rCnt} Red</span> ` +
        `<span class="t-pill">Total: ${tokens.length} words</span>`;
    }
  }

  function renderPassageWordsDOM() {
    const host = document.getElementById("si-passage-board");
    if (!host) return;

    if (!siState.scriptText.trim() || !tokens.length) {
      host.innerHTML =
        `<div class="si-empty-prompt">` +
          `<img src="penguins/wizard.png" alt="Penguin" width="82" height="82">` +
          `<h3>Add Your Personal Self-Introduction Script First!</h3>` +
          `<p>Type your self-introduction or scan your printed/handwritten worksheet with Photo OCR.</p>` +
          `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">` +
            `<button type="button" class="koupen-btn primary" onclick="switchSelfIntroTab('edit')">✍️ Type or 📸 OCR My Script →</button>` +
          `</div>` +
        `</div>`;
      return;
    }

    const byPara = {};
    tokens.forEach((t) => {
      if (!byPara[t.paraIdx]) byPara[t.paraIdx] = [];
      byPara[t.paraIdx].push(t);
    });

    const htmlParas = Object.keys(byPara).map((pKey) => {
      const pTokens = byPara[pKey];
      const spans = pTokens.map((t) => {
        let cls = "si-word";
        if (t.status === "green") cls += " green";
        else if (t.status === "red" || t.status === "red-hint") cls += " red";
        if (siReadingLive && t.idx === readCursor) cls += " cursor-now";
        return `<button type="button" class="${cls}" data-idx="${t.idx}" title="Tap to hear '${esc(t.clean)}' (Shift+Click or double-tap in review to toggle Red Word list)">${esc(t.display)}</button>`;
      }).join(" ");
      return `<p class="si-para-line">${spans}</p>`;
    }).join("");

    host.innerHTML = htmlParas;

    host.querySelectorAll(".si-word").forEach((btn) => {
      btn.onclick = (ev) => {
        const idx = Number(btn.dataset.idx);
        const tok = tokens[idx];
        if (!tok) return;
        if (siManualCheckMode) {
          tok.status = tok.status === "green" ? "red" : "green";
          renderPassageWordsDOM();
          updateReadingLiveCounters();
          return;
        }
        if (ev.shiftKey) {
          togglePinWordToRedList(tok);
          return;
        }
        // On iPadOS, active SpeechRecognition locks AVAudioSession to mic input and mutes TTS — pause recognizer briefly while speaking word!
        const shouldResumeRec = Boolean(siReadingLive && siRecognizer && !siManualCheckMode);
        if (shouldResumeRec) {
          try { siRecognizer.abort(); } catch (_) {}
        }
        speakModelSafe(tok.clean, siSlowPace ? 0.68 : 0.86, () => {
          if (shouldResumeRec && siReadingLive && siRecognizer && !siManualCheckMode) {
            try { siRecognizer.start(); } catch (_) {}
          }
        });
        const inspector = document.getElementById("si-word-inspector");
        if (inspector) {
          const inRed = getActiveRedWords().some((r) => r.norm === tok.norm);
          const tipBadge = tok.tip ? ` <span style="color:#B91C1C;font-weight:800">· 💡 ${esc(tok.tip)}</span>` : "";
          inspector.classList.remove("hidden");
          inspector.innerHTML =
            `<span>🔊 Model: <strong>“${esc(tok.clean)}”</strong>${tipBadge}</span>` +
            `<div style="display:flex;gap:6px;flex-wrap:wrap">` +
              `<button type="button" class="koupen-mini-btn" id="insp-slow-btn">🐢 Hear Slow</button>` +
              `<button type="button" class="koupen-mini-btn ${inRed ? "coral" : ""}" id="insp-pin-btn">${inRed ? "✓ In Red Words (Tap to Mark Green)" : "🎯 + Send to Red Word Trainer"}</button>` +
            `</div>`;
          document.getElementById("insp-slow-btn").onclick = () => speakModelSafe(tok.clean, 0.62);
          document.getElementById("insp-pin-btn").onclick = () => {
            togglePinWordToRedList(tok);
            inspector.classList.add("hidden");
          };
        }
      };
    });
  }

  function updateScriptWordCounter() {
    const ta = document.getElementById("si-script-textarea");
    const lbl = document.getElementById("si-script-wc");
    if (!ta || !lbl) return;
    const wc = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
    const estSec = Math.round(wc / 2.15);
    lbl.textContent = `${wc} words · ~${estSec}s speaking time (Ideal P.6 interview self-intro: 70–130 words / 35–60s)`;
  }

  function saveEditorScriptAndGoRead() {
    const ta = document.getElementById("si-script-textarea");
    if (!ta) return;
    const val = ta.value.trim();
    if (!val) {
      ta.focus();
      return;
    }
    if (!ensureSeatSelectedBeforeAction()) return;
    siState.scriptText = val;
    siState.redWords = [];
    tokens = tokenizeScript(val);
    saveState();
    pushSelfIntroBackendLog({
      eventType: "script_saved",
      date: getTodayHkt(),
      accuracyPct: 0,
      greenCount: 0,
      redCount: 0,
      totalWords: tokens.length,
      durationSec: 0,
      stampEarned: false,
      redWordsList: [],
      engineUsed: "script-editor"
    });
    playKoupenCheer("iko", "Your self-introduction script is saved! Tap 'Read My Script Aloud' to test your voice! 🍀");
    switchSubTab("read");
  }

  function renderRedWordTrainer() {
    const host = document.getElementById("si-red-trainer-body");
    if (!host) return;
    const activeList = getActiveRedWords();
    const masteredList = (siState.redWords || []).filter((r) => r.mastered);

    if (!activeList.length) {
      host.innerHTML =
        `<div class="si-empty-prompt" style="background:linear-gradient(135deg,#ECFDF5,#F0FDF4);border-color:#86EFAC">` +
          `<img src="penguins/crown.png" alt="Crown Penguin" width="90" height="90">` +
          `<h3 style="color:#065F46">💮 Zero Red Words Remaining!</h3>` +
          `<p style="color:#047857">${masteredList.length > 0 ? `You polished all ${masteredList.length} tricky word${masteredList.length === 1 ? "" : "s"} into Green!` : "Read your Self-Introduction aloud first (or tap any word in your script and click '+ Send to Red Word Trainer') to practise tricky words separately."}</p>` +
          `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">` +
            `<button type="button" class="koupen-btn primary" onclick="switchSelfIntroTab('read')">🎙️ Back to My Passage →</button>` +
          `</div>` +
        `</div>`;
      return;
    }

    if (rwIndex >= activeList.length) rwIndex = 0;
    const item = activeList[rwIndex];

    const chipsHtml = activeList.map((r, idx) =>
      `<button type="button" class="rw-chip ${idx === rwIndex ? "active" : ""}" data-rwi="${idx}">🔴 ${esc(r.display)} (${r.hits || 0}/2)</button>`
    ).join("");

    // Highlight target word inside its context sentence
    const safeSent = esc(item.sentence || "");
    const rx = new RegExp(`\\b(${item.display.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})\\b`, "ig");
    const hlSent = safeSent.replace(rx, '<mark class="rw-ctx-hl">$1</mark>');

    host.innerHTML =
      `<div class="rw-chips-bar">${chipsHtml}</div>` +
      `<div class="rw-stage-card">` +
        `<div class="rw-card-top">` +
          `<span class="r-pill">🔴 Word ${rwIndex + 1} of ${activeList.length} to Polish</span>` +
          `<span class="g-pill" id="rw-stars-pill">Mastery: ${item.hits >= 1 ? "★ ☆ (1 / 2)" : "☆ ☆ (0 / 2)"}</span>` +
        `</div>` +
        `<div class="rw-big-word">${esc(item.display)}</div>` +
        (item.tip ? `<div class="rw-tip-pill">💡 Coach Tip: ${esc(item.tip)}</div>` : "") +
        (hlSent ? `<div class="rw-context-box">From your script: “${hlSent}”</div>` : "") +
        `<div class="rw-controls-row">` +
          `<button type="button" class="koupen-btn secondary" id="rw-hear-normal">🔊 Hear Model</button>` +
          `<button type="button" class="koupen-btn secondary" id="rw-hear-slow">🐢 Slow (0.64×)</button>` +
          `<button type="button" class="koupen-btn ${rwListening ? "mic-recording" : "primary"}" id="rw-mic-btn">` +
            `${rwListening ? "⏹ Listening… Say “" + esc(item.display) + "”" : "🎙️ Speak This Word Aloud (×2)"}` +
          `</button>` +
          `<button type="button" class="koupen-btn secondary" id="rw-selfcheck-btn" title="Read aloud clearly to a partner or yourself, then tap to record +1 star">✅ Clear Read (+1 ★)</button>` +
        `</div>` +
        `<div id="rw-feedback-line" class="rw-feedback-line">Listen to the model once, then read <strong>“${esc(item.display)}”</strong> clearly twice to turn it Green!</div>` +
        `<div class="rw-nav-foot">` +
          `<button type="button" class="koupen-mini-btn" id="rw-prev-btn">◀ Prev Word</button>` +
          `<button type="button" class="koupen-mini-btn" id="rw-hear-sent-btn">🔊 Hear Full Sentence</button>` +
          `<button type="button" class="koupen-mini-btn" id="rw-next-btn">Next Word ▶</button>` +
        `</div>` +
      `</div>`;

    host.querySelectorAll(".rw-chip").forEach((b) => {
      b.onclick = () => {
        rwIndex = Number(b.dataset.rwi);
        renderRedWordTrainer();
      };
    });
    document.getElementById("rw-hear-normal").onclick = () => speakModelSafe(item.display, 0.86);
    document.getElementById("rw-hear-slow").onclick = () => speakModelSafe(item.display, 0.62);
    document.getElementById("rw-hear-sent-btn").onclick = () => speakModelSafe(item.sentence || item.display, 0.86);
    document.getElementById("rw-mic-btn").onclick = toggleRedWordMic;
    document.getElementById("rw-selfcheck-btn").onclick = () => onRedWordSpokenHit(item);
    document.getElementById("rw-prev-btn").onclick = () => {
      rwIndex = (rwIndex - 1 + activeList.length) % activeList.length;
      renderRedWordTrainer();
    };
    document.getElementById("rw-next-btn").onclick = () => {
      rwIndex = (rwIndex + 1) % activeList.length;
      renderRedWordTrainer();
    };
  }

  function renderStampPassport() {
    const host = document.getElementById("si-stamp-passport-body");
    if (!host) return;
    const { totalStamps, streak, dates } = computeStampStats();
    const totalSlots = Math.max(14, Math.ceil((totalStamps + 1) / 7) * 7);

    let gridHtml = "";
    for (let i = 0; i < totalSlots; i++) {
      const ymd = dates[i];
      const rec = ymd ? siState.stampsByDate[ymd] : null;
      if (rec) {
        const shortDate = ymd.slice(5).replace("-", "/");
        gridHtml +=
          `<div class="stamp-slot earned">` +
            `<div class="stamp-day-num">Day ${i + 1} · ${esc(shortDate)}</div>` +
            `<img src="penguins/hanamaru.png" alt="Hanamaru" class="stamp-ink-img">` +
            `<div class="stamp-acc-tag">💮 ${rec.bestAcc || 100}%</div>` +
          `</div>`;
      } else {
        const milestone = i === 2 ? "🎧 Unlock" : i === 6 ? "🪄 Unlock" : i === 13 ? "👑 Unlock" : `Day ${i + 1}`;
        gridHtml +=
          `<div class="stamp-slot empty">` +
            `<div class="stamp-day-num">${milestone}</div>` +
            `<div class="stamp-circle-placeholder">💮</div>` +
            `<div class="stamp-acc-tag muted">Daily Read</div>` +
          `</div>`;
      }
    }

    const friendsHtml = COMPANION_TIERS.map((tier) => {
      const unlocked = totalStamps >= tier.minStamps;
      const isCur = getActiveCompanion().id === tier.id;
      return `<button type="button" class="friend-card ${unlocked ? "unlocked" : "locked"} ${isCur ? "equipped" : ""}" data-cid="${tier.id}" ${unlocked ? "" : "disabled"}>` +
        `<img src="${tier.img}" alt="${esc(tier.name)}" width="54" height="54">` +
        `<div style="font-weight:900;font-size:12.5px;color:#24382E">${esc(tier.name)}</div>` +
        `<div style="font-size:11px;font-weight:800;color:${unlocked ? "#15803D" : "#94A3B8"}">` +
          (isCur ? "✓ Active Stage Friend" : unlocked ? "Tap to Invite to Stage" : `Unlock at ${tier.minStamps} Stamps`) +
        `</div>` +
      `</button>`;
    }).join("");

    host.innerHTML =
      `<div class="stamp-summary-banner">` +
        `<div class="stamp-kpi"><span>💮 Total Stamps</span><strong>${totalStamps}</strong></div>` +
        `<div class="stamp-kpi"><span>🔥 Daily Streak</span><strong>${streak} Day${streak === 1 ? "" : "s"}</strong></div>` +
        `<div class="stamp-kpi"><span>🎙️ Total Practice Reads</span><strong>${siState.totalReads || 0}</strong></div>` +
      `</div>` +
      `<h4 style="margin:12px 0 8px;color:#24382E;font-size:14.5px">💮 Daily Self-Introduction Hanamaru Stamp Card</h4>` +
      `<div class="stamp-passport-grid">${gridHtml}</div>` +
      `<h4 style="margin:16px 0 8px;color:#24382E;font-size:14.5px">🐧 Collectible Positive Penguin Stage Friends</h4>` +
      `<div class="friends-grid">${friendsHtml}</div>`;

    host.querySelectorAll(".friend-card.unlocked").forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.dataset.cid;
        const tier = COMPANION_TIERS.find((t) => t.id === cid);
        if (!tier) return;
        siState.selectedCompanion = cid;
        saveState();
        renderHeroStage();
        renderStampPassport();
        playKoupenCheer(tier.voice, `${tier.name} is cheering for your speaking today! 💮`, tier.apng, tier.name);
      };
    });
  }

  // ---------- Boot Self-Intro Studio ----------

  window.initSelfIntroStudio = function () {
    tokens = tokenizeScript(siState.scriptText);
    const ta = document.getElementById("si-script-textarea");
    if (ta) {
      ta.value = siState.scriptText;
      ta.addEventListener("input", updateScriptWordCounter);
    }

    const saveBtn = document.getElementById("si-save-script-btn");
    if (saveBtn) saveBtn.onclick = saveEditorScriptAndGoRead;

    function insertGreetingStarter(greeting) {
      if (!ta) return;
      const cur = ta.value;
      if (!cur.trim()) {
        ta.value = greeting + ", ";
      } else if (/^good\s+(morning|afternoon)\b[,.!\s]*/i.test(cur)) {
        ta.value = cur.replace(/^good\s+(morning|afternoon)\b[,.!\s]*/i, greeting + ", ");
      } else {
        ta.value = greeting + ", " + cur;
      }
      updateScriptWordCounter();
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }

    const morningBtn = document.getElementById("si-starter-morning-btn");
    if (morningBtn) morningBtn.onclick = () => insertGreetingStarter("Good morning");

    const afternoonBtn = document.getElementById("si-starter-afternoon-btn");
    if (afternoonBtn) afternoonBtn.onclick = () => insertGreetingStarter("Good afternoon");

    const clearBtn = document.getElementById("si-clear-script-btn");
    if (clearBtn) {
      clearBtn.onclick = () => {
        if (ta.value.trim() && !confirm("Clear the script editor box?")) return;
        ta.value = "";
        updateScriptWordCounter();
      };
    }

    const fileInp = document.getElementById("si-ocr-file-inp");
    const dropzone = document.getElementById("si-ocr-dropzone");
    if (fileInp) {
      fileInp.addEventListener("change", (ev) => {
        const f = ev.target.files && ev.target.files[0];
        if (f) runSelfIntroOcr(f);
        ev.target.value = "";
      });
    }
    if (dropzone && fileInp) {
      dropzone.addEventListener("click", () => fileInp.click());
      dropzone.addEventListener("dragover", (ev) => { ev.preventDefault(); dropzone.classList.add("drag"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
      dropzone.addEventListener("drop", (ev) => {
        ev.preventDefault();
        dropzone.classList.remove("drag");
        const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) runSelfIntroOcr(f);
      });
    }

    window.addEventListener("paste", (ev) => {
      const view = document.getElementById("selfintro-view");
      if (!view || view.style.display === "none") return;
      const items = (ev.clipboardData && ev.clipboardData.items) || [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith("image/")) {
          const blob = items[i].getAsFile();
          if (blob) {
            switchSubTab("edit");
            runSelfIntroOcr(blob);
            break;
          }
        }
      }
    });

    const lbl = document.getElementById("gear-koupen-voice-lbl");
    if (lbl) lbl.textContent = siState.koupenVoiceOn ? "Penguin Voice: ON 🔊" : "Penguin Voice: OFF 🔇";

    renderHeroStage();
    mountStudentSyncBarAndTeacherModal();
    updateDailyWarmupNudge();
    flushSelfIntroOutbox(false);
    tryPullCloudProfileIfAuthenticated();
    switchSubTab(activeSubTab);

    // Localhost automated QA alignment verification support (zero effect on production GitHub Pages)
    if (window.location && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      const qaSpoken = new URLSearchParams(window.location.search).get("qa_spoken");
      if (qaSpoken && siState.scriptText.trim()) {
        switchSubTab("read");
        window.simulateSelfIntroReading(qaSpoken);
      }
    }
  };

  window.stopSelfIntroAllAudio = function () {
    stopPassageMic();
    stopFullScriptTts();
    stopRedWordMic();
  };

  //Programmatic helper for automated voice-alignment testing & external voice events
  window.simulateSelfIntroReading = function (spokenText) {
    if (!tokens.length) tokens = tokenizeScript(siState.scriptText);
    tokens.forEach((t) => { t.status = "idle"; });
    readCursor = 0;
    siStartTime = Date.now() - 28000;
    alignSpokenWordsToPassage(String(spokenText || "").split(/\s+/).filter(Boolean));
    finishAndGradePassageRead();
  };
  window.simulateRedWordSpoken = function () {
    const activeList = getActiveRedWords();
    const cur = activeList[rwIndex] || activeList[0];
    if (cur) onRedWordSpokenHit(cur);
  };

  // =========================================================================
  // STUDENT SEAT SYNC BAR, BACKEND CLOUD LOGGER & TEACHER LIVE DASHBOARD
  // =========================================================================
  let lastTeacherPayload = null;

  function getBackendApiUrl() {
    try {
      const fromParam = new URLSearchParams(window.location.search).get("si_api");
      if (fromParam && /^https:\/\/script\.google\.com\/macros\/s\//.test(fromParam.trim())) {
        localStorage.setItem(BACKEND_URL_KEY, fromParam.trim());
        return fromParam.trim();
      }
      const saved = (localStorage.getItem(BACKEND_URL_KEY) || "").trim();
      if (saved) return saved;
    } catch (_) {}
    return DEFAULT_BACKEND_URL;
  }

  function hasPractisedSelfIntroToday() {
    const today = getTodayHkt();
    return Boolean((siState.stampsByDate && siState.stampsByDate[today]) || siState.lastReadDate === today);
  }

  function ensureSeatSelectedBeforeAction() {
    if (activeSeatCode && /^6[A-E][0-9]{2}$/.test(activeSeatCode)) return true;
    const bar = document.getElementById("si-student-sync-bar");
    const noSel = document.getElementById("si-seat-no");
    const msg = document.getElementById("si-sync-status-lbl");
    if (msg) {
      msg.style.color = "#B91C1C";
      msg.textContent = "⚠️ Select your Class & Class No. first so your stamp & progress save to Mr Cheung!";
    }
    if (bar) {
      bar.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.28)";
      setTimeout(() => { bar.style.boxShadow = ""; }, 2200);
    }
    if (noSel) noSel.focus();
    return false;
  }

  function switchActiveSeat(newSeatCode, sharedOnly) {
    activeSeatCode = newSeatCode || "";
    try {
      if (!activeSeatCode) {
        sessionStorage.removeItem(ACTIVE_SEAT_KEY);
        localStorage.removeItem(ACTIVE_SEAT_KEY);
      } else if (sharedOnly) {
        sessionStorage.setItem("hcy_si_shared_ipad", "1");
        sessionStorage.setItem(ACTIVE_SEAT_KEY, activeSeatCode);
        localStorage.removeItem(ACTIVE_SEAT_KEY);
      } else {
        sessionStorage.setItem(ACTIVE_SEAT_KEY, activeSeatCode);
        localStorage.setItem(ACTIVE_SEAT_KEY, activeSeatCode);
      }
    } catch (_) {}

    siState = loadStateForSeat(activeSeatCode);
    tokens = tokenizeScript(siState.scriptText);
    const ta = document.getElementById("si-script-textarea");
    if (ta) {
      ta.value = siState.scriptText;
      updateScriptWordCounter();
    }
    writePortalDailyBridge();
    updateTopStampPill();
    renderHeroStage();
    renderPassageWordsDOM();
    renderSubTabBadges();
    updateDailyWarmupNudge();
    activeSubTab = siState.scriptText.trim() ? "read" : "edit";
    switchSubTab(activeSubTab);
    tryPullCloudProfileIfAuthenticated();
  }

  async function tryPullCloudProfileIfAuthenticated() {
    if (!activeSeatCode) return;
    const br = detectPortalBridge();
    if (!br || br.seat !== activeSeatCode || !br.sessionToken) return;
    try {
      const resp = await fetch(getBackendApiUrl(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "self_intro_profile_load",
          seatCode: activeSeatCode,
          sessionToken: br.sessionToken
        })
      });
      const data = await resp.json();
      if (!data || !data.ok || !data.found) return;
      let changed = false;
      if (!siState.scriptText.trim() && data.scriptText && data.scriptText.trim()) {
        siState.scriptText = data.scriptText.trim();
        tokens = tokenizeScript(siState.scriptText);
        const ta = document.getElementById("si-script-textarea");
        if (ta) { ta.value = siState.scriptText; updateScriptWordCounter(); }
        changed = true;
      }
      if (data.stampsByDate && typeof data.stampsByDate === "object") {
        Object.keys(data.stampsByDate).forEach((d) => {
          if (!siState.stampsByDate[d]) {
            siState.stampsByDate[d] = data.stampsByDate[d];
            changed = true;
          }
        });
      }
      if (typeof data.totalReads === "number" && data.totalReads > (siState.totalReads || 0)) {
        siState.totalReads = data.totalReads;
        changed = true;
      }
      if (changed) {
        saveState();
        renderHeroStage();
        renderPassageWordsDOM();
        renderSubTabBadges();
        if (activeSubTab === "edit" && siState.scriptText.trim()) switchSubTab("read");
      }
    } catch (_) {}
  }

  function loadOutbox() {
    try { return JSON.parse(localStorage.getItem(OUTBOX_KEY) || "[]") || []; }
    catch (_) { return []; }
  }
  function saveOutbox(arr) {
    try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(arr.slice(-80))); } catch (_) {}
    const cnt = document.getElementById("si-outbox-cnt");
    if (cnt) cnt.textContent = arr.length;
  }

  function appendDeviceTeacherLog(payload) {
    try {
      const list = JSON.parse(localStorage.getItem(DEVICE_LOG_KEY) || "[]") || [];
      list.push(Object.assign({ recordedLocalAt: new Date().toLocaleString("en-GB", { hour12: false }) }, payload));
      localStorage.setItem(DEVICE_LOG_KEY, JSON.stringify(list.slice(-250)));
    } catch (_) {}
  }

  async function pushSelfIntroBackendLog(ev) {
    if (!activeSeatCode) return;
    const payload = {
      action: "self_intro_log",
      seatCode: activeSeatCode,
      date: ev.date || getTodayHkt(),
      eventType: ev.eventType || "passage_read",
      accuracyPct: ev.accuracyPct || 0,
      greenCount: ev.greenCount || 0,
      redCount: ev.redCount || 0,
      totalWords: ev.totalWords || tokens.length || 0,
      durationSec: ev.durationSec || 0,
      stampEarned: Boolean(ev.stampEarned),
      redWordsList: ev.redWordsList || [],
      engineUsed: ev.engineUsed || "web-speech",
      scriptText: siState.scriptText || "",
      stampsByDate: siState.stampsByDate || {},
      redWords: siState.redWords || [],
      totalReads: siState.totalReads || 0,
      selectedCompanion: siState.selectedCompanion || "clover"
    };

    appendDeviceTeacherLog(payload);
    const lbl = document.getElementById("si-sync-status-lbl");
    if (lbl) {
      lbl.style.color = "#047857";
      lbl.textContent = "☁️ Syncing to Mr Cheung’s Sheet…";
    }

    try {
      const resp = await fetch(getBackendApiUrl(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (data && data.ok) {
        if (lbl) {
          lbl.style.color = "#15803D";
          lbl.textContent = `☁️ Saved (${activeSeatCode} · 💮 ${data.totalStamps} Stamp${data.totalStamps === 1 ? "" : "s"})`;
        }
        return true;
      }
      throw new Error((data && data.error) || "pending_deploy");
    } catch (_) {
      const q = loadOutbox();
      q.push(payload);
      saveOutbox(q);
      if (lbl) {
        lbl.style.color = "#B45309";
        lbl.textContent = `📦 Saved on device & queued for Cloud Sync (${activeSeatCode})`;
      }
      return false;
    }
  }

  async function flushSelfIntroOutbox(showAlert) {
    const q = loadOutbox();
    saveOutbox(q);
    if (!q.length) {
      if (showAlert) alert("0 queued Self-Intro logs waiting on this device.");
      return;
    }
    const remain = [];
    let sent = 0;
    for (let i = 0; i < q.length; i++) {
      try {
        const resp = await fetch(getBackendApiUrl(), {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(q[i])
        });
        const data = await resp.json();
        if (data && data.ok) sent++;
        else remain.push(q[i]);
      } catch (_) {
        remain.push(q[i]);
      }
    }
    saveOutbox(remain);
    if (showAlert) alert(`Synced ${sent} Self-Intro record(s) to Google Sheet. Remaining in queue: ${remain.length}.`);
  }

  function updateDailyWarmupNudge() {
    let banner = document.getElementById("si-daily-warmup-nudge");
    const appShell = document.querySelector(".app-shell") || document.body;
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "si-daily-warmup-nudge";
      banner.style.cssText = "display:none;background:linear-gradient(135deg,#ECFDF5 0%,#FEF9C3 100%);border:2px solid #22C55E;border-radius:16px;padding:9px 14px;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;box-shadow:0 4px 12px rgba(21,128,61,0.10)";
      const deckEl = document.getElementById("deck-view");
      if (deckEl && deckEl.parentNode) {
        deckEl.parentNode.insertBefore(banner, deckEl);
      } else {
        appShell.appendChild(banner);
      }
    }

    const doneToday = hasPractisedSelfIntroToday();
    const inSelfIntro = typeof window.gameMode === "string" ? window.gameMode === "selfintro" : true;
    if (!doneToday && !inSelfIntro) {
      banner.style.display = "flex";
      banner.innerHTML =
        `<div style="display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:900;color:#065F46">` +
          `<img src="penguins/clover.png" alt="" width="32" height="32" style="object-fit:contain">` +
          `<span>🍀 Daily Speaking Habit: Read your <strong>Self-Introduction</strong> aloud once first today to collect your 💮 Daily Stamp!</span>` +
        `</div>` +
        `<button type="button" class="koupen-mini-btn" style="background:#16A34A;color:#fff;border-color:#15803D" onclick="switchGameMode('selfintro')">🎙️ Read My Self-Intro First →</button>`;
    } else {
      banner.style.display = "none";
    }
  }

  function mountStudentSyncBarAndTeacherModal() {
    const siView = document.getElementById("selfintro-view");
    const subtabs = siView ? siView.querySelector(".si-subtabs") : null;
    if (siView && !document.getElementById("si-student-sync-bar")) {
      const bar = document.createElement("div");
      bar.id = "si-student-sync-bar";
      bar.style.cssText = "background:#F0FDF4;border:2px solid #86EFAC;border-radius:16px;padding:9px 13px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px";

      let noOpts = `<option value="">-- Seat No. --</option>`;
      for (let i = 1; i <= 36; i++) {
        const c = String(i).padStart(2, "0");
        noOpts += `<option value="${c}">${c}</option>`;
      }

      bar.innerHTML =
        `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">` +
          `<span style="font-size:12.5px;font-weight:900;color:#065F46">🎒 Student Seat:</span>` +
          `<select id="si-seat-cls" style="font-family:inherit;font-weight:900;font-size:13px;padding:5px 8px;border-radius:10px;border:1.8px solid #4ADE80;background:#fff;color:#14532D">` +
            `<option value="6D">6D</option><option value="6A">6A</option><option value="6B">6B</option><option value="6C">6C</option><option value="6E">6E</option>` +
          `</select>` +
          `<select id="si-seat-no" style="font-family:inherit;font-weight:900;font-size:13px;padding:5px 8px;border-radius:10px;border:1.8px solid #4ADE80;background:#fff;color:#14532D">${noOpts}</select>` +
          `<span id="si-sync-status-lbl" style="font-size:12px;font-weight:800;color:#15803D"></span>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">` +
          `<button type="button" class="koupen-mini-btn" id="si-shared-switch-btn" title="Clear seat for the next classmate on a shared school iPad">🔄 Shared iPad Switch</button>` +
          `<button type="button" class="koupen-mini-btn" id="si-open-teacher-btn" style="background:#14532D;color:#FEF08A;border-color:#14532D">👨‍🏫 Teacher Data</button>` +
        `</div>`;

      if (subtabs) siView.insertBefore(bar, subtabs);
      else siView.insertBefore(bar, siView.firstChild);

      const clsSel = document.getElementById("si-seat-cls");
      const noSel = document.getElementById("si-seat-no");
      if (activeSeatCode && /^6[A-E][0-9]{2}$/.test(activeSeatCode)) {
        clsSel.value = activeSeatCode.slice(0, 2);
        noSel.value = activeSeatCode.slice(2, 4);
        document.getElementById("si-sync-status-lbl").textContent =
          hasPractisedSelfIntroToday()
            ? `✅ ${activeSeatCode} · Today’s Self-Intro Read!`
            : `🍀 ${activeSeatCode} · Ready for today’s Self-Intro!`;
      } else {
        document.getElementById("si-sync-status-lbl").textContent = "👈 Choose your Class & Seat No. to record stamps";
      }

      const onSeatChange = () => {
        const c = clsSel.value;
        const n = noSel.value;
        const nextCode = n ? (c + n) : "";
        switchActiveSeat(nextCode, false);
        const lbl = document.getElementById("si-sync-status-lbl");
        if (lbl) {
          lbl.style.color = "#15803D";
          lbl.textContent = nextCode
            ? (hasPractisedSelfIntroToday() ? `✅ ${nextCode} · Today’s Self-Intro Read!` : `🍀 ${nextCode} · Ready for today’s Self-Intro!`)
            : "👈 Choose your Class & Seat No. to record stamps";
        }
      };
      clsSel.addEventListener("change", onSeatChange);
      noSel.addEventListener("change", onSeatChange);

      document.getElementById("si-shared-switch-btn").onclick = () => {
        clsSel.value = "6D";
        noSel.value = "";
        switchActiveSeat("", true);
        const lbl = document.getElementById("si-sync-status-lbl");
        if (lbl) {
          lbl.style.color = "#047857";
          lbl.textContent = "🔄 Cleared! Next student: choose your Class & Seat No.";
        }
      };
      document.getElementById("si-open-teacher-btn").onclick = openSiTeacherModal;
    }

    // Wrap global switchGameMode once so nudge banner updates when switching to Star Cards / Sky Blaster
    if (typeof window.switchGameMode === "function" && !window.__siWrappedSwitchMode) {
      window.__siWrappedSwitchMode = true;
      const origSwitch = window.switchGameMode;
      window.switchGameMode = function (m) {
        window.gameMode = m;
        origSwitch(m);
        updateDailyWarmupNudge();
      };
    }

    if (!document.getElementById("si-teacher-modal")) {
      const modal = document.createElement("div");
      modal.id = "si-teacher-modal";
      modal.style.cssText = "display:none;position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.62);backdrop-filter:blur(4px);padding:16px;overflow-y:auto;align-items:flex-start;justify-content:center";
      modal.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
      modal.innerHTML =
        `<div style="background:#fff;border:2.5px solid #14532D;border-radius:20px;max-width:1020px;width:100%;padding:18px 20px;margin:18px auto;box-shadow:0 20px 48px rgba(0,0,0,0.3)">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">` +
            `<div>` +
              `<div style="font-size:11.5px;font-weight:900;color:#15803D;text-transform:uppercase">Positive Penguin Backend · Mr Cheung</div>` +
              `<h2 style="margin:2px 0 0;font-size:20px;color:#14532D">👨‍🏫 Daily Self-Introduction Class Progress &amp; Red-Word Analytics</h2>` +
            `</div>` +
            `<button type="button" class="koupen-mini-btn" onclick="document.getElementById('si-teacher-modal').style.display='none'">✕ Close</button>` +
          `</div>` +
          `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;border-bottom:1.5px solid #E2E8F0;padding-bottom:10px">` +
            `<button type="button" class="koupen-mini-btn" id="sitab-btn-cloud" style="background:#14532D;color:#FEF08A" onclick="window.__siSwitchTeacherTab('cloud')">☁️ Live Google Sheet Data</button>` +
            `<button type="button" class="koupen-mini-btn" id="sitab-btn-device" onclick="window.__siSwitchTeacherTab('device')">📱 This-Device Practice Log</button>` +
            `<button type="button" class="koupen-mini-btn" id="sitab-btn-cfg" onclick="window.__siSwitchTeacherTab('cfg')">⚙️ Sheet API Setup</button>` +
          `</div>` +
          `<div id="sitab-cloud">` +
            `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#F0FDF4;padding:10px 12px;border-radius:12px;border:1.5px solid #BBF7D0;margin-bottom:10px">` +
              `<label style="font-weight:900;font-size:13px;color:#14532D">Teacher PIN:</label>` +
              `<input type="password" id="si-teacher-pin" placeholder="Enter Teacher PIN" style="font-family:inherit;font-weight:800;padding:6px 10px;border-radius:9px;border:1.5px solid #86EFAC;width:155px">` +
              `<button type="button" class="koupen-mini-btn" style="background:#16A34A;color:#fff" id="si-load-cloud-btn">🔄 Load Live Class Data</button>` +
              `<button type="button" class="koupen-mini-btn" id="si-export-cloud-csv" style="display:none">⬇ Export Excel CSV</button>` +
              `<button type="button" class="koupen-mini-btn" id="si-flush-outbox-btn">☁️ Sync Queued Logs (<span id="si-outbox-cnt">0</span>)</button>` +
            `</div>` +
            `<div id="si-cloud-msg" style="font-size:13px;font-weight:800;color:#475569;margin-bottom:10px">Enter your Teacher PIN and click Load Live Class Data to view 6D01–6D35 daily reading check-off, pronunciation accuracy, stamps, and tricky red words.</div>` +
            `<div id="si-cloud-host"></div>` +
          `</div>` +
          `<div id="sitab-device" style="display:none">` +
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">` +
              `<span style="font-size:13px;font-weight:800;color:#334155">All Self-Intro reads recorded on this iPad / browser:</span>` +
              `<button type="button" class="koupen-mini-btn" id="si-export-device-csv">⬇ Export Device CSV</button>` +
            `</div>` +
            `<div id="si-device-host"></div>` +
          `</div>` +
          `<div id="sitab-cfg" style="display:none">` +
            `<div style="background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.55">` +
              `<strong>Google Sheet Web App Collector URL:</strong>` +
              `<p style="margin:4px 0 8px;color:#475569">Pre-wired to your Rotation Google Sheet Web App. Once updated with v3.1 (or standalone <code>P6_SelfIntro_Backend_Collector.gs</code>), all reads auto-populate tabs <strong><code>SelfIntro_Summary</code></strong>, <strong><code>SelfIntro_Logs</code></strong> &amp; <strong><code>SelfIntro_Profiles</code></strong>!</p>` +
              `<input type="url" id="si-cfg-url" style="width:100%;padding:7px 10px;border-radius:9px;border:1.5px solid #94A3B8;font-size:12.5px">` +
              `<div style="margin-top:8px;display:flex;gap:8px">` +
                `<button type="button" class="koupen-mini-btn" style="background:#16A34A;color:#fff" id="si-save-cfg-url">💾 Save Sheet URL</button>` +
              `</div>` +
            `</div>` +
          `</div>` +
        `</div>`;
      document.body.appendChild(modal);

      document.getElementById("si-load-cloud-btn").onclick = loadSiCloudTeacherData;
      document.getElementById("si-teacher-pin").addEventListener("keydown", (e) => { if (e.key === "Enter") loadSiCloudTeacherData(); });
      document.getElementById("si-export-cloud-csv").onclick = exportSiCloudCsv;
      document.getElementById("si-flush-outbox-btn").onclick = () => flushSelfIntroOutbox(true);
      document.getElementById("si-export-device-csv").onclick = exportSiDeviceCsv;
      document.getElementById("si-save-cfg-url").onclick = () => {
        const v = (document.getElementById("si-cfg-url").value || "").trim();
        try {
          if (v) localStorage.setItem(BACKEND_URL_KEY, v);
          else localStorage.removeItem(BACKEND_URL_KEY);
        } catch (_) {}
        alert("Saved Self-Intro Backend Google Sheet URL!");
      };
    }

    writePortalDailyBridge();
  }

  window.__siSwitchTeacherTab = function (tab) {
    ["cloud", "device", "cfg"].forEach((t) => {
      const pane = document.getElementById("sitab-" + t);
      const btn = document.getElementById("sitab-btn-" + t);
      if (pane) pane.style.display = t === tab ? "block" : "none";
      if (btn) {
        btn.style.background = t === tab ? "#14532D" : "";
        btn.style.color = t === tab ? "#FEF08A" : "";
      }
    });
    if (tab === "device") renderSiDeviceTable();
  };

  function openSiTeacherModal() {
    const m = document.getElementById("si-teacher-modal");
    if (!m) return;
    document.getElementById("si-cfg-url").value = getBackendApiUrl();
    saveOutbox(loadOutbox());
    renderSiDeviceTable();
    m.style.display = "flex";
  }

  async function loadSiCloudTeacherData() {
    const pin = (document.getElementById("si-teacher-pin").value || "").trim();
    const msg = document.getElementById("si-cloud-msg");
    const host = document.getElementById("si-cloud-host");
    if (!pin) {
      msg.style.color = "#B91C1C";
      msg.textContent = "Please enter your Teacher PIN first.";
      return;
    }
    msg.style.color = "#15803D";
    msg.textContent = "Loading live Self-Introduction class data from Google Sheets…";
    try {
      const resp = await fetch(getBackendApiUrl(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "self_intro_teacher", pin })
      });
      const data = await resp.json();
      if (!data || !data.ok) {
        msg.style.color = "#B91C1C";
        msg.textContent = (data && data.error === "bad_action")
          ? "⚠️ Your Google Sheet Web App is still on v3.0. Paste the updated DailyReading_AppsScript_v3.gs and click Deploy -> Manage deployments -> Edit -> New version to activate live Self-Intro tabs!"
          : ((data && data.message) || "Failed to load data.");
        return;
      }
      lastTeacherPayload = data;
      document.getElementById("si-export-cloud-csv").style.display = "inline-flex";
      msg.style.color = "#15803D";
      msg.textContent = `✓ Live Sheet Synced (${data.refreshedAt}) · Today: ${data.today}`;

      const redChips = (data.topRedWords || []).length
        ? data.topRedWords.map((r) => `<span style="background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:900">🔴 ${esc(r.word)} (${r.count})</span>`).join(" ")
        : `<span style="color:#64748B;font-size:12.5px;font-weight:700">No active red words yet</span>`;

      const rows = (data.students || []).map((s) => {
        const badge = s.stampedToday
          ? `<span style="color:#15803D;font-weight:900">STAMPED 💮</span>`
          : s.practisedToday
            ? `<span style="color:#0284C7;font-weight:900">READ ✓</span>`
            : `<span style="color:#DC2626;font-weight:800">NOT YET</span>`;
        return `<tr>` +
          `<td><strong>${esc(s.seatCode)}</strong></td>` +
          `<td>${esc(s.name || "-")}</td>` +
          `<td>${badge}</td>` +
          `<td><strong>${s.practisedToday ? s.todayBestAcc + "%" : "-"}</strong></td>` +
          `<td>💮 ${s.totalStamps}</td>` +
          `<td>🔥 ${s.streakDays}</td>` +
          `<td>${s.totalReads}</td>` +
          `<td style="max-width:190px;overflow:hidden;text-overflow:ellipsis;color:#B91C1C;font-weight:700">${esc(s.redWords || "-")}</td>` +
          `<td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;color:#475569">${esc(s.scriptPreview || "-")}</td>` +
        `</tr>`;
      }).join("");

      host.innerHTML =
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px">` +
          `<div style="background:#F0FDF4;border:1.5px solid #86EFAC;border-radius:12px;padding:10px 12px"><div style="font-size:11px;font-weight:900;color:#15803D">6D PRACTISED TODAY</div><div style="font-size:22px;font-weight:900;color:#14532D">${data.doneToday6D} / ${data.total6D}</div></div>` +
          `<div style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:12px;padding:10px 12px"><div style="font-size:11px;font-weight:900;color:#B91C1C">MISSING TODAY</div><div style="font-size:22px;font-weight:900;color:#991B1B">${(data.missingToday6D || []).length}</div></div>` +
          `<div style="background:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:12px;padding:10px 12px"><div style="font-size:11px;font-weight:900;color:#1D4ED8">TODAY AVG ACCURACY</div><div style="font-size:22px;font-weight:900;color:#1E3A8A">${data.avgAccToday}%</div></div>` +
        `</div>` +
        `<div style="margin-bottom:12px"><div style="font-size:12.5px;font-weight:900;color:#14532D;margin-bottom:5px">🎯 Top Words Needing Practice Across Class (Red Words):</div><div style="display:flex;flex-wrap:wrap;gap:6px">${redChips}</div></div>` +
        `<div style="overflow-x:auto;max-height:360px;border:1.5px solid #E2E8F0;border-radius:12px">` +
          `<table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left;white-space:nowrap">` +
            `<thead style="background:#F1F5F9;position:sticky;top:0"><tr><th style="padding:7px 9px">Seat</th><th style="padding:7px 9px">Name</th><th style="padding:7px 9px">Today</th><th style="padding:7px 9px">Best %</th><th style="padding:7px 9px">Stamps</th><th style="padding:7px 9px">Streak</th><th style="padding:7px 9px">Reads</th><th style="padding:7px 9px">Red Words</th><th style="padding:7px 9px">Script Preview</th></tr></thead>` +
            `<tbody>${rows}</tbody>` +
          `</table>` +
        `</div>`;
    } catch (err) {
      msg.style.color = "#B91C1C";
      msg.textContent = "Network error: " + err.message;
    }
  }

  function renderSiDeviceTable() {
    const host = document.getElementById("si-device-host");
    if (!host) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem(DEVICE_LOG_KEY) || "[]") || []; } catch (_) {}
    if (!list.length) {
      host.innerHTML = `<div style="padding:12px;background:#F8FAFC;border-radius:10px;color:#64748B;font-weight:700;font-size:13px">No Self-Introduction reads logged on this device yet.</div>`;
      return;
    }
    const rows = list.slice().reverse().map((r) =>
      `<tr>` +
        `<td style="padding:6px 8px">${esc(r.recordedLocalAt || r.date)}</td>` +
        `<td style="padding:6px 8px"><strong>${esc(r.seatCode)}</strong></td>` +
        `<td style="padding:6px 8px">${esc(r.eventType)}</td>` +
        `<td style="padding:6px 8px"><strong>${r.accuracyPct}%</strong> (${r.greenCount}/${r.totalWords})</td>` +
        `<td style="padding:6px 8px">${r.stampEarned ? "💮 Yes" : "-"}</td>` +
        `<td style="padding:6px 8px;color:#B91C1C">${esc((r.redWordsList || []).join(", "))}</td>` +
      `</tr>`
    ).join("");
    host.innerHTML = `<div style="overflow-x:auto;max-height:340px;border:1.5px solid #E2E8F0;border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left;white-space:nowrap"><thead style="background:#F1F5F9"><tr><th style="padding:6px 8px">Time</th><th style="padding:6px 8px">Seat</th><th style="padding:6px 8px">Event</th><th style="padding:6px 8px">Accuracy</th><th style="padding:6px 8px">Stamp</th><th style="padding:6px 8px">Red Words</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function downloadSiCsv(filename, csvText) {
    const blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  function exportSiCloudCsv() {
    if (!lastTeacherPayload) return;
    const lines = ["SeatCode,Name,PractisedToday,StampedToday,TodayBestAccPct,TotalStamps,StreakDays,TotalReads,ActiveRedWords,ScriptWords,ScriptPreview"];
    (lastTeacherPayload.students || []).forEach((s) => {
      lines.push([
        s.seatCode,
        `"${String(s.name || "").replace(/"/g, '""')}"`,
        s.practisedToday ? "YES" : "NO",
        s.stampedToday ? "YES" : "NO",
        s.todayBestAcc,
        s.totalStamps,
        s.streakDays,
        s.totalReads,
        `"${String(s.redWords || "").replace(/"/g, '""')}"`,
        s.scriptWordCount,
        `"${String(s.scriptPreview || "").replace(/"/g, '""')}"`
      ].join(","));
    });
    downloadSiCsv(`P6_SelfIntro_Class_Progress_${lastTeacherPayload.today}.csv`, lines.join("\r\n"));
  }

  function exportSiDeviceCsv() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(DEVICE_LOG_KEY) || "[]") || []; } catch (_) {}
    if (!list.length) { alert("No device logs yet."); return; }
    const lines = ["Time,SeatCode,EventType,AccuracyPct,GreenCount,RedCount,TotalWords,DurationSec,StampEarned,RedWords"];
    list.forEach((r) => {
      lines.push([
        `"${r.recordedLocalAt || r.date}"`,
        r.seatCode,
        r.eventType,
        r.accuracyPct,
        r.greenCount,
        r.redCount,
        r.totalWords,
        r.durationSec,
        r.stampEarned ? "YES" : "NO",
        `"${String((r.redWordsList || []).join(", ")).replace(/"/g, '""')}"`
      ].join(","));
    });
    downloadSiCsv("P6_SelfIntro_Device_Logs.csv", lines.join("\r\n"));
  }
})();

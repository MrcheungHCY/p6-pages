/* Vocab-Pop! Costumed Usagi & Shisa + 5-Question Golden Unlocks + 11-Game All-Clear Super Magical Rainbow Halo */
(function () {
  const INK = "#1b1d4d";
  const COLORS = ["#ffd23f", "#ff7ab6", "#3b6bff", "#3fdcb0", "#a77bff", "#ff922b"];
  const QUEST_KEY = "hcy_p6_quest_v1";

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

  // Official 11 Portal Games required for Ultimate Mythic Unlock ("玩曬所有遊戲，過關先可以")
  const ALL_GAMES = [
    { id: "objection_court",  slug: "objection-court",                    title: "⚖️ OBJECTION! Grammar Court",   rule: "Win Acquittal (≥75 Trust)", url: "games/objection-court/" },
    { id: "star_card",        slug: "star-card-u1-u5",                    title: "✈️ Starlight Voice Arcade",     rule: "Clear Deck or K.O. Boss",   url: "games/star-card-u1-u5/" },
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

  // Localhost-only deterministic QA preview hook (never active on public GitHub Pages)
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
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
    // Auto-credit existing saves on same origin if student already passed Vocab Pop or U5 CCTV earlier!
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
      idle: () => spriteUrl("usagi_idle.png"), happy: () => spriteUrl("usagi_happy.png"),
      goldIdle: () => spriteUrl("usagi_gold_idle.png"), goldHappy: () => spriteUrl("usagi_gold_happy.png"),
      w: 74, h: 102, hatRatio: 0.69, hatTilt: 11, hatDx: 7, neckRatio: 0.25, handX: 0.42, handY: 0.26,
      pajamaCol: "#a9e34b", aura: "#fff0a8", bubbleBg: "#ffd23f",
      cheers: ["YAHA!!", "UNA!!", "HA-HA!", "URA!!", "POP!!"]
    },
    shisa: {
      name: "Shisa",
      idle: () => spriteUrl("shisa_idle.png"), happy: () => spriteUrl("shisa_happy.png"),
      w: 84, h: 84, hatRatio: 0.90, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.40, handY: 0.27,
      pajamaCol: "#ffa94d", aura: "#ffd8a8", bubbleBg: "#ffd8a8",
      cheers: ["SUPER!!", "SHINE!!", "IRASSHAI!", "GREAT!", "YES!!"]
    },
    chii: {
      name: "Chiikawa",
      idle: () => spriteUrl("chii_idle.png"), happy: () => spriteUrl("chii_happy.png"),
      w: 62, h: 70, hatRatio: 0.91, hatTilt: -4, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#faa2c1", aura: "#ffd6e8", bubbleBg: "#ffd6e8",
      cheers: ["WAA~!", "YAY!!", "NICE!", "CUTE!"]
    },
    hachi: {
      name: "Hachiware",
      idle: () => spriteUrl("hachi_idle.png"), happy: () => spriteUrl("hachi_happy.png"),
      w: 62, h: 72, hatRatio: 0.87, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#74c0fc", aura: "#cfe4ff", bubbleBg: "#d0ebff",
      cheers: ["SPOT ON!", "AWESOME!", "WE DID IT!", "NICE!!"]
    },
    momonga: {
      name: "Momonga",
      idle: () => spriteUrl("momonga_idle.png"), happy: () => spriteUrl("momonga_happy.png"),
      w: 68, h: 70, hatRatio: 0.89, hatTilt: -5, hatDx: -2, neckRatio: 0.24, handX: 0.40, handY: 0.26,
      pajamaCol: "#d0bfff", aura: "#e6d8ff", bubbleBg: "#e5dbff",
      cheers: ["PRAISE ME!", "TA-DA!!", "SO GOOD!", "HEHE!"]
    },
    rakko: {
      name: "Rakko",
      idle: () => spriteUrl("rakko_idle.png"), happy: () => spriteUrl("rakko_happy.png"),
      w: 66, h: 72, hatRatio: 0.94, hatTilt: 0, hatDx: 0, neckRatio: 0.20, handX: 0.42, handY: 0.25,
      pajamaCol: "#ffd43b", aura: "#fff0c4", bubbleBg: "#ffec99",
      cheers: ["BRAVO!", "HEROIC!", "SHARP!", "STRONG!"]
    },
    kuri: {
      name: "Kurimanju",
      idle: () => spriteUrl("kuri_idle.png"), happy: () => spriteUrl("kuri_happy.png"),
      w: 62, h: 70, hatRatio: 0.94, hatTilt: 0, hatDx: 0, neckRatio: 0.24, handX: 0.42, handY: 0.26,
      pajamaCol: "#b2f2bb", aura: "#ffe7ba", bubbleBg: "#ffe8cc",
      cheers: ["HAA~!", "SOLID!", "GREAT!", "NICE!"]
    }
  };

  // 9 Standard Outfits + 4 Practice-Milestone Golden Outfits (5, 10, 15, 20 Qs) + 1 Ultimate All-11-Games Mythic Outfit!
  const COSTUME_LIST = [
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
    // Ultimate Mythic Reward: Requires Playing AND Passing ALL 11 Portal Games ("玩曬所有遊戲，過關先可以") -> Turns WHOLE Usagi 24K Solid Gold!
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
    if (c.needAllGames) {
      return `Pass ALL 11 Games (${clearedGamesCount()}/11 Passed)`;
    }
    return `Solve ${c.needQ} Practice Qs (${Math.min(solvedCount(), c.needQ)}/${c.needQ})`;
  }

  const GUEST_ROTATION = ["chii", "hachi", "momonga", "rakko", "kuri"];

  function pageDefaults() {
    const u = document.body.getAttribute("data-unit") || "";
    if (u === "u1") return { guest: "chii",    costume: "doctor" };
    if (u === "u2") return { guest: "hachi",   costume: "pajama" };
    if (u === "u3") return { guest: "rakko",   costume: "raincoat" };
    if (u === "u4") return { guest: "momonga", costume: "okinawa" };
    if (u === "u5") return { guest: "kuri",    costume: "detective" };
    if (u === "reading") return { guest: "kuri", costume: "detective" };
    if (u === "rel") return { guest: "hachi",  costume: "royal" };
    if (location.pathname.includes("/games")) return { guest: "momonga", costume: "magical" };
    return { guest: "chii", costume: "ramen" };
  }

  // Render Back-Layer Wings/Halos (behind sprite) AND Front-Layer Hats/Aprons/Wands (in front of sprite!)
  function renderBackCostumeSVG(costumeKey, cfg) {
    const sc = cfg.w / 78;
    const midY = -cfg.h * 0.45;
    const haloY = -cfg.h * (cfg.hatRatio + 0.14);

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
      // Animated 360° Spinning Rainbow Halo Ring + Golden-Rainbow Prism Angel Wings behind character!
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

  function renderCostumeSVG(costumeKey, cfg) {
    if (!costumeKey || costumeKey === "classic") return "";
    const sc = cfg.w / 78;
    const hy = -cfg.h * cfg.hatRatio;
    const hdx = cfg.hatDx || 0;
    const htilt = cfg.hatTilt || 0;
    const ny = -cfg.h * cfg.neckRatio;
    const px = cfg.w * cfg.handX;
    const py = -cfg.h * cfg.handY;
    const lx = -cfg.w * cfg.handX;

    const headWrap = (inner) => `<g transform="translate(${hdx.toFixed(1)} ${hy.toFixed(1)}) rotate(${htilt}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const neckWrap = (inner) => `<g transform="translate(0 ${ny.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const propWrap = (inner) => `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const leftPropWrap = (inner) => `<g transform="translate(${lx.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;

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

    // === ULTIMATE ALL-11-GAMES MYTHIC PRIZE: 24K SOLID GOLD USAGI + SUPER MAGICAL RAINBOW HALO ===
    if (costumeKey === "super_magical") {
      // Sleek prism bow-collar (leaving Usagi's gleaming 24K Solid Gold belly & body completely visible!) + twinkling 24K glints!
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
    setTimeout(() => b.remove(), 950);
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
      this.lift = 0; this.rot = 0; this.stretchX = 1; this.pose = "idle";
      this.sq = new Spring(1, 250, 11.2);
      this.lean = new Spring(0, 150, 12);
      this.animState = null; this.happyUntil = 0; this.sweatUntil = 0;
      this.root = svgEl("g", {}, svg);
      this.setSpecies(speciesKey);
    }

    setSpecies(speciesKey) {
      this.key = CAST[speciesKey] ? speciesKey : "chii";
      this.cfg = CAST[this.key];
      this.root.innerHTML = "";
      this.pose = "idle";

      this.shadow = svgEl("ellipse", {
        cx: 0, cy: 0, rx: this.cfg.w * 0.36, ry: 7, fill: INK, opacity: "0.17"
      }, this.root);

      this.bodyG = svgEl("g", {}, this.root);
      this.aura = svgEl("circle", {
        cx: 0, cy: -this.cfg.h * 0.45, r: Math.max(this.cfg.w, this.cfg.h) * 0.45,
        fill: this.cfg.aura, opacity: "0.52"
      }, this.bodyG);

      // Back costume layer (wings, spinning rainbow halo, capes!)
      this.backCostumeG = svgEl("g", { class: "vp-back-costume" }, this.bodyG);

      this.img = svgEl("image", {
        x: -this.cfg.w / 2, y: -this.cfg.h, width: this.cfg.w, height: this.cfg.h,
        preserveAspectRatio: "xMidYMax meet", href: this.cfg.idle()
      }, this.bodyG);

      // Front costume layer (hats, crowns, aprons, wands!)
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

    spriteHref(pose) {
      const use24k = this.costumeKey === "super_magical" && this.cfg.goldIdle;
      if (pose === "happy") return use24k ? this.cfg.goldHappy() : this.cfg.happy();
      return use24k ? this.cfg.goldIdle() : this.cfg.idle();
    }

    applyCostume(cKey) {
      this.costumeKey = cKey || "classic";
      if (this.img) this.img.setAttribute("href", this.spriteHref(this.pose));
      if (this.aura) {
        const is24k = this.costumeKey === "super_magical" && this.cfg.goldIdle;
        this.aura.setAttribute("fill", is24k ? "#ffd43b" : this.cfg.aura);
        this.aura.setAttribute("opacity", is24k ? "0.75" : "0.52");
      }
      if (this.backCostumeG) this.backCostumeG.innerHTML = renderBackCostumeSVG(this.costumeKey, this.cfg);
      if (this.costumeG) this.costumeG.innerHTML = renderCostumeSVG(this.costumeKey, this.cfg);
    }

    cheerLines() {
      const cMeta = COSTUME_LIST.find((c) => c.key === this.costumeKey);
      const extra = cMeta && cMeta.cheers ? cMeta.cheers : [];
      return this.cfg.cheers.concat(extra);
    }

    setPose(p) {
      if (this.pose !== p) {
        this.pose = p;
        this.img.setAttribute("href", this.spriteHref(p));
      }
      this.sparkles.setAttribute("opacity", p === "happy" ? "1" : "0");
    }

    triggerGesture(moveName, now) {
      const mv = moveName || pick(["spinjump", "doublehop", "starjump", "wiggle"]);
      this.setPose("happy");
      this.happyUntil = now + 1300;
      this.sweatUntil = 0;
      this.sq.value = 0.78;
      this.sq.kick(2.6);

      if (mv === "spinjump") this.animState = { kind: "hop", start: now, dur: 520, height: 34, spin: 360 };
      else if (mv === "starjump") this.animState = { kind: "starjump", start: now, dur: 460, height: 31 };
      else if (mv === "doublehop") this.animState = { kind: "doublehop", start: now, dur: 540, height: 25 };
      else this.animState = { kind: "wiggle", start: now, dur: 440 };
    }

    triggerSweat(now) {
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

  // Decorate all Game Cards on Hub / Games / Unit pages with live "✓ PASSED" or "🎯 PLAY & PASS" Stamp Pills!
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

  // Build Quest & Legendary Wardrobe Modal
  const modalBack = document.createElement("div");
  modalBack.className = "vp-modal-backdrop";
  modalBack.id = "vp-quest-modal";
  modalBack.innerHTML = `
    <div class="vp-modal-card" role="dialog" aria-label="Legendary Wardrobe & Game Quest">
      <div class="vp-modal-head">
        <h3>🏆 Usagi &amp; Shisa Legendary Wardrobe Quest</h3>
        <button type="button" class="vp-close-btn" id="vp-close-modal">✕ Close</button>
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
          Rule: You must <strong>play AND pass all 11 P.6 games</strong> (winning/passing threshold required!) to transform the <strong>entire Usagi into gleaming 24K Solid Gold</strong> with spinning 360° Rainbow Halo &amp; Prism Wings!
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
      questState.equippedCostume = meta.tier === "free" ? "" : meta.key;
      saveQuest(questState);
    }
    stages.forEach((st) => {
      st.setCostume(meta.key);
    });
    return true;
  }

  function renderQuestModal() {
    questState = loadQuest();
    const qCnt = solvedCount();
    const gCnt = clearedGamesCount();
    document.getElementById("vp-q-stat").textContent = `Correct Practice Qs: ${qCnt} / 20+`;
    document.getElementById("vp-g-stat").textContent = `Games Passed: ${gCnt} / ${ALL_GAMES.length}`;

    const activeKey = stages[0] ? stages[0].currentCostumeKey() : "";

    // Golden 5-Q / 10-Q / 15-Q cards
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
          renderQuestModal();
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
        renderQuestModal();
        modalBack.classList.remove("open");
      } else {
        showUnlockBanner(`🔒 Play &amp; pass all 11 games first! Currently <strong>${gCnt} / 11 Games Passed</strong>.`);
      }
    };
    mSlot.appendChild(mBtn);

    // 11 Game Stamp Cards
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

  // Record a newly solved unique practice question & check 5-question milestones!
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

  const defs = pageDefaults();

  document.querySelectorAll(".hero-mascots").forEach((box, idx) => {
    box.innerHTML = "";
    box.classList.add("vp-stage");
    const svg = svgEl("svg", { viewBox: "0 0 306 154" }, box);

    svgEl("rect", {
      x: "14", y: "118", width: "278", height: "22", rx: "11",
      fill: "#8ce99a", stroke: INK, "stroke-width": "2.8"
    }, svg);

    let guestIdx = Math.max(0, GUEST_ROTATION.indexOf(defs.guest));
    // Honour persisted Golden/Mythic outfit across pages, or auto-equip Super Magical when all 11 games are passed!
    let savedMeta = questState.equippedCostume ? COSTUME_LIST.find((c) => c.key === questState.equippedCostume) : null;
    let curCostKey = (savedMeta && isCostumeUnlocked(savedMeta))
      ? savedMeta.key
      : (allGamesCleared() ? "super_magical" : defs.costume);

    const usagi = new BuddyActor(svg, "usagi", curCostKey, 68, 129, idx * 3 + 1);
    const shisa = new BuddyActor(svg, "shisa", curCostKey, 158, 129, idx * 3 + 2);
    const guest = new BuddyActor(svg, GUEST_ROTATION[guestIdx], curCostKey, 242, 129, idx * 3 + 3);

    const ctrlBar = document.createElement("div");
    ctrlBar.className = "vp-stage-controls";

    const costBtn = document.createElement("button");
    costBtn.type = "button";
    costBtn.className = "vp-ctrl-btn outfit-btn";

    const questBtn = document.createElement("button");
    questBtn.type = "button";
    questBtn.className = "vp-ctrl-btn quest-btn";
    questBtn.title = "View 5-Question Golden Unlocks & 11-Game Mythic Progress!";

    const guestBtn = document.createElement("button");
    guestBtn.type = "button";
    guestBtn.className = "vp-ctrl-btn pal-btn";
    guestBtn.textContent = "↻ " + guest.cfg.name;

    ctrlBar.append(costBtn, questBtn, guestBtn);
    box.appendChild(ctrlBar);

    function setCostume(cKey) {
      const meta = COSTUME_LIST.find((c) => c.key === cKey) || COSTUME_LIST[0];
      curCostKey = meta.key;
      costBtn.textContent = meta.label;
      box.classList.toggle("mythic-glow", curCostKey === "super_magical");
      // Also turn top-navbar Usagi icon 24K Solid Gold when Ultimate Prize is worn!
      document.querySelectorAll('.brand-pop-duo img:first-child').forEach((navImg) => {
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

    // Initialize label without double popup
    const initMeta = COSTUME_LIST.find((c) => c.key === curCostKey) || COSTUME_LIST[0];
    costBtn.textContent = initMeta.label;
    box.classList.toggle("mythic-glow", curCostKey === "super_magical");
    if (curCostKey === "super_magical") {
      document.querySelectorAll('.brand-pop-duo img:first-child').forEach((navImg) => {
        navImg.setAttribute("src", CAST.usagi.goldIdle());
      });
    }

    costBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      questState = loadQuest();
      // Cycle ONLY through unlocked costumes; persist Golden/Mythic selection across pages!
      const unlockedList = COSTUME_LIST.filter((c) => isCostumeUnlocked(c));
      const curPos = unlockedList.findIndex((c) => c.key === curCostKey);
      const nextMeta = unlockedList[(curPos + 1) % unlockedList.length];
      questState.equippedCostume = nextMeta.tier === "free" ? "" : nextMeta.key;
      saveQuest(questState);
      setCostume(nextMeta.key);
      playPopChord("big");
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
      guest.triggerGesture("spinjump", now);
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
      lead.triggerGesture(pick(["spinjump", "starjump", "doublehop"]), now);
      stObj.actors.forEach((other, oi) => {
        if (oi !== pickedIdx) setTimeout(() => other.triggerGesture(pick(["wiggle", "doublehop"]), performance.now()), 95);
      });

      const bx = r.left + r.width * [0.22, 0.52, 0.80][pickedIdx];
      showPopBubble(bx, r.top + 14, pick(lead.cheerLines()), lead.cfg.bubbleBg);
      spawnStarBurst(e.clientX || bx, e.clientY || (r.top + 66), 16);
      playPopChord("big");
    });
  });

  refreshQuestButtons();
  // If student just returned from passing the 11th game, celebrate Ultimate Super Magical Unlock!
  if (allGamesCleared() && (questState.pendingMythicCelebration || !questState.mythicAutoEquipped)) {
    questState.pendingMythicCelebration = false;
    questState.mythicAutoEquipped = true;
    questState.equippedCostume = "super_magical";
    saveQuest(questState);
    setTimeout(() => {
      equipCostumeAcrossStages("super_magical", true);
      showUnlockBanner("🌈🏆 ALL 11 / 11 GAMES PASSED! Ultimate Mythic Costume <strong>Super Magical Gold Rainbow Halo</strong> Unlocked &amp; Equipped!");
    }, 380);
  }
  window.addEventListener("focus", () => {
    questState = loadQuest();
    refreshQuestButtons();
    if (allGamesCleared() && (questState.pendingMythicCelebration || !questState.mythicAutoEquipped)) {
      questState.pendingMythicCelebration = false;
      questState.mythicAutoEquipped = true;
      questState.equippedCostume = "super_magical";
      saveQuest(questState);
      equipCostumeAcrossStages("super_magical", true);
      showUnlockBanner("🌈🏆 ALL 11 / 11 GAMES PASSED! Ultimate Mythic Costume <strong>Super Magical Gold Rainbow Halo</strong> Unlocked &amp; Equipped!");
    }
  });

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
        st.usagi.triggerGesture("spinjump", now);
        st.shisa.triggerGesture("starjump", now);
        st.guest.triggerGesture("doublehop", now);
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
      st.usagi.triggerGesture(big ? "spinjump" : "doublehop", now);
      st.shisa.triggerGesture(big ? "starjump" : "wiggle", now);
      st.guest.triggerGesture("doublehop", now);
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

  // Track unique solved practice items (including multi-blank Cloze inputs & feedback boxes!)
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

      // Also check any newly-marked .cloze-input.ok blanks on the page so each of the 6 cloze blanks counts!
      document.querySelectorAll(".cloze-input.ok").forEach((inp) => {
        recordPracticeSolved(`${pageKey}_cloze_${inp.id}`);
      });

      if (fb.classList.contains("ok")) {
        celebrateAll(lastClickedBtn || fb, "SPOT ON!", true);
        playPopChord("big");
        // For dynamic sorters (#ext-fb, #ps-fb), include the word pill text so each distinct sorter word counts once!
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

  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    for (const st of stages) {
      if (now > st.nextIdleAt) {
        st.nextIdleAt = now + 3500 + Math.random() * 2200;
        const roll = Math.random();
        const who = roll < 0.42 ? st.usagi : roll < 0.82 ? st.shisa : st.guest;
        if (!who.animState) who.triggerGesture(pick(["wiggle", "doublehop"]), now);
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

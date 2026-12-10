/* Vocab-Pop! Costumed Usagi & Shisa Main Leads + Supporting Chiikawa Friends Engine */
(function () {
  const INK = "#1b1d4d";
  const COLORS = ["#ffd23f", "#ff7ab6", "#3b6bff", "#3fdcb0", "#a77bff", "#ff922b"];

  const INLINE = window.__VP_INLINE_SPRITES || null;
  function detectAssetPrefix() {
    const sc = document.querySelector('script[src*="usagi-shisa-pop.js"]');
    if (sc) return sc.getAttribute("src").replace(/assets\/js\/usagi-shisa-pop\.js.*$/, "assets/chiikawa/");
    const img = document.querySelector('img[src*="assets/chiikawa/"]');
    if (img) return img.getAttribute("src").replace(/assets\/chiikawa\/[^/]+$/, "assets/chiikawa/");
    return "assets/chiikawa/";
  }
  const PREFIX = detectAssetPrefix();
  const spriteUrl = (file) => (INLINE && INLINE[file] ? INLINE[file] : PREFIX + file);

  // Exact per-character pixel landmarks measured from sprite alpha silhouettes:
  // hatRatio = height up from feet (0..1) where hats/headbands nestle cleanly above brows & between ears!
  // neckRatio = height up from feet for aprons, collars, bow-ties & stethoscopes
  // handXRatio / handYRatio = viewer-right paw anchor for handheld props (ramen bowl, magnifying glass, star wand, umbrella)
  const CAST = {
    usagi: {
      name: "Usagi",
      idle: () => spriteUrl("usagi_idle.png"),
      happy: () => spriteUrl("usagi_happy.png"),
      w: 74, h: 102,
      hatRatio: 0.69, hatTilt: 11, hatDx: 7, // Tilted jauntily at ear-base so Usagi's tall bunny ears poke straight up!
      neckRatio: 0.25,
      handX: 0.42, handY: 0.26,
      pajamaCol: "#a9e34b",
      aura: "#fff0a8",
      bubbleBg: "#ffd23f",
      cheers: ["YAHA!!", "UNA!!", "HA-HA!", "URA!!", "POP!!"]
    },
    shisa: {
      name: "Shisa",
      idle: () => spriteUrl("shisa_idle.png"),
      happy: () => spriteUrl("shisa_happy.png"),
      w: 84, h: 84,
      hatRatio: 0.90, hatTilt: 0, hatDx: 0, // Above Shisa's iconic orange curly brows!
      neckRatio: 0.24,
      handX: 0.40, handY: 0.27,
      pajamaCol: "#ffa94d",
      aura: "#ffd8a8",
      bubbleBg: "#ffd8a8",
      cheers: ["SUPER!!", "SHINE!!", "IRASSHAI!", "GREAT!", "YES!!"]
    },
    chii: {
      name: "Chiikawa",
      idle: () => spriteUrl("chii_idle.png"),
      happy: () => spriteUrl("chii_happy.png"),
      w: 62, h: 70,
      hatRatio: 0.91, hatTilt: -4, hatDx: 0,
      neckRatio: 0.24,
      handX: 0.42, handY: 0.26,
      pajamaCol: "#faa2c1",
      aura: "#ffd6e8",
      bubbleBg: "#ffd6e8",
      cheers: ["WAA~!", "YAY!!", "NICE!", "CUTE!"]
    },
    hachi: {
      name: "Hachiware",
      idle: () => spriteUrl("hachi_idle.png"),
      happy: () => spriteUrl("hachi_happy.png"),
      w: 62, h: 72,
      hatRatio: 0.87, hatTilt: 0, hatDx: 0,
      neckRatio: 0.24,
      handX: 0.42, handY: 0.26,
      pajamaCol: "#74c0fc",
      aura: "#cfe4ff",
      bubbleBg: "#d0ebff",
      cheers: ["SPOT ON!", "AWESOME!", "WE DID IT!", "NICE!!"]
    },
    momonga: {
      name: "Momonga",
      idle: () => spriteUrl("momonga_idle.png"),
      happy: () => spriteUrl("momonga_happy.png"),
      w: 68, h: 70,
      hatRatio: 0.89, hatTilt: -5, hatDx: -2,
      neckRatio: 0.24,
      handX: 0.40, handY: 0.26,
      pajamaCol: "#d0bfff",
      aura: "#e6d8ff",
      bubbleBg: "#e5dbff",
      cheers: ["PRAISE ME!", "TA-DA!!", "SO GOOD!", "HEHE!"]
    },
    rakko: {
      name: "Rakko",
      idle: () => spriteUrl("rakko_idle.png"),
      happy: () => spriteUrl("rakko_happy.png"),
      w: 66, h: 72,
      hatRatio: 0.94, hatTilt: 0, hatDx: 0,
      neckRatio: 0.20,
      handX: 0.42, handY: 0.25,
      pajamaCol: "#ffd43b",
      aura: "#fff0c4",
      bubbleBg: "#ffec99",
      cheers: ["BRAVO!", "HEROIC!", "SHARP!", "STRONG!"]
    },
    kuri: {
      name: "Kurimanju",
      idle: () => spriteUrl("kuri_idle.png"),
      happy: () => spriteUrl("kuri_happy.png"),
      w: 62, h: 70,
      hatRatio: 0.94, hatTilt: 0, hatDx: 0,
      neckRatio: 0.24,
      handX: 0.42, handY: 0.26,
      pajamaCol: "#b2f2bb",
      aura: "#ffe7ba",
      bubbleBg: "#ffe8cc",
      cheers: ["HAA~!", "SOLID!", "GREAT!", "NICE!"]
    }
  };

  // 9 Selectable Authentic Chiikawa Lore & Unit-Themed Costumes!
  const COSTUME_LIST = [
    { key: "ramen",     label: "🍜 Rou Ramen",   cheers: ["ROU RAMEN!", "SUPER ARBEIT!", "SLURP!!"] },
    { key: "detective", label: "🕵️ Detective",   cheers: ["ELEMENTARY!", "CAUGHT!", "CLUE FOUND!"] },
    { key: "royal",     label: "👑 Royal Crown", cheers: ["ROYAL POP!", "KING USAGI!", "MAJESTIC!"] },
    { key: "magical",   label: "🪄 Magical",     cheers: ["MAGICAL POP!", "STARLIGHT!", "SPARKLE!"] },
    { key: "doctor",    label: "🩺 Clinic Doc",  cheers: ["GET WELL!", "DR. USAGI!", "HEALTHY!"] },
    { key: "pajama",    label: "💤 Pajama Party",cheers: ["PAJAMA PARTY!", "COZY POP!", "YAWN~!"] },
    { key: "raincoat",  label: "🌧️ Raincoat",    cheers: ["SPLASH!!", "STAY DRY!", "RAIN POP!"] },
    { key: "okinawa",   label: "🌺 Okinawa Eco", cheers: ["HAISAI!!", "GREEN EARTH!", "BLOOM!"] },
    { key: "classic",   label: "✨ Classic",     cheers: [] }
  ];

  const GUEST_ROTATION = ["chii", "hachi", "momonga", "rakko", "kuri"];

  function pageDefaults() {
    const u = document.body.getAttribute("data-unit") || "";
    if (u === "u1") return { guest: "chii",    costume: "doctor" };
    if (u === "u2") return { guest: "hachi",   costume: "pajama" };
    if (u === "u3") return { guest: "rakko",   costume: "raincoat" };
    if (u === "u4") return { guest: "momonga", costume: "okinawa" };
    if (u === "u5") return { guest: "kuri",    costume: "detective" };
    if (u === "rel") return { guest: "hachi",  costume: "royal" };
    if (location.pathname.includes("/games")) return { guest: "momonga", costume: "magical" };
    return { guest: "chii", costume: "ramen" }; // Hub defaults to Shisa & Usagi's iconic Rou Ramen outfit!
  }

  // Hand-inked Nagano-style SVG Costume Renderer (2.2px #1b1d4d rounded strokes, scaled to character size!)
  function renderCostumeSVG(costumeKey, cfg) {
    if (!costumeKey || costumeKey === "classic") return "";
    const sc = cfg.w / 78; // proportional scale factor (1.0 on leads, ~0.82 on smaller guest pal)
    const hy = -cfg.h * cfg.hatRatio;
    const hdx = cfg.hatDx || 0;
    const htilt = cfg.hatTilt || 0;
    const ny = -cfg.h * cfg.neckRatio;
    const px = cfg.w * cfg.handX;
    const py = -cfg.h * cfg.handY;

    const headWrap = (inner) =>
      `<g transform="translate(${hdx.toFixed(1)} ${hy.toFixed(1)}) rotate(${htilt}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const neckWrap = (inner) =>
      `<g transform="translate(0 ${ny.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;
    const propWrap = (inner) =>
      `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`;

    if (costumeKey === "ramen") {
      // Shisa's famous Rou Ramen (郎): Twisted Red/White Headband + Yellow '郎' Apron + Steaming Ramen Bowl!
      return (
        neckWrap(
          `<path d="M-15 -1 L15 -1 L13 15 Q0 18 -13 15 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="7" r="5.5" fill="#e03131" stroke="${INK}" stroke-width="1.8"/>` +
          `<text x="0" y="7.5" text-anchor="middle" dominant-baseline="central" font-size="7.5" font-weight="900" fill="#fff">郎</text>`
        ) +
        headWrap(
          `<path d="M-21 3 Q0 -3 21 3 L20 8 Q0 2 -20 8 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<path d="M-14 2 L-8 7 M-3 0.5 L3 5.5 M8 1.5 L14 6.5" stroke="#e03131" stroke-width="2.8" stroke-linecap="round"/>` +
          `<circle cx="0" cy="3" r="4.2" fill="#e03131" stroke="${INK}" stroke-width="2"/>`
        ) +
        propWrap(
          `<line x1="-2" y1="-9" x2="13" y2="-13" stroke="#8d5524" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M-10 -4 L10 -4 Q9 7 0 7 Q-9 7 -10 -4 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<ellipse cx="0" cy="-4" rx="10" ry="3" fill="#fff3bf" stroke="${INK}" stroke-width="2"/>` +
          `<circle cx="-3" cy="-4" r="2.2" fill="#ff922b"/>` +
          `<circle cx="3.5" cy="-4" r="2" fill="#ffa8a8"/>`
        )
      );
    }

    if (costumeKey === "detective") {
      // Sherlock Deerstalker Checked Cap + Crimson Bow-Tie + Shiny Magnifying Glass!
      return (
        neckWrap(
          `<polygon points="0,1 -9,-4 -9,5" fill="#e03131" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<polygon points="0,1 9,-4 9,5" fill="#e03131" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="1" r="2.8" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        headWrap(
          `<ellipse cx="0" cy="2" rx="22" ry="4.5" fill="#c99b68" stroke="${INK}" stroke-width="2.2"/>` +
          `<path d="M-16 2 Q-15 -14 0 -14 Q15 -14 16 2 Z" fill="#dfc196" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<path d="M-7 -12 L-7 2 M7 -12 L7 2 M-14 -6 L14 -6" stroke="#8c6239" stroke-width="1.6"/>` +
          `<ellipse cx="0" cy="-14.5" rx="4" ry="2.2" fill="#8c6239" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        propWrap(
          `<line x1="-2" y1="2" x2="-8" y2="10" stroke="#8c6239" stroke-width="3.4" stroke-linecap="round"/>` +
          `<circle cx="4" cy="-4" r="8.5" fill="#a5d8ff" fill-opacity="0.78" stroke="${INK}" stroke-width="2.5"/>` +
          `<circle cx="4" cy="-4" r="6" fill="none" stroke="#ffd23f" stroke-width="1.8"/>` +
          `<line x1="1" y1="-7" x2="4" y2="-8" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`
        )
      );
    }

    if (costumeKey === "royal") {
      // Canon King Usagi Golden Crown + Royal Crimson Collar + Golden Star Scepter!
      return (
        neckWrap(
          `<path d="M-17 -2 Q0 9 17 -2 L14 8 Q0 14 -14 8 Z" fill="#e03131" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="4" r="3.6" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        headWrap(
          `<path d="M-15 3 L-17 -11 L-7 -4 L0 -15 L7 -4 L17 -11 L15 3 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="-4" r="2.4" fill="#e03131" stroke="${INK}" stroke-width="1.4"/>` +
          `<circle cx="-9" cy="-1" r="1.9" fill="#3b6bff"/>` +
          `<circle cx="9" cy="-1" r="1.9" fill="#3b6bff"/>`
        ) +
        propWrap(
          `<line x1="-3" y1="10" x2="6" y2="-11" stroke="#ffd23f" stroke-width="3.6" stroke-linecap="round"/>` +
          `<line x1="-3" y1="10" x2="6" y2="-11" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>` +
          `<polygon points="6,-18 8.5,-13 14,-12.5 9.8,-9 11,-3.5 6,-6.5 1,-3.5 2.2,-9 -2,-12.5 3.5,-13" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
        )
      );
    }

    if (costumeKey === "magical") {
      // Magical Chiikawa Winged Ribbon Tiara + Sailor Heart Bow + Usagi Magical Star Wand!
      return (
        neckWrap(
          `<polygon points="0,2 -12,-3 -10,7" fill="#ff7ab6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<polygon points="0,2 12,-3 10,7" fill="#ff7ab6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="2" r="3.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`
        ) +
        headWrap(
          `<path d="M-18 1 Q-10 -10 0 -3 Q10 -10 18 1 Q9 5 0 1 Q-9 5 -18 1 Z" fill="#ff7ab6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="-2" r="4.2" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`
        ) +
        propWrap(
          `<line x1="-3" y1="10" x2="6" y2="-10" stroke="#ff7ab6" stroke-width="3.4" stroke-linecap="round"/>` +
          `<path d="M-1 -8 Q-9 -12 -6 -4 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.7"/>` +
          `<path d="M12 -6 Q19 -9 14 -1 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.7"/>` +
          `<circle cx="6" cy="-11" r="5.5" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`
        )
      );
    }

    if (costumeKey === "doctor") {
      // Clinic Doctor Cap with Red Cross + Silver Stethoscope + Caring Heart Badge!
      return (
        neckWrap(
          `<path d="M-11 -2 Q-12 10 0 11 Q12 10 11 -2" fill="none" stroke="#495057" stroke-width="2.5" stroke-linecap="round"/>` +
          `<circle cx="4" cy="11" r="3.6" fill="#dee2e6" stroke="${INK}" stroke-width="1.9"/>`
        ) +
        headWrap(
          `<rect x="-15" y="-11" width="30" height="14" rx="5" fill="#ffffff" stroke="${INK}" stroke-width="2.3"/>` +
          `<path d="M0 -8 L0 -1 M-3.5 -4.5 L3.5 -4.5" stroke="#e03131" stroke-width="2.8" stroke-linecap="round"/>`
        ) +
        propWrap(
          `<rect x="-5" y="-10" width="14" height="18" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2.1"/>` +
          `<path d="M2 -4 L2 2 M-1 -1 L5 -1" stroke="#20c997" stroke-width="2.4" stroke-linecap="round"/>`
        )
      );
    }

    if (costumeKey === "pajama") {
      // Pajama Parties Polka-Dot Nightcap with Pom-Pom + Button Bib + Golden Moon!
      const pcol = cfg.pajamaCol || "#a9e34b";
      return (
        neckWrap(
          `<path d="M-15 -1 L15 -1 L12 12 Q0 15 -12 12 Z" fill="${pcol}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<circle cx="-6" cy="5" r="1.7" fill="#ffffff"/>` +
          `<circle cx="6" cy="5" r="1.7" fill="#ffffff"/>` +
          `<circle cx="0" cy="8" r="1.8" fill="#ffffff"/>`
        ) +
        headWrap(
          `<path d="M-17 3 Q-14 -14 4 -13 Q17 -12 22 -2 L15 3 Z" fill="${pcol}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<circle cx="-5" cy="-4" r="2" fill="#ffffff"/>` +
          `<circle cx="5" cy="-6" r="2" fill="#ffffff"/>` +
          `<circle cx="23" cy="-2" r="4.5" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`
        ) +
        propWrap(
          `<path d="M6 -11 A 9 9 0 1 0 11 5 A 6.5 6.5 0 1 1 6 -11 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
        )
      );
    }

    if (costumeKey === "raincoat") {
      // Sunny Yellow Rain Hat + Waterproof Collar Clasp + Sky-Blue Umbrella!
      return (
        neckWrap(
          `<path d="M-16 -1 L16 -1 L19 8 Q0 12 -19 8 Z" fill="#ffd43b" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<circle cx="0" cy="4" r="2.6" fill="#4dabf7" stroke="${INK}" stroke-width="1.6"/>`
        ) +
        headWrap(
          `<path d="M-22 3 Q0 -2 22 3 Q16 7 -16 7 Z" fill="#fab005" stroke="${INK}" stroke-width="2.1"/>` +
          `<path d="M-16 3 Q-15 -13 0 -13 Q15 -13 16 3 Z" fill="#ffd43b" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>`
        ) +
        propWrap(
          `<line x1="4" y1="-13" x2="2" y2="10" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>` +
          `<path d="M-9 -9 Q4 -23 17 -9 Z" fill="#4dabf7" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`
        )
      );
    }

    if (costumeKey === "okinawa") {
      // Okinawa Hibiscus Flower & Twin Eco Sprout + Tropical Leaf Garland + Potted Sprout!
      return (
        neckWrap(
          `<path d="M-14 0 Q0 10 14 0" fill="none" stroke="#40c057" stroke-width="4" stroke-linecap="round"/>` +
          `<circle cx="-7" cy="4" r="2.6" fill="#ff6b6b" stroke="${INK}" stroke-width="1.4"/>` +
          `<circle cx="7" cy="4" r="2.6" fill="#ffd43b" stroke="${INK}" stroke-width="1.4"/>`
        ) +
        headWrap(
          `<line x1="0" y1="2" x2="0" y2="-9" stroke="#2b8a3e" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M0 -8 Q-11 -16 -12 -7 Q-6 -3 0 -8 Z" fill="#51cf66" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M0 -8 Q11 -16 12 -7 Q6 -3 0 -8 Z" fill="#51cf66" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<circle cx="14" cy="1" r="5.5" fill="#ff4f6d" stroke="${INK}" stroke-width="2"/>` +
          `<circle cx="14" cy="1" r="2" fill="#ffd23f"/>`
        ) +
        propWrap(
          `<polygon points="-5,0 7,0 5,9 -3,9" fill="#d97706" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M1 0 L1 -7 M1 -6 Q-6 -11 -6 -5 Z M1 -6 Q8 -11 8 -5 Z" fill="#51cf66" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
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
        g.gain.exponentialRampToValueAtTime(0.07, now + i * 0.045 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.17);
        o.connect(g);
        g.connect(actx.destination);
        o.start(now + i * 0.045);
        o.stop(now + i * 0.045 + 0.19);
      });
    } catch (_) {}
  }

  class Spring {
    constructor(val = 1, k = 240, d = 11.5) {
      this.value = val;
      this.target = val;
      this.velocity = 0;
      this.k = k;
      this.d = d;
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
      const spd = 120 + Math.random() * 190;
      const isStar = i % 2 === 0;
      const col = COLORS[i % COLORS.length];
      const node = document.createElementNS("http://www.w3.org/2000/svg", isStar ? "path" : "circle");
      if (isStar) {
        const r = 7 + Math.random() * 5;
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
    setTimeout(() => b.remove(), 950);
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
      else {
        pill.remove();
        spawnStarBurst(tx, ty, 10);
      }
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
      this.lift = 0;
      this.rot = 0;
      this.stretchX = 1;
      this.pose = "idle";
      this.sq = new Spring(1, 250, 11.2);
      this.lean = new Spring(0, 150, 12);
      this.animState = null;
      this.happyUntil = 0;
      this.sweatUntil = 0;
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

      this.img = svgEl("image", {
        x: -this.cfg.w / 2,
        y: -this.cfg.h,
        width: this.cfg.w,
        height: this.cfg.h,
        preserveAspectRatio: "xMidYMax meet",
        href: this.cfg.idle()
      }, this.bodyG);

      // Costume layer attached directly to bodyG so hats, aprons & props squash, jump & spin 360° in sync!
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

    applyCostume(cKey) {
      this.costumeKey = cKey || "classic";
      if (this.costumeG) {
        this.costumeG.innerHTML = renderCostumeSVG(this.costumeKey, this.cfg);
      }
    }

    cheerLines() {
      const cMeta = COSTUME_LIST.find((c) => c.key === this.costumeKey);
      const extra = cMeta && cMeta.cheers ? cMeta.cheers : [];
      return this.cfg.cheers.concat(extra);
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
      this.happyUntil = now + 1300;
      this.sweatUntil = 0;
      this.sq.value = 0.78;
      this.sq.kick(2.6);

      if (mv === "spinjump") {
        this.animState = { kind: "hop", start: now, dur: 520, height: 34, spin: 360 };
      } else if (mv === "starjump") {
        this.animState = { kind: "starjump", start: now, dur: 460, height: 31 };
      } else if (mv === "doublehop") {
        this.animState = { kind: "doublehop", start: now, dur: 540, height: 25 };
      } else {
        this.animState = { kind: "wiggle", start: now, dur: 440 };
      }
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
      this.lift = 0;
      this.rot = 0;
      this.stretchX = 1;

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

  const defs = pageDefaults();

  document.querySelectorAll(".hero-mascots").forEach((box, idx) => {
    box.innerHTML = "";
    box.classList.add("vp-stage");
    box.setAttribute("title", "Tap Usagi, Shisa, or their guest friend — or change costumes below!");
    const svg = svgEl("svg", { viewBox: "0 0 296 150" }, box);

    svgEl("rect", {
      x: "14", y: "116", width: "268", height: "22", rx: "11",
      fill: "#8ce99a", stroke: INK, "stroke-width": "2.8"
    }, svg);

    let guestIdx = Math.max(0, GUEST_ROTATION.indexOf(defs.guest));
    let costIdx = Math.max(0, COSTUME_LIST.findIndex((c) => c.key === defs.costume));
    const initCost = COSTUME_LIST[costIdx].key;

    const usagi = new BuddyActor(svg, "usagi", initCost, 66, 127, idx * 3 + 1);
    const shisa = new BuddyActor(svg, "shisa", initCost, 154, 127, idx * 3 + 2);
    const guest = new BuddyActor(svg, GUEST_ROTATION[guestIdx], initCost, 236, 127, idx * 3 + 3);

    // Bottom Controls Bar: Left = '👗 Outfit: ...' | Right = '↻ Pal: ...'
    const ctrlBar = document.createElement("div");
    ctrlBar.className = "vp-stage-controls";

    const costBtn = document.createElement("button");
    costBtn.type = "button";
    costBtn.className = "vp-ctrl-btn outfit-btn";
    costBtn.textContent = COSTUME_LIST[costIdx].label;

    const guestBtn = document.createElement("button");
    guestBtn.type = "button";
    guestBtn.className = "vp-ctrl-btn pal-btn";
    guestBtn.textContent = "↻ Pal: " + guest.cfg.name;

    ctrlBar.append(costBtn, guestBtn);
    box.appendChild(ctrlBar);

    costBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      costIdx = (costIdx + 1) % COSTUME_LIST.length;
      const nextCost = COSTUME_LIST[costIdx];
      costBtn.textContent = nextCost.label;
      [usagi, shisa, guest].forEach((a) => a.applyCostume(nextCost.key));

      const now = performance.now();
      usagi.triggerGesture("spinjump", now);
      setTimeout(() => shisa.triggerGesture("starjump", performance.now()), 70);
      setTimeout(() => guest.triggerGesture("doublehop", performance.now()), 140);

      const r = box.getBoundingClientRect();
      const shout = nextCost.cheers.length ? pick(nextCost.cheers) : pick(usagi.cfg.cheers);
      showPopBubble(r.left + r.width * 0.46, r.top + 14, shout, "#ffd23f");
      spawnStarBurst(r.left + r.width * 0.35, r.top + 68, 12);
      spawnStarBurst(r.left + r.width * 0.65, r.top + 68, 12);
      playPopChord("big");
    });

    guestBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      guestIdx = (guestIdx + 1) % GUEST_ROTATION.length;
      guest.setSpecies(GUEST_ROTATION[guestIdx]);
      guest.applyCostume(COSTUME_LIST[costIdx].key);
      guestBtn.textContent = "↻ Pal: " + guest.cfg.name;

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

    const stObj = { el: box, svg, usagi, shisa, guest, actors: [usagi, shisa, guest], nextIdleAt: t0 + 3600 };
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
        if (oi !== pickedIdx) {
          setTimeout(() => other.triggerGesture(pick(["wiggle", "doublehop"]), performance.now()), 95);
        }
      });

      const bx = r.left + r.width * [0.22, 0.52, 0.80][pickedIdx];
      showPopBubble(bx, r.top + 14, pick(lead.cheerLines()), lead.cfg.bubbleBg);
      spawnStarBurst(e.clientX || bx, e.clientY || (r.top + 66), 16);
      playPopChord("big");
    });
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
    for (const k of Object.keys(CAST)) {
      if (src.includes(k + "_")) return CAST[k];
    }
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
        showPopBubble(
          sr.left + sr.width * [0.22, 0.52, 0.80][idx],
          sr.top + 14,
          pick(speaker.cheerLines()),
          speaker.cfg.bubbleBg
        );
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

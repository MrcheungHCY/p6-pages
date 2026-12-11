/* === P.6 Daily Reading Split-Screen Engine (每日一篇 Mr Cheung 版 · 59 Packs) === */
(function () {
  "use strict";

  const STORE_KEY = "hcy_p6_daily_reading_v1";
  // Live deployed Apps Script Web App URL for 每日一篇 Mr Cheung 版 · Rotation 2026-11
  const DEFAULT_API_URL = window.HCY_DAILY_READING_API_URL || "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";

  const PACKS = Array.isArray(window.HCY_DAILY_READING_PACKS) ? window.HCY_DAILY_READING_PACKS : [];
  const PACK_MAP = {};
  PACKS.forEach((p) => { PACK_MAP[p.packId] = p; });

  const CATEGORY_LABELS = {
    all:        "All 59 Packs",
    sports:     "🏆 Sports Leagues (8)",
    popculture: "🎮 Pop Culture (8)",
    disney:     "🏰 Disney Classics (8)",
    news:       "📰 HK & World News (13)",
    people:     "🌟 Inspiring People (6)",
    animals:    "🐾 Amazing Animals (5)",
    food:       "🍜 Food & Origins (5)",
    culture:    "🏮 Festivals & Culture (6)"
  };

  function hkTodayYmd() {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      const m = {};
      parts.forEach((p) => { m[p.type] = p.value; });
      return `${m.year}-${m.month}-${m.day}`;
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function weekdayIndexSinceEpoch(ymd) {
    const [y, mo, d] = ymd.split("-").map(Number);
    const target = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
    const cur = new Date(Date.UTC(2026, 10, 3, 12, 0, 0)); // 2026-11-03 Mon
    if (target < cur) return 0;
    let idx = -1;
    while (cur <= target) {
      const dow = cur.getUTCDay();
      if (dow >= 1 && dow <= 5) idx++;
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return Math.max(0, idx);
  }

  function prevSchoolDayYmd(ymd) {
    const [y, mo, d] = ymd.split("-").map(Number);
    const cur = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
    do {
      cur.setUTCDate(cur.getUTCDate() - 1);
    } while (cur.getUTCDay() === 0 || cur.getUTCDay() === 6);
    return cur.toISOString().slice(0, 10);
  }

  function loadStore() {
    let st = {};
    try { st = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch (_) { st = {}; }
    if (!st.completed || typeof st.completed !== "object") st.completed = {};
    if (!Array.isArray(st.pendingSync)) st.pendingSync = [];
    if (typeof st.streakDays !== "number") st.streakDays = 0;
    if (!st.lastDoneDate) st.lastDoneDate = "";
    if (!st.seat) st.seat = "";
    if (!st.pin) st.pin = "";
    if (!st.fontSize) st.fontSize = "md";
    if (typeof st.hideZh !== "boolean") st.hideZh = false;
    return st;
  }

  function saveStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  let store = loadStore();
  const params = new URLSearchParams(location.search);
  const urlSeat = (params.get("seat") || "").toUpperCase().trim();
  const urlPack = (params.get("pack") || "").toUpperCase().trim();
  const urlCatchup = (params.get("catchup") || "").toUpperCase().trim();
  const urlDate = params.get("date") || hkTodayYmd();
  const urlToken = params.get("k") || "";
  const urlApi = params.get("api") || "";
  if (urlApi && urlApi.startsWith("https://script.google.com/")) {
    try { localStorage.setItem("hcy_dr_api_url", urlApi); } catch (_) {}
  }

  function getApiUrl() {
    try {
      return localStorage.getItem("hcy_dr_api_url") || DEFAULT_API_URL || "";
    } catch (_) {
      return DEFAULT_API_URL || "";
    }
  }

  if (urlSeat && /^6D(0[1-9]|[12][0-9]|3[0-5])$/.test(urlSeat)) {
    store.seat = urlSeat;
    saveStore(store);
  }

  // Build non-colliding staggered default pack for a seat (01..35)
  // Priority ring puts fresh Extended packs (SP, PC, D) first, then P01..P35
  const ROTATION_RING = []
    .concat(PACKS.filter((p) => p.packId.startsWith("SP")).map((p) => p.packId))
    .concat(PACKS.filter((p) => p.packId.startsWith("PC")).map((p) => p.packId))
    .concat(PACKS.filter((p) => p.packId.startsWith("D")).map((p) => p.packId))
    .concat(PACKS.filter((p) => /^P\d+$/.test(p.packId)).map((p) => p.packId));

  function pickAssignedPackForSeat(seatCode) {
    if (!ROTATION_RING.length) return PACKS[0] ? PACKS[0].packId : "";
    const seatNum = seatCode ? Math.max(1, parseInt(seatCode.replace(/\D/g, ""), 10) || 1) : 1;
    const di = weekdayIndexSinceEpoch(hkTodayYmd());
    const N = ROTATION_RING.length;
    const baseIdx = (di + (seatNum - 1)) % N;
    for (let step = 0; step < N; step++) {
      const candidate = ROTATION_RING[(baseIdx + step) % N];
      if (!store.completed[candidate]) return candidate;
    }
    return ROTATION_RING[baseIdx];
  }

  // Current UI State
  let currentPackId = (urlPack && PACK_MAP[urlPack])
    ? urlPack
    : (store.seat ? pickAssignedPackForSeat(store.seat) : (ROTATION_RING[0] || "SP01"));
  let activeFilterCat = "all";
  let activeFilterDiff = "all";
  let searchQuery = "";
  let answersState = {};
  let isSubmitted = false;
  let packStartTime = Date.now();
  let highlightedWord = "";

  // Populate Seat Dropdown (6D01 - 6D35, zero student names!)
  const seatSel = document.getElementById("dr-seat-select");
  const pinInp = document.getElementById("dr-pin-input");
  for (let i = 1; i <= 35; i++) {
    const code = "6D" + String(i).padStart(2, "0");
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = `Seat ${code}`;
    seatSel.appendChild(opt);
  }
  seatSel.value = store.seat || "";
  pinInp.value = store.pin || "";

  function shortTitle(str, maxLen) {
    const s = String(str || "").trim();
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen).replace(/[\s,:;—-]+\S*$/, "");
    return (cut.length >= 10 ? cut : s.slice(0, maxLen)).replace(/[\s,:;—-]+$/, "") + "…";
  }

  // Magic-link assignment bar
  const assignBar = document.getElementById("dr-assign-bar");
  function refreshAssignmentBar(todayPid, catchupPid, fromMagic) {
    if (!store.seat && !fromMagic) {
      assignBar.classList.remove("visible");
      return;
    }
    assignBar.classList.add("visible");
    assignBar.innerHTML = "";

    const label = document.createElement("span");
    label.style.cssText = "font-weight:900;font-size:0.86rem;color:#1e3a8a;";
    label.textContent = fromMagic
      ? `📧 Weekday Email Assignment · ${store.seat || "Student"} (${urlDate}):`
      : `📅 Today's Personal Staggered Reading (${store.seat}):`;
    assignBar.appendChild(label);

    if (todayPid && PACK_MAP[todayPid]) {
      const b1 = document.createElement("button");
      b1.type = "button";
      b1.className = "dr-pill-btn" + (currentPackId === todayPid ? "" : " secondary");
      const done1 = !!store.completed[todayPid];
      b1.textContent = `${done1 ? "✓ " : "📖 "}Today: ${todayPid} · ${shortTitle(PACK_MAP[todayPid].titleEn, 32)}`;
      b1.onclick = () => loadPack(todayPid);
      assignBar.appendChild(b1);
    }

    if (catchupPid && PACK_MAP[catchupPid] && catchupPid !== todayPid) {
      const b2 = document.createElement("button");
      b2.type = "button";
      b2.className = "dr-pill-btn" + (currentPackId === catchupPid ? " teal" : " secondary");
      const done2 = !!store.completed[catchupPid];
      b2.textContent = `${done2 ? "✓ " : "📌 "}Catch-up: ${catchupPid} · ${shortTitle(PACK_MAP[catchupPid].titleEn, 28)}`;
      b2.onclick = () => loadPack(catchupPid);
      assignBar.appendChild(b2);
    }
  }

  function refreshTopStats() {
    const doneCnt = Object.keys(store.completed).length;
    document.getElementById("dr-done-stat").textContent = `📚 Completed: ${doneCnt} / ${PACKS.length}`;
    document.getElementById("dr-streak-stat").textContent = `🔥 Streak: ${store.streakDays} Day${store.streakDays === 1 ? "" : "s"}`;
  }

  // Speech helper
  function speakText(txt) {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = "en-GB";
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // Escape HTML
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Highlight selected vocab word inside paragraph HTML safely
  function formatParagraphHtml(text, wordToHighlight) {
    let safe = esc(text);
    if (wordToHighlight) {
      const cleanW = wordToHighlight.replace(/[^a-zA-Z0-9 -]/g, "").trim();
      if (cleanW.length >= 3) {
        const stem = cleanW.replace(/(e|s|es|ing|ed)$/i, "");
        const pat = stem.length >= 3 ? `\\b(${stem}[a-zA-Z]*)\\b` : `\\b(${cleanW})\\b`;
        try {
          safe = safe.replace(new RegExp(pat, "gi"), '<mark class="dr-kw-hl">$1</mark>');
        } catch (_) {}
      }
    }
    return safe;
  }

  function spotlightParagraph(paraNum) {
    const pane = document.getElementById("dr-reading-pane");
    pane.querySelectorAll(".dr-para").forEach((el) => el.classList.remove("spotlight"));
    const target = document.getElementById(`dr-para-${paraNum}`);
    if (target) {
      target.classList.add("spotlight");
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  // Normalize text for Smart Keyword Short-Answer Grading
  function normalizeForMatch(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u2018\u2019']/g, "'")
      .replace(/\bpractis(e|es|ed|ing)\b/g, "practic$1")
      .replace(/\blicenc(e|es|ed)\b/g, "licens$1")
      .replace(/\borganis(e|es|ed|ing|ation)\b/g, "organiz$1")
      .replace(/\bcolour(s)?\b/g, "color$1")
      .replace(/\bcentre(s)?\b/g, "center$1")
      .replace(/\btraveller(s)?\b/g, "traveler$1")
      .replace(/\bprogramme(s)?\b/g, "program$1")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function gradeShortKeywordAnswer(rawInput, q) {
    const norm = normalizeForMatch(rawInput);
    if (!norm || norm.length < 3) return { ok: false, matchedKw: "" };

    // 1) Exact match against accepted answers
    const acc = Array.isArray(q.accepted) ? q.accepted : [];
    for (let i = 0; i < acc.length; i++) {
      const na = normalizeForMatch(acc[i]);
      if (na && (norm === na || (na.length >= 6 && norm.includes(na)))) {
        return { ok: true, matchedKw: acc[i] };
      }
    }

    // 2) True stem / phrase keyword contains check (with simple negation guard)
    const kws = Array.isArray(q.keywords) ? q.keywords : [];
    for (let i = 0; i < kws.length; i++) {
      const kwRaw = kws[i];
      const nkw = normalizeForMatch(kwRaw);
      if (!nkw) continue;

      if (nkw.includes(" ")) {
        if (norm.includes(nkw)) {
          return { ok: true, matchedKw: kwRaw };
        }
      } else {
        const stem = nkw.length >= 5 ? nkw.replace(/(ing|ed|es|s|e)$/, "") : nkw;
        const rx = new RegExp(`(?:^|\\s)(?!not\\s+|no\\s+|never\\s+)(${stem}[a-z0-9-]*)\\b`, "i");
        const m = norm.match(rx);
        if (m) {
          // Verify no immediate preceding negation word
          const before = norm.slice(0, m.index).trim().split(/\s+/).pop() || "";
          if (!["no", "not", "never", "without", "dont", "didnt"].includes(before)) {
            return { ok: true, matchedKw: kwRaw };
          }
        }
      }
    }
    return { ok: false, matchedKw: "" };
  }

  function renderPassagePane(pack) {
    const wordCount = pack.paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
    document.getElementById("dr-pack-badge").textContent = `${pack.packId} · ${pack.series}`;
    const diffEl = document.getElementById("dr-diff-badge");
    diffEl.textContent = pack.difficulty || "Mid";
    diffEl.className = "dr-diff-pill " + (pack.difficulty || "Mid");
    document.getElementById("dr-word-count").textContent = `${wordCount} words`;
    document.getElementById("dr-title-en").textContent = pack.titleEn;
    document.getElementById("dr-title-cn").textContent = pack.titleCn || "";

    // Render Pre-Reading Words to Know
    const vBox = document.getElementById("dr-vocab-box");
    vBox.classList.toggle("hide-zh", !!store.hideZh);
    document.getElementById("dr-toggle-zh").textContent = store.hideZh ? "👁️ Show 中文" : "👁️ Hide 中文";
    const vGrid = document.getElementById("dr-vocab-grid");
    vGrid.innerHTML = "";
    (pack.vocab || []).forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dr-vocab-card";
      btn.innerHTML =
        `<div class="dr-vocab-word-line"><span>🔊 ${esc(v.word)}</span><span class="dr-vocab-pos">${esc(v.pos || "")}</span></div>` +
        `<div class="dr-vocab-def">${esc(v.def || "")}</div>` +
        `<div class="dr-vocab-zh">${esc(v.zh || "")}</div>`;
      btn.onclick = () => {
        speakText(v.word);
        highlightedWord = highlightedWord === v.word ? "" : v.word;
        renderParagraphsOnly(pack);
      };
      vGrid.appendChild(btn);
    });

    renderParagraphsOnly(pack);
    document.getElementById("dr-source-note").textContent = pack.source || "每日一篇 Mr Cheung 版 · Classroom Reading Comprehension";
  }

  function renderParagraphsOnly(pack) {
    const pHost = document.getElementById("dr-passage-body");
    pHost.className = "dr-passage-body" + (store.fontSize === "sm" ? " size-sm" : store.fontSize === "lg" ? " size-lg" : "");
    pHost.innerHTML = "";
    pack.paragraphs.forEach((para, idx) => {
      const pNum = idx + 1;
      const div = document.createElement("div");
      div.className = "dr-para";
      div.id = `dr-para-${pNum}`;
      div.innerHTML =
        `<span class="dr-para-num">[${pNum}]</span>` +
        `<span>${formatParagraphHtml(para, highlightedWord)}</span>` +
        `<button type="button" class="dr-para-speak" title="Listen to Paragraph [${pNum}]">🔊 Listen</button>`;
      div.querySelector(".dr-para-speak").onclick = (e) => {
        e.stopPropagation();
        speakText(para);
      };
      pHost.appendChild(div);
    });
  }

  function updateProgressUI(pack) {
    const gradable = pack.questions.filter((q) => q.type !== "opinion");
    let answered = 0;
    gradable.forEach((q, idx) => {
      const qi = pack.questions.indexOf(q);
      const val = answersState[qi];
      if (q.type === "short_kw") {
        if (val && String(val).trim().length >= 2) answered++;
      } else if (typeof val === "number") {
        answered++;
      }
    });
    const pct = gradable.length ? Math.round((answered / gradable.length) * 100) : 0;
    document.getElementById("dr-ans-readout").textContent = `Graded Questions Answered: ${answered} / ${gradable.length}`;
    document.getElementById("dr-prog-fg").style.width = pct + "%";
  }

  function buildDictionaryBoxHtml(q) {
    const head = esc(q.headword || q.targetWord || "");
    const entries = q.dictEntries || [];
    let html = '<div class="dr-dict-box">';
    let lastPos = "";
    entries.forEach((ent) => {
      if (ent.pos !== lastPos) {
        lastPos = ent.pos;
        html += `<div class="dr-dict-pos-head"><strong>${head}</strong> <em>${esc(ent.pos)}</em></div>`;
      }
      html += `<div class="dr-dict-sense">${esc(ent.num)}. ${esc(ent.def)}</div>`;
      html += `<div class="dr-dict-example">‘${esc(ent.example)}’</div>`;
    });
    html += "</div>";
    return html;
  }

  function renderQuizPane(pack) {
    const host = document.getElementById("dr-questions-host");
    host.innerHTML = "";

    pack.questions.forEach((q, qi) => {
      const card = document.createElement("div");
      card.className = "dr-q-card";
      card.id = `dr-q-card-${qi}`;

      const tagClass = q.type === "dict_mcq"
        ? "dict"
        : (q.tag && q.tag.toLowerCase().includes("reference"))
          ? "ref"
          : q.type === "short_kw"
            ? "short"
            : q.type === "opinion"
              ? "bonus"
              : "";

      const tagText = q.type === "dict_mcq"
        ? "📖 Dictionary Skill"
        : q.type === "opinion"
          ? "💬 Personal Reflection (Bonus · 0 Penalty)"
          : (q.tag || "Comprehension");

      let headHtml =
        `<div class="dr-q-head">` +
          `<div class="dr-q-num-wrap">` +
            `<span class="dr-q-num">Q${qi + 1}</span>` +
            `<span class="dr-q-tag ${tagClass}">${esc(tagText)}</span>` +
          `</div>` +
          (q.para ? `<button type="button" class="dr-para-jump" data-para="${q.para}">📍 Para [${q.para}]</button>` : "") +
        `</div>`;

      card.innerHTML = headHtml + `<div class="dr-q-prompt">${esc(q.prompt)}</div>`;

      const jumpBtn = card.querySelector(".dr-para-jump");
      if (jumpBtn) {
        jumpBtn.onclick = () => spotlightParagraph(Number(jumpBtn.dataset.para));
      }

      if (q.type === "dict_mcq") {
        card.insertAdjacentHTML("beforeend", buildDictionaryBoxHtml(q));
      }

      if (q.type === "mcq" || q.type === "dict_mcq") {
        const list = document.createElement("div");
        list.className = "dr-opt-list" + (q.type === "dict_mcq" ? " dict-horiz" : "");
        const letters = ["A", "B", "C", "D"];
        q.options.forEach((optText, oi) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "dr-opt-btn";
          btn.dataset.oi = String(oi);
          btn.innerHTML =
            `<span class="dr-opt-letter">${letters[oi]}</span>` +
            `<span>${esc(optText)}</span>`;
          btn.onclick = () => {
            if (isSubmitted) return;
            answersState[qi] = oi;
            card.classList.remove("missing-nudge");
            card.classList.add("answered");
            list.querySelectorAll(".dr-opt-btn").forEach((b) => {
              b.classList.toggle("selected", Number(b.dataset.oi) === oi);
            });
            updateProgressUI(pack);
          };
          list.appendChild(btn);
        });
        card.appendChild(list);
      } else if (q.type === "short_kw") {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "dr-text-input";
        inp.placeholder = "Write 1–2 complete sentences (or key idea from the passage)…";
        inp.autocomplete = "off";
        inp.oninput = () => {
          if (isSubmitted) return;
          answersState[qi] = inp.value;
          card.classList.remove("missing-nudge");
          card.classList.toggle("answered", inp.value.trim().length >= 2);
          updateProgressUI(pack);
        };
        card.appendChild(inp);
      } else if (q.type === "opinion") {
        const starters = ["In my opinion, ", "I think this is important because ", "For example, students can "];
        const sRow = document.createElement("div");
        sRow.className = "dr-starter-row";
        const ta = document.createElement("textarea");
        ta.className = "dr-textarea";
        ta.placeholder = "Share your view in 2–4 sentences (Bonus reflection — saved for Mr Cheung, never deducts from your score %!)…";
        starters.forEach((st) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "dr-starter-chip";
          chip.textContent = "+ " + st.trim();
          chip.onclick = () => {
            if (isSubmitted) return;
            ta.value = (ta.value ? ta.value.trimEnd() + " " : "") + st;
            answersState[qi] = ta.value;
            ta.focus();
          };
          sRow.appendChild(chip);
        });
        ta.oninput = () => { answersState[qi] = ta.value; };
        card.appendChild(sRow);
        card.appendChild(ta);
      }

      const exp = document.createElement("div");
      exp.className = "dr-q-explain";
      exp.id = `dr-q-exp-${qi}`;
      card.appendChild(exp);

      host.appendChild(card);
    });

    updateProgressUI(pack);
    document.getElementById("dr-submit-btn").disabled = false;
    document.getElementById("dr-submit-btn").textContent = "✓ Submit & Check My Score";
    const banner = document.getElementById("dr-result-banner");
    banner.className = "dr-result-banner";
    banner.innerHTML = "";
  }

  function queuePendingSync(payload) {
    if (!payload || !payload.packId) return;
    const idx = store.pendingSync.findIndex(
      (x) => x && x.seat === payload.seat && x.packId === payload.packId && x.date === payload.date
    );
    if (idx >= 0) store.pendingSync[idx] = payload;
    else store.pendingSync.push(payload);
    saveStore(store);
  }

  async function flushPendingSync() {
    const apiUrl = getApiUrl();
    if (!apiUrl || !Array.isArray(store.pendingSync) || !store.pendingSync.length) return;
    const remaining = [];
    for (let i = 0; i < store.pendingSync.length; i++) {
      const item = store.pendingSync[i];
      if (!item || item.seat === "GUEST") continue;
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(item)
        });
        const data = await res.json();
        if (!data || !data.ok) remaining.push(item);
      } catch (_) {
        remaining.push(item);
      }
    }
    store.pendingSync = remaining;
    saveStore(store);
  }

  async function syncSubmissionToSheet(payload) {
    const apiUrl = getApiUrl();
    const statusEl = document.getElementById("dr-sync-status");
    if (!payload || !payload.seat || payload.seat === "GUEST") {
      if (statusEl) {
        statusEl.textContent = "✓ Practice score saved on this device! (Select your 6D seat above to record to Mr Cheung's ScoreBoard.)";
      }
      return;
    }
    if (!apiUrl) {
      queuePendingSync(payload);
      if (statusEl) {
        statusEl.textContent = "✓ Progress & Reading Streak saved!";
      }
      return;
    }
    try {
      if (statusEl) statusEl.textContent = "⏳ Syncing score to Mr Cheung's ScoreBoard…";
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data && data.ok) {
        if (statusEl) statusEl.textContent = `✅ Synced to Mr Cheung's MasterScores! (Sheet Streak: ${data.streakGood || store.streakDays})`;
        flushPendingSync();
      } else {
        throw new Error((data && data.error) || "sync_rejected");
      }
    } catch (err) {
      queuePendingSync(payload);
      if (statusEl) statusEl.textContent = "💾 Score saved locally (will auto-sync when online).";
    }
  }

  function submitCurrentPack() {
    const pack = PACK_MAP[currentPackId];
    if (!pack || isSubmitted) return;

    // Attempt-First Check: make sure all gradable questions have an attempt!
    for (let qi = 0; qi < pack.questions.length; qi++) {
      const q = pack.questions[qi];
      if (q.type === "opinion") continue;
      const val = answersState[qi];
      const missing = q.type === "short_kw"
        ? (!val || String(val).trim().length < 2)
        : (typeof val !== "number");
      if (missing) {
        const card = document.getElementById(`dr-q-card-${qi}`);
        if (card) {
          card.classList.add("missing-nudge");
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
    }

    isSubmitted = true;
    let correctGradable = 0;
    let totalGradable = 0;
    let shortAnsText = "";
    let shortMatchedKw = "";
    let opinionText = "";
    const letters = ["A", "B", "C", "D"];

    pack.questions.forEach((q, qi) => {
      const card = document.getElementById(`dr-q-card-${qi}`);
      const exp = document.getElementById(`dr-q-exp-${qi}`);
      const val = answersState[qi];

      if (q.type === "mcq" || q.type === "dict_mcq") {
        totalGradable++;
        const isOk = val === q.answer;
        if (isOk) correctGradable++;
        card.classList.add(isOk ? "graded-ok" : "graded-no");

        card.querySelectorAll(".dr-opt-btn").forEach((b) => {
          b.disabled = true;
          const oi = Number(b.dataset.oi);
          if (oi === q.answer) b.classList.add("correct-reveal");
          else if (oi === val && !isOk) b.classList.add("wrong-picked");
        });

        exp.innerHTML =
          (isOk ? `<span style="color:#15803d">✓ Correct!</span> ` : `<span style="color:#c2410c">✗ Answer: ${letters[q.answer]}.</span> `) +
          esc(q.explain || "");
        exp.classList.add("show");

        if (isOk && window.hcyRecordPracticeSolved) {
          window.hcyRecordPracticeSolved(`dr_${pack.packId}_q${qi}`);
        }
      } else if (q.type === "short_kw") {
        totalGradable++;
        shortAnsText = String(val || "").trim();
        const res = gradeShortKeywordAnswer(shortAnsText, q);
        shortMatchedKw = res.matchedKw;
        if (res.ok) correctGradable++;
        card.classList.add(res.ok ? "graded-ok" : "graded-no");
        const inp = card.querySelector("input");
        if (inp) inp.disabled = true;

        exp.innerHTML =
          (res.ok
            ? `<div style="color:#15803d">✓ Key idea matched (<em>${esc(res.matchedKw)}</em>)! +1 pt</div>`
            : `<div style="color:#c2410c">✗ Check the key detail in the passage:</div>`) +
          `<div style="margin-top:4px"><strong>Model Answer:</strong> ${esc(q.modelAnswer || (q.accepted && q.accepted[0]) || "")}</div>`;
        exp.classList.add("show");

        if (res.ok && window.hcyRecordPracticeSolved) {
          window.hcyRecordPracticeSolved(`dr_${pack.packId}_q${qi}`);
        }
      } else if (q.type === "opinion") {
        opinionText = String(val || "").trim();
        const ta = card.querySelector("textarea");
        if (ta) ta.disabled = true;
        card.classList.add("graded-ok");
        exp.innerHTML = opinionText
          ? `<span style="color:#15803d">🌟 Great personal reflection! Recorded for Mr Cheung (0 penalty to your score %).</span>`
          : `<span style="color:#64748b">💡 Tip: Next time, try writing 2 sentences to practise your P.6 writing skills!</span>`;
        exp.classList.add("show");
      }
    });

    // True 100% ScorePct out of graded questions ONLY (fixes old 62.5% Google Form denominator bug!)
    const scorePct = totalGradable > 0 ? Math.round((correctGradable / totalGradable) * 1000) / 10 : 100;
    const today = hkTodayYmd();
    if (store.lastDoneDate !== today) {
      if (store.lastDoneDate === prevSchoolDayYmd(today)) {
        store.streakDays += 1;
      } else {
        store.streakDays = Math.max(1, store.streakDays || 1);
      }
      store.lastDoneDate = today;
    }
    store.completed[pack.packId] = {
      scorePct,
      correct: correctGradable,
      total: totalGradable,
      date: today,
      seat: store.seat || "GUEST"
    };
    saveStore(store);
    refreshTopStats();
    renderLibraryGrid();
    refreshAssignmentBar(urlPack || (store.seat ? pickAssignedPackForSeat(store.seat) : ""), urlCatchup, !!urlPack);

    const submitBtn = document.getElementById("dr-submit-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = `✓ Submitted · ${scorePct}% (${correctGradable} / ${totalGradable})`;

    const banner = document.getElementById("dr-result-banner");
    const badgeEmoji = scorePct >= 80 ? "🏆🌟" : scorePct >= 60 ? "👏✨" : "💪📖";
    banner.innerHTML =
      `<div style="font-size:1.18rem;font-weight:900;color:#1b1d4d;margin-bottom:4px">` +
        `${badgeEmoji} Score: ${scorePct}% (${correctGradable} / ${totalGradable} Graded Items Correct)` +
      `</div>` +
      `<div style="font-size:0.88rem;font-weight:800;color:#166534;margin-bottom:6px">` +
        (scorePct >= 80
          ? "🔥 Strong Reading Day (≥80%)! Two strong school days in a row unlocks an Adaptive Harder Challenge Pack!"
          : "Review the green explanations above, then try your next weekday passage!") +
      `</div>` +
      `<div id="dr-sync-status" style="font-size:0.81rem;font-weight:800;color:#475569"></div>` +
      `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px">` +
        `<button type="button" class="dr-pill-btn" id="dr-next-unread-btn">📖 Try Next Unread Pack →</button>` +
        `<button type="button" class="dr-pill-btn secondary" id="dr-retry-pack-btn">↺ Retry This Pack</button>` +
      `</div>`;
    banner.classList.add("show");

    document.getElementById("dr-next-unread-btn").onclick = () => {
      const nextId = pickAssignedPackForSeat(store.seat || "6D01");
      loadPack(nextId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.getElementById("dr-retry-pack-btn").onclick = () => {
      loadPack(pack.packId);
    };

    if (window.hcyCelebrateReading) {
      window.hcyCelebrateReading(submitBtn, `${scorePct}%!`, scorePct >= 80);
    }

    const timeSec = Math.max(5, Math.round((Date.now() - packStartTime) / 1000));
    syncSubmissionToSheet({
      action: "submit",
      date: urlDate || today,
      seat: store.seat || "GUEST",
      pin: store.pin || "",
      token: urlToken || "",
      packId: pack.packId,
      scorePct,
      correctCount: correctGradable,
      totalQ: totalGradable,
      shortAnswer: shortAnsText,
      shortMatchedKw,
      opinionText,
      timeSec
    });
  }

  function loadPack(packId) {
    const pack = PACK_MAP[packId] || PACKS[0];
    if (!pack) return;
    currentPackId = pack.packId;
    answersState = {};
    isSubmitted = false;
    highlightedWord = "";
    packStartTime = Date.now();
    renderPassagePane(pack);
    renderQuizPane(pack);
    renderLibraryGrid();
    document.getElementById("dr-library-drawer").classList.remove("open");
  }

  // Library Filter & Grid
  function renderFilterChips() {
    const catRow = document.getElementById("dr-cat-filters");
    catRow.innerHTML = "";
    Object.entries(CATEGORY_LABELS).forEach(([catKey, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dr-filter-chip" + (activeFilterCat === catKey ? " active" : "");
      b.textContent = label;
      b.onclick = () => {
        activeFilterCat = catKey;
        renderFilterChips();
        renderLibraryGrid();
      };
      catRow.appendChild(b);
    });
  }

  function renderLibraryGrid() {
    const grid = document.getElementById("dr-pack-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const q = searchQuery.toLowerCase().trim();
    const filtered = PACKS.filter((p) => {
      if (activeFilterCat !== "all" && p.category !== activeFilterCat) return false;
      if (activeFilterDiff !== "all" && p.difficulty !== activeFilterDiff) return false;
      if (q && !(p.packId.toLowerCase().includes(q) || p.titleEn.toLowerCase().includes(q) || (p.titleCn || "").includes(q))) return false;
      return true;
    });

    filtered.forEach((p) => {
      const done = store.completed[p.packId];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dr-pack-tile" + (p.packId === currentPackId ? " current" : "") + (done ? " done" : "");
      btn.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%">` +
          `<span style="font-weight:900;font-size:0.82rem;color:#1b1d4d">${esc(p.packId)} · ${esc(p.category.toUpperCase())}</span>` +
          `<span class="dr-diff-pill ${esc(p.difficulty)}">${esc(p.difficulty)}</span>` +
        `</div>` +
        `<div style="font-weight:900;font-size:0.9rem;color:#0f172a;line-height:1.3">${esc(p.titleEn)}</div>` +
        `<div style="font-size:0.77rem;font-weight:800;color:${done ? "#15803d" : "#64748b"}">` +
          (done ? `✓ Completed · ${done.scorePct}%` : esc(p.titleCn || "Tap to read & answer →")) +
        `</div>`;
      btn.onclick = () => loadPack(p.packId);
      grid.appendChild(btn);
    });
  }

  // Wire Controls
  seatSel.addEventListener("change", () => {
    store.seat = seatSel.value;
    saveStore(store);
    if (store.seat) {
      const assigned = pickAssignedPackForSeat(store.seat);
      refreshAssignmentBar(assigned, "", false);
      if (!urlPack) loadPack(assigned);
    } else {
      refreshAssignmentBar("", "", false);
    }
  });

  pinInp.addEventListener("input", () => {
    store.pin = pinInp.value.replace(/\D/g, "").slice(0, 4);
    pinInp.value = store.pin;
    saveStore(store);
  });

  document.getElementById("dr-my-today-btn").addEventListener("click", async () => {
    if (!store.seat) {
      seatSel.focus();
      return;
    }
    const apiUrl = getApiUrl();
    if (apiUrl) {
      try {
        const u = `${apiUrl}?action=assignment&seat=${encodeURIComponent(store.seat)}&pin=${encodeURIComponent(store.pin || "")}`;
        const r = await fetch(u);
        const d = await r.json();
        if (d && d.ok && d.todayPack && PACK_MAP[d.todayPack]) {
          refreshAssignmentBar(d.todayPack, d.catchupPack || "", false);
          loadPack(d.todayPack);
          return;
        }
      } catch (_) {}
    }
    const assigned = pickAssignedPackForSeat(store.seat);
    refreshAssignmentBar(assigned, "", false);
    loadPack(assigned);
  });

  document.getElementById("dr-browse-btn").addEventListener("click", () => {
    document.getElementById("dr-library-drawer").classList.toggle("open");
  });

  document.getElementById("dr-layout-btn").addEventListener("click", (e) => {
    const ws = document.getElementById("dr-workspace");
    if (ws.classList.contains("force-stack")) {
      ws.classList.remove("force-stack");
      ws.classList.add("force-split");
      e.currentTarget.textContent = "◫ Split View";
    } else if (ws.classList.contains("force-split")) {
      ws.classList.remove("force-split");
      e.currentTarget.textContent = "◫ Auto Split";
    } else {
      ws.classList.add("force-stack");
      e.currentTarget.textContent = "▤ Stacked View";
    }
  });

  document.getElementById("dr-toggle-zh").addEventListener("click", () => {
    store.hideZh = !store.hideZh;
    saveStore(store);
    document.getElementById("dr-vocab-box").classList.toggle("hide-zh", store.hideZh);
    document.getElementById("dr-toggle-zh").textContent = store.hideZh ? "👁️ Show 中文" : "👁️ Hide 中文";
  });

  document.querySelectorAll(".dr-font-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.size === store.fontSize);
    btn.addEventListener("click", () => {
      store.fontSize = btn.dataset.size;
      saveStore(store);
      document.querySelectorAll(".dr-font-btn").forEach((b) => b.classList.toggle("active", b === btn));
      if (PACK_MAP[currentPackId]) renderParagraphsOnly(PACK_MAP[currentPackId]);
    });
  });

  document.getElementById("dr-diff-select").addEventListener("change", (e) => {
    activeFilterDiff = e.target.value;
    renderLibraryGrid();
  });

  document.getElementById("dr-search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderLibraryGrid();
  });

  document.getElementById("dr-submit-btn").addEventListener("click", submitCurrentPack);

  // Boot
  refreshTopStats();
  renderFilterChips();
  refreshAssignmentBar(
    urlPack || (store.seat ? pickAssignedPackForSeat(store.seat) : ""),
    urlCatchup,
    !!(urlPack || urlSeat)
  );
  loadPack(currentPackId);
  flushPendingSync();
})();

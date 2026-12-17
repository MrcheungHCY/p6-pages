/* ============================================================================
 * Positive Penguin (正能量企鵝) Frontier Google AI Studio Voice & OCR Client
 * - Zero hardcoded API keys in public repo (AGENTS.md Rule 2)
 * - Auto-discovers & cascades across the newest Frontier Gemini 4 / 3.1 / Pro
 *   models enabled on Aaron's Google AI Studio account:
 *     gemini-4-carbon -> gemini-4-neon -> gemini-4-hydrogen ->
 *     gemini-3.1-pro-preview -> gemini-3-pro -> gemini-3.8-flash ->
 *     gemini-2.5-pro -> gemini-2.5-flash
 * - Supports Server-side Google Apps Script Proxy URL OR This-Device AI Studio Key
 * - Cross-browser MediaRecorder (Chrome/Edge WebM Opus + iPadOS/iOS Safari MP4)
 * - Smart VAD Utterance Detector for Red-Word Trainer, Star Cards & Sky Blaster
 * ============================================================================ */
(function () {
  "use strict";

  const CFG_KEY = "hcy_koupen_voice_api_cfg_v1";
  const DEFAULT_PROXY_URL = "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";

  const FRONTIER_PASSAGE_CASCADE = [
    "gemini-4-carbon",
    "gemini-4-neon",
    "gemini-4-hydrogen",
    "gemini-3.1-pro-preview",
    "gemini-3-pro",
    "gemini-3.8-flash",
    "gemini-2.5-pro",
    "gemini-2.5-flash"
  ];

  const FRONTIER_UTTERANCE_CASCADE = [
    "gemini-4-neon",
    "gemini-4-hydrogen",
    "gemini-4-carbon",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.5-pro",
    "gemini-2.5-flash"
  ];

  let cachedAiStudioModels = null;

  function loadCfg() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem(CFG_KEY) || "{}") || {}; } catch (_) { c = {}; }
    return {
      proxyUrl: String(c.proxyUrl || DEFAULT_PROXY_URL || "").trim(),
      localApiKey: String(c.localApiKey || "").trim(),
      preferredModel: String(c.preferredModel || "auto").trim() || "auto",
      enabled: c.enabled !== false
    };
  }

  function saveCfg(next) {
    const cur = loadCfg();
    const merged = {
      proxyUrl: next.proxyUrl !== undefined ? String(next.proxyUrl || "").trim() : cur.proxyUrl,
      localApiKey: next.localApiKey !== undefined ? String(next.localApiKey || "").trim() : cur.localApiKey,
      preferredModel: next.preferredModel !== undefined ? (String(next.preferredModel || "auto").trim() || "auto") : cur.preferredModel,
      enabled: next.enabled !== undefined ? Boolean(next.enabled) : cur.enabled
    };
    cachedAiStudioModels = null;
    try { localStorage.setItem(CFG_KEY, JSON.stringify(merged)); } catch (_) {}
    refreshStatusBadges();
    return merged;
  }

  function detectKeyProvider(key) {
    const k = String(key || "").trim();
    if (!k) return "none";
    if (/^AIza[0-9A-Za-z\-_]{25,}$/.test(k)) return "gemini";
    if (/^gsk_[0-9A-Za-z\-_]{20,}$/.test(k)) return "groq";
    if (/^sk-[0-9A-Za-z\-_]{20,}$/.test(k)) return "openai";
    return "gemini";
  }

  function isConfigured() {
    const c = loadCfg();
    if (!c.enabled) return false;
    return Boolean(c.proxyUrl || c.localApiKey);
  }

  function getEngineSummary() {
    const c = loadCfg();
    if (!c.enabled) return { active: false, label: "🎙️ Voice Mic Ready" };
    const mdlTag = c.preferredModel && c.preferredModel !== "auto" ? c.preferredModel : "Gemini 4 Frontier";
    if (c.proxyUrl) return { active: true, mode: "proxy", label: `☁️ AI Studio (${mdlTag}) Active` };
    if (c.localApiKey) {
      const p = detectKeyProvider(c.localApiKey);
      const name = p === "gemini" ? `AI Studio · ${mdlTag}`
                 : p === "openai" ? "OpenAI Whisper + GPT-4o"
                 : p === "groq"   ? "Groq Whisper v3 Turbo" : "Cloud AI Key";
      return { active: true, mode: "direct", provider: p, label: `☁️ ${name}` };
    }
    return { active: false, label: "🎙️ Voice Mic Ready" };
  }

  function refreshStatusBadges() {
    const info = getEngineSummary();
    document.querySelectorAll(".js-cloud-voice-badge").forEach((el) => {
      el.textContent = info.label;
      el.classList.toggle("cloud-on", info.active);
    });
  }

  async function discoverAiStudioModels(apiKey, preferFast, preferredModel) {
    const baseOrder = preferFast ? FRONTIER_UTTERANCE_CASCADE.slice() : FRONTIER_PASSAGE_CASCADE.slice();
    if (!cachedAiStudioModels) {
      try {
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", {
          headers: { "x-goog-api-key": apiKey }
        });
        if (res.ok) {
          const data = await res.json();
          const ids = [];
          (data.models || []).forEach((m) => {
            const methods = m.supportedGenerationMethods || [];
            const id = String(m.name || "").replace(/^models\//, "");
            if (methods.includes("generateContent") && /^gemini-/i.test(id) && !/tts|embedding|imagen|veo|aqa/i.test(id)) {
              ids.push(id);
            }
          });
          if (ids.length) cachedAiStudioModels = ids;
        }
      } catch (_) {}
    }

    const chain = [];
    if (preferredModel && preferredModel !== "auto") chain.push(preferredModel);
    if (cachedAiStudioModels && cachedAiStudioModels.length) {
      const avail = new Set(cachedAiStudioModels);
      baseOrder.forEach((id) => {
        if (avail.has(id) && !chain.includes(id)) chain.push(id);
      });
      cachedAiStudioModels.slice().sort().reverse().forEach((id) => {
        if (/^gemini-(4|3)/i.test(id) && !chain.includes(id)) chain.push(id);
      });
    }
    baseOrder.forEach((id) => {
      if (!chain.includes(id)) chain.push(id);
    });
    return chain;
  }

  async function callGeminiFrontierCascade(apiKey, preferredModel, preferFast, parts, expectJson) {
    const chain = await discoverAiStudioModels(apiKey, preferFast, preferredModel);
    let lastErr = "Gemini Frontier call failed";
    const maxTries = Math.min(4, chain.length);

    for (let i = 0; i < maxTries; i++) {
      const mdl = chain[i];
      const genCfg = { temperature: 0.0 };
      if (expectJson) genCfg.responseMimeType = "application/json";
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: genCfg
          })
        });
        if (!res.ok) {
          lastErr = `${mdl} HTTP ${res.status}`;
          continue;
        }
        const data = await res.json();
        const candParts = ((((data.candidates || [])[0] || {}).content || {}).parts || []);
        let outText = "";
        for (let p = 0; p < candParts.length; p++) {
          if (candParts[p] && typeof candParts[p].text === "string" && !candParts[p].thought) {
            outText += candParts[p].text;
          }
        }
        if (!outText && candParts[0] && candParts[0].text) outText = candParts[0].text;
        return { modelUsed: mdl, text: outText };
      } catch (err) {
        lastErr = `${mdl}: ${err && err.message ? err.message : String(err)}`;
      }
    }
    throw new Error(lastErr);
  }

  function pickSupportedAudioMime() {
    if (typeof MediaRecorder === "undefined") return "";
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4;codecs=mp4a.40.2",
      "audio/mp4",
      "audio/ogg;codecs=opus"
    ];
    for (let i = 0; i < candidates.length; i++) {
      try {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(candidates[i])) {
          return candidates[i];
        }
      } catch (_) {}
    }
    return "";
  }

  function normalizeBaseAudioMime(mime) {
    const m = String(mime || "audio/webm").split(";")[0].trim().toLowerCase();
    if (m.includes("mp4") || m.includes("m4a") || m.includes("aac")) return "audio/mp4";
    if (m.includes("ogg")) return "audio/ogg";
    if (m.includes("wav")) return "audio/wav";
    return "audio/webm";
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onerror = () => reject(new Error("Failed to read recorded audio."));
      r.onload = () => {
        const res = String(r.result || "");
        const comma = res.indexOf(",");
        resolve(comma !== -1 ? res.slice(comma + 1) : res);
      };
      r.readAsDataURL(blob);
    });
  }

  function base64ToBlob(b64, mimeType) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mimeType });
  }

  function cleanJsonFence(s) {
    return String(s || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  // ---------- Cloud REST Calls ----------

  async function callProxy(payload) {
    const c = loadCfg();
    payload.preferredModel = c.preferredModel || "auto";
    const res = await fetch(c.proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Proxy HTTP " + res.status);
    const data = await res.json();
    if (!data || data.ok === false) {
      throw new Error((data && data.error) || "proxy_unavailable");
    }
    return data;
  }

  async function gradePassageDirect(audioB64, mimeType, tokens, scriptText, key, preferredModel) {
    const provider = detectKeyProvider(key);
    const cleanMime = normalizeBaseAudioMime(mimeType);

    if (provider === "gemini") {
      const indexed = tokens.map((t, i) => `${i}:${t.clean}`).join(" | ");
      const prompt =
        "You are an encouraging, phonetically precise Hong Kong Primary 6 secondary-school interview speaking examiner & coach.\n" +
        "Listen carefully to the attached student audio reading this Self-Introduction script.\n\n" +
        "REFERENCE TOKENS (index:word):\n" + indexed + "\n\n" +
        "STRICT HK CANTONESE & PUTONGHUA-ACCENT INTERVIEW GRADING RULES:\n" +
        "1. NEVER hallucinate or auto-complete unread words. Any word the student skipped, stopped before reaching, or did not say aloud MUST be in `redIndices`.\n" +
        "2. MUST flag in `redIndices` all genuine pronunciation, Cantonese-accent, and Putonghua-accent phonetic mistakes:\n" +
        "   - Putonghua-accented over-dragged / buzzing 'szzzz' sibilant tails or added '-si/-zi' apical vowel syllables on -s, -es, -ce, -se, -x (e.g. is->iszzzz, years->yearszzzz, once->onceszzzz, importance->importanceszzzz, nice->naiszzzz, dance->danszzzz, books->bookszzzz)\n" +
        "   - th substitutions: Cantonese th->f/d (math->maf, thank->fank, think->fink, fifth->fif, with->wif, three->free, although->aldough) AND Putonghua th->s/z (thank->sank, think->sink, three->sree, this->zis, with->wiszzz, them->zem)\n" +
        "   - v->w/f confusion (develop->dewelop, everywhere->ewerywhere, very->wery) and dropped r/l in clusters (practising->pactising, professional->pofessional, problems->poblem, library->libary)\n" +
        "   - dropped plural -s/-es, past -ed, or final -t/-d/-k consonants (years->year, participated->participate, learned->learn, difficult->difficul), OR heavy added '-uh/-de' vowel tails after final stops\n" +
        "   - wrong vowel/homograph pronunciation (e.g. verb live spoken as /laiv/ instead of /liv/).\n" +
        "3. Keep clearly pronounced words GREEN even if the student has natural Cantonese or Putonghua rhythm/intonation (when phonemes and crisp short final -s are accurate), and accept natural pronunciation of HK/Chinese proper names (Tsuen Wan, Ho Chuen Yiu, Shek Wai Kok, personal names).\n" +
        "4. For up to 14 red words, add a short 4-10 word pronunciation tip in `tips` keyed by token index string (for 'szzzz' dragging, say: \"Keep final -s short and light — don't drag szzzz!\").\n" +
        "5. Provide `transcript` (verbatim words/sounds heard) and `coachNote` (1 warm encouraging English sentence).\n" +
        "Return ONLY JSON: {\"transcript\":\"...\",\"redIndices\":[],\"tips\":{},\"coachNote\":\"...\"}";

      const out = await callGeminiFrontierCascade(
        key,
        preferredModel,
        false,
        [{ inlineData: { mimeType: cleanMime, data: audioB64 } }, { text: prompt }],
        true
      );
      const parsed = JSON.parse(cleanJsonFence(out.text || "{}"));
      const redSet = new Set((parsed.redIndices || []).map(Number));
      const cleanTx = String(parsed.transcript || "").trim();
      const statuses = !cleanTx
        ? tokens.map(() => "red")
        : tokens.map((_, i) => (redSet.has(i) ? "red" : "green"));
      return {
        ok: true,
        engine: out.modelUsed,
        transcript: cleanTx,
        wordStatuses: statuses,
        tipsByIndex: parsed.tips || {},
        coachNote: parsed.coachNote || ""
      };
    }

    const isGroq = provider === "groq";
    const endpoint = isGroq
      ? "https://api.groq.com/openai/v1/audio/transcriptions"
      : "https://api.openai.com/v1/audio/transcriptions";
    const ext = cleanMime.includes("mp4") ? "m4a" : cleanMime.includes("ogg") ? "ogg" : "webm";
    const fd = new FormData();
    fd.append("file", base64ToBlob(audioB64, cleanMime), "speech." + ext);
    fd.append("model", isGroq ? "whisper-large-v3-turbo" : "gpt-4o-mini-transcribe");
    fd.append("language", "en");
    fd.append("temperature", "0");
    const proper = (String(scriptText || "").match(/\b[A-Z][a-z]{2,}\b/g) || []).slice(0, 12);
    if (proper.length) fd.append("prompt", "Proper names: " + Array.from(new Set(proper)).join(", "));

    let res = await fetch(endpoint, { method: "POST", headers: { Authorization: "Bearer " + key }, body: fd });
    if (!res.ok && !isGroq) {
      const fd2 = new FormData();
      fd2.append("file", base64ToBlob(audioB64, cleanMime), "speech." + ext);
      fd2.append("model", "whisper-1");
      fd2.append("language", "en");
      fd2.append("temperature", "0");
      res = await fetch(endpoint, { method: "POST", headers: { Authorization: "Bearer " + key }, body: fd2 });
    }
    if (!res.ok) throw new Error("Whisper HTTP " + res.status);
    const data = await res.json();
    return {
      ok: true,
      engine: isGroq ? "groq-whisper-v3-turbo" : "openai-whisper",
      transcript: String(data.text || "").trim(),
      wordStatuses: null,
      tipsByIndex: {}
    };
  }

  async function verifyUtteranceDirect(audioB64, mimeType, targets, key, preferredModel) {
    const provider = detectKeyProvider(key);
    const cleanMime = normalizeBaseAudioMime(mimeType);

    if (provider === "gemini") {
      const prompt =
        "Listen carefully to this short Hong Kong Primary 6 English student audio clip.\n" +
        (targets && targets.length ? `Candidate items on screen: ${JSON.stringify(targets.slice(0, 16))}\n` : "") +
        "1. Put ONLY genuinely spoken English words in `transcript` (empty string if silence/noise).\n" +
        "2. If the student clearly pronounced one of the candidate items (with crisp endings — NO dropped -s/-ed, NO th->f/d/s/z or v->w error, and NO Putonghua over-dragged 'szzzz' / '-si' tail on final -s/-ce/-se), set `matchedTarget` to that exact candidate string and `clear` to true.\n" +
        "3. If they attempted a candidate item with unclear pronunciation, dropped ending, or dragged 'szzzz' tail, set `clear` to false and give a short 4-8 word `tip`.\n" +
        "Return ONLY JSON: {\"transcript\":\"...\",\"matchedTarget\":\"...\",\"clear\":true,\"tip\":\"\"}";

      const out = await callGeminiFrontierCascade(
        key,
        preferredModel,
        true,
        [{ inlineData: { mimeType: cleanMime, data: audioB64 } }, { text: prompt }],
        true
      );
      const parsed = JSON.parse(cleanJsonFence(out.text || "{}"));
      return {
        ok: true,
        engine: out.modelUsed,
        transcript: String(parsed.transcript || "").trim(),
        matchedTarget: String(parsed.matchedTarget || "").trim(),
        clear: Boolean(parsed.clear),
        tip: String(parsed.tip || "").trim()
      };
    }

    const isGroq = provider === "groq";
    const endpoint = isGroq
      ? "https://api.groq.com/openai/v1/audio/transcriptions"
      : "https://api.openai.com/v1/audio/transcriptions";
    const ext = cleanMime.includes("mp4") ? "m4a" : cleanMime.includes("ogg") ? "ogg" : "webm";
    const fd = new FormData();
    fd.append("file", base64ToBlob(audioB64, cleanMime), "word." + ext);
    fd.append("model", isGroq ? "whisper-large-v3-turbo" : "whisper-1");
    fd.append("language", "en");
    fd.append("temperature", "0");
    const res = await fetch(endpoint, { method: "POST", headers: { Authorization: "Bearer " + key }, body: fd });
    if (!res.ok) throw new Error("Whisper HTTP " + res.status);
    const data = await res.json();
    const tx = String(data.text || "").trim();
    return { ok: true, engine: isGroq ? "groq-whisper" : "openai-whisper", transcript: tx, matchedTarget: "", clear: Boolean(tx), tip: "" };
  }

  async function ocrImageDirect(imgB64, mimeType, key, preferredModel) {
    const provider = detectKeyProvider(key);
    const prompt =
      "Transcribe ONLY the student's English self-introduction passage from this photo (handwritten or printed worksheet). " +
      "Ignore worksheet titles, instructions, or Chinese notes. Preserve paragraph breaks accurately. Return plain English text only.";

    if (provider === "gemini") {
      const out = await callGeminiFrontierCascade(
        key,
        preferredModel,
        false,
        [{ inlineData: { mimeType, data: imgB64 } }, { text: prompt }],
        false
      );
      return { ok: true, engine: out.modelUsed, text: String(out.text || "").trim() };
    }

    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.0,
          messages: [{
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: `data:${mimeType};base64,${imgB64}` } }
            ]
          }]
        })
      });
      if (!res.ok) throw new Error("OpenAI Vision HTTP " + res.status);
      const data = await res.json();
      const txt = (((data.choices || [])[0] || {}).message || {}).content || "";
      return { ok: true, engine: "gpt-4o-mini-vision", text: String(txt).trim() };
    }

    return { ok: false, error: "PROVIDER_HAS_NO_VISION" };
  }

  // ---------- Public High-Level Cloud Methods ----------

  async function gradePassageAudio(blob, tokens, scriptText) {
    if (!isConfigured() || !blob || blob.size < 600) return null;
    const c = loadCfg();
    const audioB64 = await blobToBase64(blob);
    const mimeType = blob.type || "audio/webm";
    if (c.proxyUrl) {
      return await callProxy({
        action: "grade_passage",
        audioBase64: audioB64,
        mimeType,
        tokens: tokens.map((t, i) => ({ idx: i, clean: t.clean, norm: t.norm })),
        scriptText
      });
    }
    if (c.localApiKey) {
      return await gradePassageDirect(audioB64, mimeType, tokens, scriptText, c.localApiKey, c.preferredModel);
    }
    return null;
  }

  async function verifySpokenUtterance(blob, targets) {
    if (!isConfigured() || !blob || blob.size < 450) return null;
    const c = loadCfg();
    const audioB64 = await blobToBase64(blob);
    const mimeType = blob.type || "audio/webm";
    if (c.proxyUrl) {
      return await callProxy({
        action: "verify_utterance",
        audioBase64: audioB64,
        mimeType,
        targets: targets || []
      });
    }
    if (c.localApiKey) {
      return await verifyUtteranceDirect(audioB64, mimeType, targets || [], c.localApiKey, c.preferredModel);
    }
    return null;
  }

  async function ocrScriptPhoto(dataUrl) {
    if (!isConfigured() || !dataUrl) return null;
    const c = loadCfg();
    const comma = dataUrl.indexOf(",");
    const imgB64 = comma !== -1 ? dataUrl.slice(comma + 1) : dataUrl;
    const mimeMatch = dataUrl.match(/^data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    if (c.proxyUrl) {
      return await callProxy({ action: "ocr_image", imageBase64: imgB64, mimeType });
    }
    if (c.localApiKey) {
      return await ocrImageDirect(imgB64, mimeType, c.localApiKey, c.preferredModel);
    }
    return null;
  }

  async function createPassageRecorder(onLevel) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      return null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
    const mime = pickSupportedAudioMime();
    const opts = mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 };
    const rec = new MediaRecorder(stream, opts);
    const chunks = [];

    // Attach lightweight Web Audio RMS level meter so students on iPad Chrome & Safari visually see their voice recording live!
    let levelRaf = null;
    let levelSrc = null;
    if (typeof onLevel === "function") {
      try {
        const ctx = (window.__koupenVadCtx = window.__koupenVadCtx || new (window.AudioContext || window.webkitAudioContext)());
        if (ctx.state === "suspended") ctx.resume();
        levelSrc = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        levelSrc.connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const pollLevel = () => {
          if (rec.state === "inactive") return;
          an.getByteFrequencyData(buf);
          let sum = 0;
          for (let i = 2; i < 44; i++) sum += buf[i];
          const pct = Math.min(100, Math.round((sum / (42 * 115)) * 100));
          onLevel(pct);
          levelRaf = requestAnimationFrame(pollLevel);
        };
        levelRaf = requestAnimationFrame(pollLevel);
      } catch (_) {}
    }

    function stopMeter() {
      if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
      if (levelSrc) { try { levelSrc.disconnect(); } catch (_) {} levelSrc = null; }
    }

    rec.ondataavailable = (ev) => {
      if (!ev.data || ev.data.size === 0) return;
      if (typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) return;
      chunks.push(ev.data);
    };
    rec.start(350);

    return {
      stopAndCollect: () => new Promise((resolve) => {
        stopMeter();
        if (rec.state === "inactive") {
          stream.getTracks().forEach((t) => t.stop());
          resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || mime || "audio/webm" }) : null);
          return;
        }
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || mime || "audio/webm" }) : null);
        };
        try { rec.stop(); } catch (_) {
          stream.getTracks().forEach((t) => t.stop());
          resolve(null);
        }
      }),
      cancel: () => {
        stopMeter();
        try { if (rec.state !== "inactive") rec.stop(); } catch (_) {}
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }

  async function startVadUtteranceWatcher(options) {
    if (!isConfigured() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      return null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
    const ctx = (window.__koupenVadCtx = window.__koupenVadCtx || new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === "suspended") await ctx.resume();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);

    const mime = pickSupportedAudioMime();
    let active = true;
    let clipRec = null;
    let clipChunks = [];
    let speaking = false;
    let speechStartTs = 0;
    let lastLoudTs = 0;
    let rafId = null;

    function beginClip() {
      if (!active || clipRec) return;
      clipChunks = [];
      try {
        clipRec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
        clipRec.ondataavailable = (e) => { if (e.data && e.data.size > 0) clipChunks.push(e.data); };
        clipRec.start(150);
      } catch (_) { clipRec = null; }
    }

    function finalizeClip(discardOnly) {
      const r = clipRec;
      const localChunks = clipChunks.slice();
      clipRec = null;
      clipChunks = [];
      speaking = false;
      if (!r) return;
      r.onstop = async () => {
        if (discardOnly || !active || !localChunks.length) return;
        const blob = new Blob(localChunks, { type: r.mimeType || mime || "audio/webm" });
        if (blob.size < 500) return;
        try {
          if (options.onStatus) options.onStatus("☁️ Frontier AI checking pronunciation…");
          const targets = options.getTargets ? options.getTargets() : [];
          const res = await verifySpokenUtterance(blob, targets);
          if (!active || !res || !res.ok) return;
          if (options.onResult) options.onResult(res);
        } catch (_) {}
      };
      try { if (r.state !== "inactive") r.stop(); } catch (_) {}
    }

    const freqBuf = new Uint8Array(analyser.frequencyBinCount);
    function tick() {
      if (!active) return;
      const now = performance.now();
      const gated = typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice();
      if (gated) {
        if (speaking || clipRec) finalizeClip(true);
        rafId = requestAnimationFrame(tick);
        return;
      }

      analyser.getByteFrequencyData(freqBuf);
      let sum = 0;
      for (let i = 2; i < 52; i++) sum += freqBuf[i];
      const avg = sum / 50;

      if (!speaking) {
        if (avg >= 30) {
          speaking = true;
          speechStartTs = now;
          lastLoudTs = now;
          beginClip();
        }
      } else {
        if (avg >= 23) lastLoudTs = now;
        const silenceMs = now - lastLoudTs;
        const durMs = now - speechStartTs;
        if ((silenceMs >= 480 && durMs >= 360) || durMs >= 3600) {
          finalizeClip(false);
        } else if (silenceMs >= 480 && durMs < 360) {
          finalizeClip(true);
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    return {
      stop: () => {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        if (clipRec) finalizeClip(true);
        try { src.disconnect(); } catch (_) {}
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }

  window.KoupenCloudVoice = {
    loadCfg,
    saveCfg,
    isConfigured,
    getEngineSummary,
    refreshStatusBadges,
    gradePassageAudio,
    verifySpokenUtterance,
    ocrScriptPhoto,
    createPassageRecorder,
    startVadUtteranceWatcher
  };
})();

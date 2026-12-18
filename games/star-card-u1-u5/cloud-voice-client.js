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

  function isAppleMobileDevice() {
    const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    return /\b(iPad|iPhone|iPod|CriOS|FxiOS|EdgiOS)\b/i.test(ua)
      || (/Macintosh/i.test(ua) && typeof navigator !== "undefined" && Number(navigator.maxTouchPoints || 0) > 1);
  }

  function unlockAudioForRecording() {
    try {
      if (typeof navigator !== "undefined" && navigator.audioSession) {
        navigator.audioSession.type = "play-and-record";
      }
    } catch (_) {}
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = (window.__koupenVadCtx = window.__koupenVadCtx || new AC());
        if (ctx.state === "suspended") ctx.resume();
      }
    } catch (_) {}
  }

  async function requestMicStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const err = new Error("Microphone API unavailable (please open over https:// in Safari or Chrome).");
      err.name = "InsecureOrUnsupportedError";
      throw err;
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
    } catch (err) {
      const nm = String((err && err.name) || "");
      if (nm === "OverconstrainedError" || nm === "ConstraintNotSatisfiedError" || nm === "TypeError") {
        return await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      throw err;
    }
  }

  function downsampleFloat32ToInt16(floatBuf, inRate, outRate) {
    if (!floatBuf || !floatBuf.length) return new Int16Array(0);
    if (!inRate || inRate <= outRate) {
      const direct = new Int16Array(floatBuf.length);
      for (let i = 0; i < floatBuf.length; i++) {
        const s = Math.max(-1, Math.min(1, floatBuf[i]));
        direct[i] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
      }
      return direct;
    }
    const ratio = inRate / outRate;
    const outLen = Math.max(1, Math.floor(floatBuf.length / ratio));
    const out = new Int16Array(outLen);
    let inOffset = 0;
    for (let i = 0; i < outLen; i++) {
      const nextOffset = Math.min(floatBuf.length, Math.round((i + 1) * ratio));
      let acc = 0;
      let cnt = 0;
      for (let j = inOffset; j < nextOffset; j++) {
        acc += floatBuf[j];
        cnt++;
      }
      const sample = cnt > 0 ? (acc / cnt) : floatBuf[Math.min(floatBuf.length - 1, inOffset)];
      const clamped = Math.max(-1, Math.min(1, sample));
      out[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
      inOffset = nextOffset;
    }
    return out;
  }

  function encodeWavInt16Chunks(chunks, sampleRate) {
    let totalSamples = 0;
    for (let i = 0; i < chunks.length; i++) totalSamples += chunks[i].length;
    const dataBytes = totalSamples * 2;
    const buf = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buf);
    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);
    let byteOff = 44;
    for (let c = 0; c < chunks.length; c++) {
      const arr = chunks[c];
      for (let k = 0; k < arr.length; k++) {
        view.setInt16(byteOff, arr[k], true);
        byteOff += 2;
      }
    }
    return new Blob([buf], { type: "audio/wav" });
  }

  function createSafeMediaRecorder(stream) {
    if (typeof MediaRecorder === "undefined") return null;
    const appleMobile = isAppleMobileDevice();
    // CRITICAL iPadOS WebKit Fix:
    // Never pass `audioBitsPerSecond: 32000` with MP4/AAC — Apple's CoreAudio AAC hardware encoder
    // rejects 32 kbps at 44.1/48 kHz and throws NotSupportedError / InvalidModificationError!
    // Try zero-option browser default first on Apple WebKit so CoreAudio picks its exact hardware profile.
    const optionTrials = [];
    if (!appleMobile) {
      try {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          optionTrials.push({ mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 48000 });
        } else if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm")) {
          optionTrials.push({ mimeType: "audio/webm" });
        }
      } catch (_) {}
    }
    optionTrials.push(undefined);
    try {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")) {
        optionTrials.push({ mimeType: "audio/mp4" });
      }
    } catch (_) {}
    try {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm")) {
        optionTrials.push({ mimeType: "audio/webm" });
      }
    } catch (_) {}

    for (let i = 0; i < optionTrials.length; i++) {
      try {
        const rec = optionTrials[i] ? new MediaRecorder(stream, optionTrials[i]) : new MediaRecorder(stream);
        return rec;
      } catch (_) {}
    }
    return null;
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
    unlockAudioForRecording();
    const stream = await requestMicStream();

    let rec = null;
    const chunks = [];
    const pcmChunks = [];
    let pcmSamples = 0;
    const TARGET_WAV_RATE = 16000;
    const MAX_WAV_SAMPLES = TARGET_WAV_RATE * 180; // 3-minute safety ceiling

    let audioSrc = null;
    let procNode = null;
    let muteGain = null;
    let levelRaf = null;
    let analyser = null;
    let stopped = false;

    try {
      // 1) Parallel Web Audio 16 kHz Mono WAV Capture + Live Voice-Level Meter
      //    Guarantees 100% real voice capture on iPad Chrome (WKWebView) & iPad Safari
      //    even if MediaRecorder throws or yields 0-byte MP4 chunks!
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          const ctx = (window.__koupenVadCtx = window.__koupenVadCtx || new AC());
          if (ctx.state === "suspended") {
            try { await ctx.resume(); } catch (_) {}
          }
          audioSrc = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          audioSrc.connect(analyser);

          if (ctx.createScriptProcessor) {
            procNode = ctx.createScriptProcessor(4096, 1, 1);
            muteGain = ctx.createGain();
            muteGain.gain.value = 0;
            audioSrc.connect(procNode);
            procNode.connect(muteGain);
            muteGain.connect(ctx.destination);

            procNode.onaudioprocess = (ev) => {
              if (stopped) return;
              const chan = ev.inputBuffer.getChannelData(0);
              let sq = 0;
              for (let i = 0; i < chan.length; i += 4) sq += chan[i] * chan[i];
              const rms = Math.sqrt(sq / Math.max(1, Math.ceil(chan.length / 4)));
              if (typeof onLevel === "function") {
                const pct = Math.min(100, Math.round(rms * 420));
                onLevel(pct);
              }
              if (typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) return;
              if (pcmSamples < MAX_WAV_SAMPLES) {
                const i16 = downsampleFloat32ToInt16(chan, ctx.sampleRate || 48000, TARGET_WAV_RATE);
                if (i16.length) {
                  pcmChunks.push(i16);
                  pcmSamples += i16.length;
                }
              }
            };
          } else if (typeof onLevel === "function") {
            const buf = new Uint8Array(analyser.frequencyBinCount);
            const pollLevel = () => {
              if (stopped) return;
              analyser.getByteFrequencyData(buf);
              let sum = 0;
              for (let i = 2; i < 44; i++) sum += buf[i];
              onLevel(Math.min(100, Math.round((sum / (42 * 115)) * 100)));
              levelRaf = requestAnimationFrame(pollLevel);
            };
            levelRaf = requestAnimationFrame(pollLevel);
          }
        } catch (_) {}
      }

      // 2) Safe Native MediaRecorder (Zero forced 32kbps AAC crash on iPadOS WebKit!)
      rec = createSafeMediaRecorder(stream);
      if (rec) {
        rec.ondataavailable = (ev) => {
          if (!ev.data || ev.data.size === 0) return;
          if (typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice()) return;
          chunks.push(ev.data);
        };
        try {
          rec.start(500);
        } catch (_) {
          try { rec.start(); } catch (_2) { rec = null; }
        }
      }

      if (!rec && !procNode) {
        stream.getTracks().forEach((t) => t.stop());
        const err = new Error("Audio recording engine could not initialize on this browser.");
        err.name = "RecorderUnavailableError";
        throw err;
      }
    } catch (setupErr) {
      stream.getTracks().forEach((t) => t.stop());
      throw setupErr;
    }

    function teardownGraph() {
      stopped = true;
      if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
      if (procNode) {
        try { procNode.onaudioprocess = null; procNode.disconnect(); } catch (_) {}
        procNode = null;
      }
      if (muteGain) { try { muteGain.disconnect(); } catch (_) {} muteGain = null; }
      if (analyser) { try { analyser.disconnect(); } catch (_) {} analyser = null; }
      if (audioSrc) { try { audioSrc.disconnect(); } catch (_) {} audioSrc = null; }
    }

    function buildBestBlob() {
      const recMime = (rec && rec.mimeType) ? rec.mimeType : (isAppleMobileDevice() ? "audio/mp4" : "audio/webm");
      const mediaBlob = chunks.length ? new Blob(chunks, { type: recMime }) : null;
      if (mediaBlob && mediaBlob.size >= 1400) return mediaBlob;
      const wavBlob = pcmSamples >= 2400 ? encodeWavInt16Chunks(pcmChunks, TARGET_WAV_RATE) : null;
      if (wavBlob && wavBlob.size >= 1400) return wavBlob;
      return (wavBlob && wavBlob.size > (mediaBlob ? mediaBlob.size : 0)) ? wavBlob : (mediaBlob || wavBlob || null);
    }

    return {
      stopAndCollect: () => new Promise((resolve) => {
        teardownGraph();
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          try { stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
          resolve(buildBestBlob());
        };

        if (!rec || rec.state === "inactive") {
          finish();
          return;
        }
        const safetyTimer = setTimeout(finish, 900);
        rec.onstop = () => {
          clearTimeout(safetyTimer);
          finish();
        };
        try {
          if (rec.state === "recording" && typeof rec.requestData === "function") {
            try { rec.requestData(); } catch (_) {}
          }
          rec.stop();
        } catch (_) {
          clearTimeout(safetyTimer);
          finish();
        }
      }),
      cancel: () => {
        teardownGraph();
        try { if (rec && rec.state !== "inactive") rec.stop(); } catch (_) {}
        try { stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      }
    };
  }

  async function startVadUtteranceWatcher(options) {
    if (!isConfigured()) return null;
    unlockAudioForRecording();
    const stream = await requestMicStream();

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      stream.getTracks().forEach((t) => t.stop());
      return null;
    }
    const ctx = (window.__koupenVadCtx = window.__koupenVadCtx || new AC());
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }

    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(2048, 1, 1);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(proc);
    proc.connect(mute);
    mute.connect(ctx.destination);

    const TARGET_RATE = 16000;
    const PRE_ROLL_MAX_CHUNKS = 3; // ~250ms pre-roll so initial th- / s- / p- consonants are never clipped!
    let preRoll = [];
    let uttChunks = [];
    let uttSamples = 0;
    let active = true;
    let speaking = false;
    let speechStartTs = 0;
    let lastLoudTs = 0;

    async function shipUtterance(chunksToSend) {
      if (!active || !chunksToSend.length) return;
      const wavBlob = encodeWavInt16Chunks(chunksToSend, TARGET_RATE);
      if (wavBlob.size < 900) return;
      try {
        if (options && options.onStatus) options.onStatus("☁️ Frontier AI checking pronunciation…");
        const targets = (options && options.getTargets) ? options.getTargets() : [];
        const res = await verifySpokenUtterance(wavBlob, targets);
        if (!active || !res || !res.ok) return;
        if (options && options.onResult) options.onResult(res);
      } catch (_) {}
    }

    proc.onaudioprocess = (ev) => {
      if (!active) return;
      const gated = typeof window.isMicGatedByModelVoice === "function" && window.isMicGatedByModelVoice();
      if (gated) {
        speaking = false;
        uttChunks = [];
        uttSamples = 0;
        preRoll = [];
        return;
      }

      const chan = ev.inputBuffer.getChannelData(0);
      let sq = 0;
      for (let i = 0; i < chan.length; i += 2) sq += chan[i] * chan[i];
      const rms = Math.sqrt(sq / Math.max(1, Math.ceil(chan.length / 2)));
      const i16 = downsampleFloat32ToInt16(chan, ctx.sampleRate || 48000, TARGET_RATE);
      const now = performance.now();

      if (!speaking) {
        if (rms >= 0.017) {
          speaking = true;
          speechStartTs = now;
          lastLoudTs = now;
          uttChunks = preRoll.slice();
          uttSamples = 0;
          for (let p = 0; p < uttChunks.length; p++) uttSamples += uttChunks[p].length;
          uttChunks.push(i16);
          uttSamples += i16.length;
          preRoll = [];
        } else {
          preRoll.push(i16);
          if (preRoll.length > PRE_ROLL_MAX_CHUNKS) preRoll.shift();
        }
      } else {
        uttChunks.push(i16);
        uttSamples += i16.length;
        if (rms >= 0.012) lastLoudTs = now;
        const silenceMs = now - lastLoudTs;
        const durMs = now - speechStartTs;
        if ((silenceMs >= 460 && durMs >= 320) || durMs >= 3600) {
          const captured = uttChunks.slice();
          speaking = false;
          uttChunks = [];
          uttSamples = 0;
          if (captured.length && durMs >= 320) {
            shipUtterance(captured);
          }
        } else if (silenceMs >= 460 && durMs < 320) {
          speaking = false;
          uttChunks = [];
          uttSamples = 0;
        }
      }
    };

    return {
      stop: () => {
        active = false;
        speaking = false;
        uttChunks = [];
        preRoll = [];
        try { proc.onaudioprocess = null; proc.disconnect(); } catch (_) {}
        try { mute.disconnect(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
        try { stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      }
    };
  }

  window.KoupenCloudVoice = {
    loadCfg,
    saveCfg,
    isConfigured,
    isAppleMobileDevice,
    unlockAudioForRecording,
    getEngineSummary,
    refreshStatusBadges,
    gradePassageAudio,
    verifySpokenUtterance,
    ocrScriptPhoto,
    createPassageRecorder,
    startVadUtteranceWatcher
  };
})();

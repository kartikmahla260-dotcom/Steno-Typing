(() => {
  const PASSAGES = {
    english1: [
      "Success in modern business comes from clear communication, consistent practice, and smart execution. Every team that measures progress carefully improves speed without losing quality.",
      "Companies rely on accurate reports and fast documentation to serve clients better. Practicing daily builds muscle memory and keeps errors close to zero.",
      "Effective leaders listen carefully, plan ahead, and support their team through every challenge. Strong habits create lasting growth for any organization."
    ],
    english2: [
      "Clean code and reliable systems depend on attention to detail. Developers who type smoothly can focus more on solving real problems rather than searching for keys.",
      "Cloud platforms, smart automation, and modern web applications connect people across the world in milliseconds. Fast typing turns ideas into working products quickly.",
      "Regular keyboard practice improves both focus and accuracy during daily work. Good posture and steady rhythm help prevent fatigue over long sessions."
    ],
    english3: [
      "Dear Sir, thank you for your prompt reply regarding our annual service agreement. We are pleased to confirm that the updated schedule will take effect from Monday morning.",
      "With reference to your recent inquiry, our office has prepared the complete project proposal along with timeline estimates and support terms for your review.",
      "Please find attached the signed copy of the monthly statement for your records. Kindly inform our department if any further clarification is required."
    ],
    hindi1: [
      "नियमित अभ्यास से टाइपिंग की गति और सटीकता दोनों में लगातार सुधार होता है। शुरुआत में धीरे और सही लिखने पर ध्यान देना सबसे आवश्यक होता है।",
      "मेहनत और धैर्य से कोई भी कौशल सीखा जा सकता है। प्रतिदिन कुछ मिनट का अभ्यास आपको तेज और आत्मविश्वासी बना सकता है।",
      "सही तकनीक और एकाग्रता के साथ अभ्यास करने से गलतियां कम होती हैं। समय के साथ आपकी उंगलियां कीबोर्ड पर अपने आप चलने लगती हैं।"
    ],
    hindi2: [
      "महोदय, आपके पत्र के संदर्भ में सूचित किया जाता है कि संबंधित दस्तावेजों का परीक्षण पूरा कर लिया गया है तथा आगामी बैठक सोमवार को प्रातः दस बजे निर्धारित की गई है।",
      "कार्यालय के सभी विभागों को निर्देश दिया जाता है कि वे मासिक प्रगति रिपोर्ट समय पर प्रस्तुत करें ताकि वार्षिक समीक्षा कार्य सुचारु रूप से संपन्न हो सके।",
      "आवेदन पत्र के साथ सभी आवश्यक प्रमाण पत्र संलग्न करना अनिवार्य है। अधूरे आवेदन पत्रों पर विभाग द्वारा कोई विचार नहीं किया जाएगा।"
    ]
  };

  const passageBox = document.getElementById("passageBox");
  const typingInput = document.getElementById("typingInput");
  const typingStage = document.getElementById("typingStage");
  const passageSelect = document.getElementById("passageSelect");
  const modeSelect = document.getElementById("modeSelect");
  const nextPassageBtn = document.getElementById("nextPassageBtn");
  const restartBtn = document.getElementById("restartBtn");
  const tryAgainBtn = document.getElementById("tryAgainBtn");
  const langToggle = document.getElementById("langToggle");
  const soundToggle = document.getElementById("soundToggle");
  const bestBadge = document.getElementById("bestBadge");

  const customPanel = document.getElementById("customPanel");
  const customTextInput = document.getElementById("customTextInput");
  const applyCustomBtn = document.getElementById("applyCustomBtn");

  const topTimerPill = document.getElementById("topTimerPill");
  const topTimerText = document.getElementById("topTimerText");
  const timeDisplay = document.getElementById("timeDisplay");
  const timeSubDisplay = document.getElementById("timeSubDisplay");
  const correctWordsDisplay = document.getElementById("correctWordsDisplay");
  const wrongWordsDisplay = document.getElementById("wrongWordsDisplay");
  const wpmDisplay = document.getElementById("wpmDisplay");
  const accuracyDisplay = document.getElementById("accuracyDisplay");
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const resultPanel = document.getElementById("resultPanel");
  const resultStats = document.getElementById("resultStats");
  const mistakeReview = document.getElementById("mistakeReview");
  const statusText = document.getElementById("statusText");

  let currentLang = "hi";
  let passageIndex = 0;
  let targetWords = [];
  let wordNodes = [];
  let timerId = null;
  let startTime = null;
  let elapsedSeconds = 0;
  let finished = false;
  let lastScrolledWordIdx = -1;
  let pendingEval = false;
  let soundEnabled = false;
  let audioCtx = null;
  let prevLen = 0;
  let backspaceCount = 0;
  let bestWpm = Number(localStorage.getItem("advance_steno_best_wpm") || "0");
  let customPassage =
    "Advance Steno helps you master speed and accuracy every day.";

  function updateBestBadge() {
    bestBadge.textContent =
      currentLang === "hi"
        ? `सर्वश्रेष्ठ स्पीड: ${bestWpm} WPM`
        : `Best Speed: ${bestWpm} WPM`;
  }

  function playKeyTone(isError) {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = isError ? "triangle" : "sine";
      osc.frequency.setValueAtTime(isError ? 190 : 540, audioCtx.currentTime);
      gain.gain.setValueAtTime(isError ? 0.06 : 0.028, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (isError ? 0.09 : 0.04));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (isError ? 0.09 : 0.04));
    } catch (_) {
      // Ignore audio restrictions silently
    }
  }

  function formatTime(totalSec) {
    const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function updateTimerDisplays() {
    const mode = modeSelect.value;
    const elapsedStr = formatTime(elapsedSeconds);

    if (mode === "stopwatch") {
      timeDisplay.textContent = elapsedStr;
      timeSubDisplay.textContent =
        currentLang === "hi" ? `बीता समय: ${elapsedStr}` : `Elapsed: ${elapsedStr}`;
      topTimerText.textContent = elapsedStr;
    } else {
      const limit = Number(mode);
      const remaining = Math.max(0, limit - elapsedSeconds);
      const remStr = formatTime(remaining);
      timeDisplay.textContent = remStr;
      timeSubDisplay.textContent =
        currentLang === "hi"
          ? `हो गया: ${elapsedStr} • शेष: ${remStr}`
          : `Elapsed: ${elapsedStr} • Left: ${remStr}`;
      topTimerText.textContent =
        currentLang === "hi"
          ? `${elapsedStr} / ${formatTime(limit)}`
          : `${elapsedStr} / ${formatTime(limit)}`;
    }
  }

  function sanitizePassage(text) {
    return String(text || "")
      .normalize("NFC")
      .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildPassageDOM(text) {
    const cleanText = sanitizePassage(text);
    targetWords = cleanText ? cleanText.split(" ") : [];
    wordNodes = [];
    passageBox.innerHTML = "";

    const fragment = document.createDocumentFragment();
    targetWords.forEach((word) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "word";

      const charSpans = [];
      Array.from(word).forEach((ch) => {
        const chSpan = document.createElement("span");
        chSpan.className = "char";
        chSpan.textContent = ch;
        wordSpan.appendChild(chSpan);
        charSpans.push(chSpan);
      });

      wordNodes.push({
        wordSpan,
        charSpans,
        word,
        lastKey: ""
      });
      fragment.appendChild(wordSpan);
      fragment.appendChild(document.createTextNode(" "));
    });

    passageBox.appendChild(fragment);
  }

  function loadPassage(advance = false) {
    const key = passageSelect.value;
    if (key === "custom") {
      customPanel.classList.remove("hidden");
      buildPassageDOM(customPassage);
      resetSession();
      return;
    }

    customPanel.classList.add("hidden");
    const list = PASSAGES[key] || PASSAGES.english1;
    passageIndex = advance ? (passageIndex + 1) % list.length : passageIndex % list.length;
    buildPassageDOM(list[passageIndex]);
    resetSession();
  }

  function scrollWordIntoViewIfNeeded(activeWordIdx) {
    if (activeWordIdx === lastScrolledWordIdx || finished) return;
    lastScrolledWordIdx = activeWordIdx;

    const activeNode = wordNodes[Math.min(activeWordIdx, wordNodes.length - 1)];
    if (!activeNode) return;

    const el = activeNode.wordSpan;
    const boxTop = passageBox.scrollTop;
    const boxHeight = passageBox.clientHeight;
    const elTop = el.offsetTop - passageBox.offsetTop;
    const elBottom = elTop + el.offsetHeight;

    if (elBottom > boxTop + boxHeight - 28 || elTop < boxTop + 12) {
      passageBox.scrollTo({
        top: Math.max(0, elTop - boxHeight * 0.32),
        behavior: "smooth"
      });
    }
  }

  function evaluateTyping(typedRaw) {
    const endedWithSpace = /\s$/.test(typedRaw);
    const trimmed = typedRaw.trim();
    const typedWords = trimmed.length === 0 ? [] : trimmed.split(/\s+/);

    const activeWordIdx = endedWithSpace
      ? typedWords.length
      : Math.max(0, typedWords.length - 1);

    let correctWords = 0;
    let wrongWords = 0;
    let correctChars = 0;
    let totalTypedChars = 0;
    let currentHasError = false;
    const wrongPairs = [];

    for (let wIdx = 0; wIdx < wordNodes.length; wIdx++) {
      const node = wordNodes[wIdx];
      const { wordSpan, charSpans, word } = node;
      const tWord = typedWords[wIdx];
      const isCompletedWord =
        tWord !== undefined && (wIdx < typedWords.length - 1 || endedWithSpace || finished);
      const isActive = !finished && wIdx === activeWordIdx && !isCompletedWord;

      const cacheKey = `${tWord === undefined ? "__UNDEF__" : tWord}|${isCompletedWord ? 1 : 0}|${isActive ? 1 : 0}`;

      if (tWord === undefined) {
        if (node.lastKey !== cacheKey) {
          node.lastKey = cacheKey;
          wordSpan.className = isActive ? "word word-active" : "word";
          for (let c = 0; c < charSpans.length; c++) {
            charSpans[c].className = isActive && c === 0 ? "char current" : "char";
          }
        }
        continue;
      }

      const tChars = Array.from(tWord);
      const targetChars = Array.from(word);
      totalTypedChars += tChars.length;

      if (isCompletedWord) {
        if (tWord === word) {
          correctWords++;
          correctChars += targetChars.length;
        } else {
          wrongWords++;
          wrongPairs.push({ expected: word, typed: tWord });
          for (let c = 0; c < targetChars.length; c++) {
            if (tChars[c] === targetChars[c]) correctChars++;
          }
        }

        if (node.lastKey !== cacheKey) {
          node.lastKey = cacheKey;
          if (tWord === word) {
            wordSpan.className = "word word-correct";
            for (let c = 0; c < charSpans.length; c++) {
              charSpans[c].className = "char correct";
            }
          } else {
            wordSpan.className = "word word-wrong";
            for (let c = 0; c < charSpans.length; c++) {
              charSpans[c].className =
                tChars[c] === targetChars[c] ? "char" : "char incorrect";
            }
          }
        }
      } else {
        let mismatchInWord = tChars.length > targetChars.length;
        for (let c = 0; c < targetChars.length; c++) {
          if (c < tChars.length) {
            if (tChars[c] === targetChars[c]) {
              correctChars++;
            } else {
              mismatchInWord = true;
            }
          }
        }
        if (mismatchInWord) currentHasError = true;

        if (node.lastKey !== cacheKey) {
          node.lastKey = cacheKey;
          wordSpan.className = mismatchInWord
            ? "word word-active word-wrong"
            : "word word-active";
          for (let c = 0; c < charSpans.length; c++) {
            if (c < tChars.length) {
              charSpans[c].className =
                tChars[c] === targetChars[c] ? "char correct" : "char incorrect";
            } else if (c === tChars.length && !finished) {
              charSpans[c].className = "char current";
            } else {
              charSpans[c].className = "char";
            }
          }
        }
      }
    }

    typingStage.classList.toggle("has-error", currentHasError);
    scrollWordIntoViewIfNeeded(activeWordIdx);

    const completedCount = endedWithSpace
      ? Math.min(typedWords.length, targetWords.length)
      : Math.min(Math.max(0, typedWords.length - 1), targetWords.length);

    const isLastWordTyped =
      typedWords.length >= targetWords.length &&
      (endedWithSpace ||
        (typedWords[targetWords.length - 1] || "").length >=
          Array.from(targetWords[targetWords.length - 1] || "").length);

    const progress = targetWords.length
      ? Math.min(
          100,
          Math.round(
            ((isLastWordTyped ? targetWords.length : completedCount) / targetWords.length) * 100
          )
        )
      : 0;

    const accuracy =
      totalTypedChars === 0
        ? 100
        : Math.max(0, Math.round((correctChars / totalTypedChars) * 100));

    const minutes = Math.max(elapsedSeconds / 60, 1 / 60);
    const wpm = totalTypedChars === 0 ? 0 : Math.round(correctChars / 5 / minutes);

    return {
      correctWords,
      wrongWords,
      currentHasError,
      accuracy,
      wpm,
      progress,
      isLastWordTyped,
      wrongPairs
    };
  }

  function updateUI() {
    const stats = evaluateTyping(typingInput.value);

    correctWordsDisplay.textContent = String(stats.correctWords);
    wrongWordsDisplay.textContent = String(stats.wrongWords);
    wpmDisplay.textContent = String(stats.wpm);
    accuracyDisplay.textContent = `${stats.accuracy}%`;
    progressFill.style.width = `${stats.progress}%`;
    progressLabel.textContent = `${stats.progress}%`;
    updateTimerDisplays();

    if (!finished && stats.isLastWordTyped) {
      finishSession();
    }
  }

  function scheduleUIUpdate() {
    if (pendingEval) return;
    pendingEval = true;
    requestAnimationFrame(() => {
      pendingEval = false;
      updateUI();
    });
  }

  function startTimer() {
    if (timerId !== null || finished) return;
    startTime = Date.now();
    topTimerPill.classList.add("running");
    statusText.textContent = currentLang === "hi" ? "टाइपिंग जारी है..." : "Typing in progress...";

    timerId = setInterval(() => {
      elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
      const mode = modeSelect.value;

      if (mode !== "stopwatch" && elapsedSeconds >= Number(mode)) {
        elapsedSeconds = Number(mode);
        finishSession();
        return;
      }

      updateTimerDisplays();
    }, 250);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    topTimerPill.classList.remove("running");
  }

  function finishSession() {
    finished = true;
    stopTimer();
    typingInput.disabled = true;
    const stats = evaluateTyping(typingInput.value);

    correctWordsDisplay.textContent = String(stats.correctWords);
    wrongWordsDisplay.textContent = String(stats.wrongWords);
    wpmDisplay.textContent = String(stats.wpm);
    accuracyDisplay.textContent = `${stats.accuracy}%`;
    progressFill.style.width = "100%";
    progressLabel.textContent = "100%";
    updateTimerDisplays();

    statusText.textContent = currentLang === "hi" ? "अभ्यास पूरा हुआ" : "Session completed";

    if (stats.wpm > bestWpm) {
      bestWpm = stats.wpm;
      localStorage.setItem("advance_steno_best_wpm", String(bestWpm));
      updateBestBadge();
    }

    const labels =
      currentLang === "hi"
        ? { time: "लगा समय", words: "सही शब्द", wrong: "गलत शब्द", wpm: "स्पीड (WPM)", acc: "सटीकता", back: "बैकस्पेस", review: "गलत हुए शब्द:" }
        : { time: "Time Taken", words: "Correct Words", wrong: "Wrong Words", wpm: "Speed (WPM)", acc: "Accuracy", back: "Backspaces", review: "Words with Mistakes:" };

    resultStats.innerHTML = `
      <div class="result-chip"><span>${labels.time}</span><strong>${formatTime(elapsedSeconds)}</strong></div>
      <div class="result-chip"><span>${labels.words}</span><strong>${stats.correctWords}</strong></div>
      <div class="result-chip"><span>${labels.wrong}</span><strong>${stats.wrongWords}</strong></div>
      <div class="result-chip"><span>${labels.wpm}</span><strong>${stats.wpm}</strong></div>
      <div class="result-chip"><span>${labels.acc}</span><strong>${stats.accuracy}%</strong></div>
      <div class="result-chip"><span>${labels.back}</span><strong>${backspaceCount}</strong></div>
    `;

    if (stats.wrongPairs.length > 0) {
      mistakeReview.innerHTML = `<h3>${labels.review}</h3><div class="mistake-tags">${stats.wrongPairs
        .map((p) => `<span class="mistake-tag">${escapeHtml(p.expected)} → ${escapeHtml(p.typed)}</span>`)
        .join("")}</div>`;
      mistakeReview.classList.remove("hidden");
    } else {
      mistakeReview.classList.add("hidden");
    }

    resultPanel.classList.remove("hidden");
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function resetSession() {
    stopTimer();
    startTime = null;
    elapsedSeconds = 0;
    finished = false;
    lastScrolledWordIdx = -1;
    prevLen = 0;
    backspaceCount = 0;
    typingInput.disabled = false;
    typingInput.value = "";
    typingStage.classList.remove("has-error");
    resultPanel.classList.add("hidden");
    mistakeReview.classList.add("hidden");
    passageBox.scrollTop = 0;

    wordNodes.forEach((n) => (n.lastKey = ""));
    statusText.textContent = currentLang === "hi" ? "टाइप करने के लिए तैयार" : "Ready to type";
    updateUI();
    typingInput.focus();
  }

  typingInput.addEventListener("input", () => {
    const curLen = typingInput.value.length;
    if (curLen < prevLen) {
      backspaceCount++;
    }
    const grew = curLen > prevLen;
    prevLen = curLen;

    if (!finished && curLen > 0) {
      startTimer();
    }
    scheduleUIUpdate();

    if (grew && soundEnabled) {
      requestAnimationFrame(() => {
        playKeyTone(typingStage.classList.contains("has-error"));
      });
    }
  });

  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "🔊" : "🔇";
    if (soundEnabled) playKeyTone(false);
  });

  passageBox.addEventListener("click", () => typingInput.focus());
  passageSelect.addEventListener("change", () => loadPassage(false));
  modeSelect.addEventListener("change", resetSession);

  applyCustomBtn.addEventListener("click", () => {
    const val = sanitizePassage(customTextInput.value);
    if (val.length > 0) {
      customPassage = val;
      customTextInput.value = val;
      buildPassageDOM(customPassage);
      resetSession();
    }
  });

  nextPassageBtn.addEventListener("click", () => loadPassage(true));
  restartBtn.addEventListener("click", resetSession);
  tryAgainBtn.addEventListener("click", resetSession);

  langToggle.addEventListener("click", () => {
    currentLang = currentLang === "hi" ? "en" : "hi";
    document.documentElement.lang = currentLang;
    langToggle.textContent = currentLang === "hi" ? "EN" : "हिंदी";

    document.querySelectorAll("[data-hi][data-en]").forEach((el) => {
      el.textContent = el.getAttribute(`data-${currentLang}`);
    });

    typingInput.placeholder =
      currentLang === "hi"
        ? "यहाँ क्लिक करें और टाइप करना शुरू करें..."
        : "Click here and start typing...";

    updateTimerDisplays();
    updateBestBadge();
  });

  updateBestBadge();
  loadPassage(false);
})();

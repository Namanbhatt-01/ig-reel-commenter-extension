(() => {
  if (window.__igReelCommenterLoaded) return;
  window.__igReelCommenterLoaded = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (min, max) => Math.floor(min + Math.random() * (max - min));

  function updateSidePill(text, showStop = true) {
    let pill = document.getElementById('ig-commenter-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'ig-commenter-pill';
      pill.style.cssText = [
        'position:fixed',
        'top:16px',
        'left:16px',
        'z-index:999999',
        'background:rgba(20,20,24,0.9)',
        'color:#fff',
        'padding:8px 14px',
        'border-radius:999px',
        'font:600 12px/1.3 -apple-system,sans-serif',
        'display:flex',
        'align-items:center',
        'gap:10px',
        'box-shadow:0 6px 20px rgba(0,0,0,0.35)',
        'border:1px solid rgba(255,255,255,0.15)'
      ].join(';');
      document.body.appendChild(pill);
    }
    pill.textContent = '';
    const label = document.createElement('span');
    label.textContent = text;
    pill.appendChild(label);
    if (showStop) {
      const stopBtn = document.createElement('button');
      stopBtn.textContent = 'Stop';
      stopBtn.style.cssText = 'background:#e1306c;color:#fff;border:none;border-radius:999px;padding:3px 10px;font:700 11px sans-serif;cursor:pointer;';
      stopBtn.onclick = () => chrome.storage.local.set({ running: false, status: 'Stopped by user.' });
      pill.appendChild(stopBtn);
    }
  }

  const setStatus = (status) => {
    chrome.storage.local.set({ status });
    updateSidePill(status, true);
  };

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top >= -50 && r.top < window.innerHeight;
  }

  async function realClick(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.round(r.left + r.width / 2);
    const y = Math.round(r.top + r.height / 2);
    const res = await chrome.runtime.sendMessage({ action: 'REAL_CLICK', x, y });
    console.log('[IG-Commenter] realClick', el.tagName, { x, y, res });
  }

  function isVisibleSponsoredAd() {
    const els = Array.from(document.querySelectorAll('span, a, div'));
    return els.some((el) => {
      if (!isVisible(el)) return false;
      const t = el.textContent.trim().toLowerCase();
      return t === 'sponsored' || t === 'paid partnership' || t === 'ad' || t === 'learn more';
    });
  }

  function findVisibleLikeButton() {
    const svgs = Array.from(document.querySelectorAll('svg[aria-label="Like"]'));
    for (const svg of svgs) {
      if (!isVisible(svg)) continue;
      return svg.closest('button, [role="button"]') || svg.parentElement;
    }
    return null;
  }

  function findVisibleCommentButton() {
    const svgs = Array.from(document.querySelectorAll('svg[aria-label="Comment"], svg[aria-label="Comments"]'));
    for (const svg of svgs) {
      if (!isVisible(svg)) continue;
      return svg.closest('button, [role="button"], a') || svg.parentElement;
    }
    return null;
  }

  function findVisibleCommentInput() {
    const candidates = Array.from(
      document.querySelectorAll(
        'input[placeholder*="comment" i], input[aria-label*="comment" i], textarea[aria-label*="comment" i], textarea[placeholder*="comment" i], div[contenteditable="true"][role="textbox"], form textarea, form input[type="text"]'
      )
    );
    return candidates.find((el) => isVisible(el)) || null;
  }

  function findVisiblePostButton() {
    const candidates = Array.from(document.querySelectorAll('div[role="button"], button, span'));
    return candidates.find((b) => isVisible(b) && b.textContent.trim().toLowerCase() === 'post') || null;
  }

  function getVisibleReelCaption() {
    const spans = Array.from(document.querySelectorAll('h1, span[dir="auto"]'));
    const visibleText = spans
      .filter((el) => isVisible(el) && el.textContent.length > 8)
      .map((el) => el.textContent.toLowerCase())
      .join(' ');
    return visibleText;
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function pickSmartComment(userComments, smartRulesText) {
    const caption = getVisibleReelCaption();
    const lines = (smartRulesText || '').split('\n').map((l) => l.trim()).filter(Boolean);
    const matchedReplies = [];
    for (const line of lines) {
      const [keysPart, replyPart] = line.split('=>').map((s) => s.trim());
      if (!keysPart || !replyPart) continue;
      const keywords = keysPart.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
      if (keywords.some((kw) => new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(caption))) {
        matchedReplies.push(replyPart);
      }
    }
    if (matchedReplies.length > 0) {
      return matchedReplies[Math.floor(Math.random() * matchedReplies.length)];
    }
    return userComments[Math.floor(Math.random() * userComments.length)];
  }

  async function waitForPostButton(timeoutMs = 2500) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const btn = findVisiblePostButton();
      if (btn) return btn;
      await sleep(250);
    }
    return null;
  }

  async function scrollToNextReel(prevUrl) {
    const nextBtn = document.querySelector('[aria-label="Navigate to next reel"][role="button"], [aria-label="Navigate to next reel"]');
    if (nextBtn) {
      await realClick(nextBtn);
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
    }
    const start = Date.now();
    while (Date.now() - start < 4000) {
      if (window.location.href !== prevUrl) return;
      await sleep(250);
    }
    if (nextBtn) await realClick(nextBtn);
  }

  async function waitForInput(timeoutMs = 3500) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const el = findVisibleCommentInput();
      if (el) return el;
      await sleep(300);
    }
    return null;
  }

  async function runLoop() {
    const data = await chrome.storage.local.get(['running', 'commentText', 'loopCount', 'delaySec', 'smartMatch', 'smartRules']);
    if (!data.running) return;
    const useSmartMatch = data.smartMatch !== false;
    const smartRulesText = data.smartRules || '';

    const maxLoops = data.loopCount || 5;
    const rawComments = (data.commentText || 'faa!! check out my account 😂😂')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const comments = rawComments.length ? rawComments : ['faa!! check out my account 😂😂'];
    const baseDelayMs = (data.delaySec || 7) * 1000;

    const visitedUrls = new Set();
    let posted = 0;
    let skipped = 0;

    for (let i = 1; i <= maxLoops; i++) {
      const state = await chrome.storage.local.get(['running']);
      if (!state.running) break;

      const currentUrl = window.location.href;
      if (isVisibleSponsoredAd()) {
        setStatus(`Ad detected — skipping (not counted) | Posted: ${posted} | Skipped: ${skipped}`);
        await scrollToNextReel(currentUrl);
        await sleep(1500);
        i--;
        continue;
      }
      if (visitedUrls.has(currentUrl)) {
        skipped++;
        setStatus(`Reel ${i}/${maxLoops} (Duplicate, skipping) | Posted: ${posted} | Skipped: ${skipped}`);
        await scrollToNextReel(currentUrl);
        await sleep(2500);
        continue;
      }
      visitedUrls.add(currentUrl);

      // 15% chance to Like the Reel before commenting
      if (Math.random() < 0.15) {
        const likeBtn = findVisibleLikeButton();
        if (likeBtn) {
          await realClick(likeBtn);
          await sleep(rand(600, 1200));
        }
      }

      const pickedComment = useSmartMatch
        ? pickSmartComment(comments, smartRulesText)
        : comments[Math.floor(Math.random() * comments.length)];
      setStatus(`Reel ${i}/${maxLoops}: Opening comments... | Posted: ${posted} | Skipped: ${skipped}`);

      let inputEl = findVisibleCommentInput();
      if (!inputEl) {
        const commentBtn = findVisibleCommentButton();
        if (commentBtn) {
          await realClick(commentBtn);
          inputEl = await waitForInput(3500);
        }
      }

      if (inputEl) {
        await realClick(inputEl);
        await sleep(400);
        inputEl.focus();
        await chrome.runtime.sendMessage({ action: 'REAL_TYPE', text: pickedComment });

        const postBtn = await waitForPostButton(2500);
        if (postBtn) {
          await realClick(postBtn);
          posted++;
          setStatus(`Reel ${i}/${maxLoops}: Posted! | Posted: ${posted} | Skipped: ${skipped}`);
        } else {
          skipped++;
          setStatus(`Reel ${i}/${maxLoops}: Post btn missing | Posted: ${posted} | Skipped: ${skipped}`);
        }
        await sleep(1500);
      } else {
        skipped++;
        setStatus(`Reel ${i}/${maxLoops}: No comment box | Posted: ${posted} | Skipped: ${skipped}`);
      }

      if (i < maxLoops) {
        const waitMs = baseDelayMs + rand(0, 4000);
        await sleep(waitMs);
        await scrollToNextReel(currentUrl);
        await sleep(1500);
      }
    }

    chrome.runtime.sendMessage({ action: 'DETACH_DEBUGGER' }).catch(() => { });
    await chrome.storage.local.set({
      running: false,
      status: `Done! Posted: ${posted} | Skipped: ${skipped}`
    });
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'START_REEL_LOOP') {
      runLoop();
    }
  });
})();

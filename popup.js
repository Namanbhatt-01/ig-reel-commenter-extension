const loopInput = document.getElementById('loopCount');
const delayInput = document.getElementById('delaySec');
const statusEl = document.getElementById('status');

chrome.storage.local.get(['loopCount', 'delaySec', 'status'], (data) => {
  if (data.loopCount) loopInput.value = data.loopCount;
  if (data.delaySec) delayInput.value = data.delaySec;
  if (data.status) statusEl.textContent = data.status;
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.status) statusEl.textContent = changes.status.newValue;
});

document.getElementById('openOptions').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
});

document.getElementById('start').addEventListener('click', async () => {
  const loopCount = Math.max(1, parseInt(loopInput.value, 10) || 5);
  const delaySec = Math.max(3, parseInt(delayInput.value, 10) || 7);

  await chrome.storage.local.set({
    running: true,
    loopCount,
    delaySec,
    status: `Starting loop (0 / ${loopCount})...`
  });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: 'START_REEL_LOOP' }).catch(() => {
      statusEl.textContent = 'Refresh Instagram Reels tab first.';
    });
    window.close();
  }
});

document.getElementById('stop').addEventListener('click', async () => {
  await chrome.storage.local.set({ running: false, status: 'Stopped by user.' });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'REAL_CLICK' && sender.tab?.id) {
    const tabId = sender.tab.id;
    const { x, y } = msg;

    (async () => {
      try {
        try {
          await chrome.debugger.attach({ tabId }, '1.3');
        } catch (e) {
          // Already attached
        }
        await chrome.debugger.sendCommand({ tabId }, 'Input.dispatchMouseEvent', {
          type: 'mousePressed',
          x,
          y,
          button: 'left',
          clickCount: 1
        });
        await chrome.debugger.sendCommand({ tabId }, 'Input.dispatchMouseEvent', {
          type: 'mouseReleased',
          x,
          y,
          button: 'left',
          clickCount: 1
        });
        sendResponse({ ok: true });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (msg.action === 'REAL_TYPE' && sender.tab?.id) {
    const tabId = sender.tab.id;
    (async () => {
      try {
        try {
          await chrome.debugger.attach({ tabId }, '1.3');
        } catch (e) {}
        await chrome.debugger.sendCommand({ tabId }, 'Input.insertText', {
          text: msg.text
        });
        sendResponse({ ok: true });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (msg.action === 'DETACH_DEBUGGER' && sender.tab?.id) {
    chrome.debugger.detach({ tabId: sender.tab.id }).catch(() => {});
  }
});

# Contributing to Instagram Reel Commenter

Thank you for your interest in contributing!

## Local Development

1. Fork and clone the repository.
2. Open `chrome://extensions` in a Chromium-based browser.
3. Enable **Developer mode** and click **Load unpacked**, selecting the repository root.
4. After making changes:
   - Click the **Reload** icon on the extension card in `chrome://extensions`.
   - Refresh any open `instagram.com` tabs so the updated `content.js` is injected.

## Guidelines

- Keep the extension zero-dependency (vanilla JS/HTML/CSS, Manifest V3).
- Preserve user privacy: all settings stay in `chrome.storage.local` with no external network calls.
- Test DOM selectors against the live Instagram Reels UI before submitting a PR.
- Keep pull requests focused on a single feature or bug fix.

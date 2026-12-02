# Instagram Reel Commenter

![CI](https://github.com/Namanbhatt-01/ig-reel-commenter-extension/actions/workflows/ci.yml/badge.svg)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-None-brightgreen)
![GitHub Release](https://img.shields.io/github/v/release/Namanbhatt-01/ig-reel-commenter-extension)
![GitHub Stars](https://img.shields.io/github/stars/Namanbhatt-01/ig-reel-commenter-extension?style=social)

A lightweight Manifest V3 Chrome extension that automates scrolling through Instagram Reels, optionally liking posts, and posting varied or caption-matched comments using Chrome's DevTools Protocol (`chrome.debugger`) for trusted input events.

## Features

- **Trusted Input Events**: Uses `chrome.debugger` (`Input.dispatchMouseEvent` and `Input.insertText`) so clicks and typing register as real user interactions.
- **Smart Caption Matching**: Match Reel captions against keyword rules (e.g. `birthday, bday, cake => ...`) to pick context-relevant comments automatically.
- **Random Comment Pool**: Falls back to a customizable list of comments when no smart rule matches.
- **Ad & Duplicate Skipping**: Detects visible sponsored/ad labels and skips them without counting against your loop limit; tracks visited Reel URLs to avoid commenting twice.
- **Configurable Pacing**: Set the number of Reels per run (1–50) and base delay between Reels (3–60s, with randomized jitter).
- **Live Status Pill**: Displays a floating status bar with a **Stop** button directly on the Instagram page.

## Installation

### Option 1: Download Release (Recommended)
1. Download `ig-reel-commenter-v1.1.0.zip` from the [Releases](https://github.com/Namanbhatt-01/ig-reel-commenter-extension/releases) page and unzip it.
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** (top right), click **Load unpacked**, and select the unzipped folder.

### Option 2: From Source (Developer Mode)

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `ig-reel-commenter-extension` folder.
5. Pin **Instagram Reel Commenter** from the extensions toolbar menu.

## Usage

1. Log in to [Instagram](https://www.instagram.com/) and navigate to **Reels**.
2. Click the extension icon and open **Options ⚙** to configure your comment pool and smart caption rules (changes auto-save).
3. In the popup, set **Reels (loop)** and **Delay (sec)**, then click **Start**.
4. Keep the tab open until the status pill reports `Done!`, or click **Stop** at any time.

## Permissions

| Permission | Purpose |
| :--- | :--- |
| `storage` | Persist comment lists, smart rules, loop settings, and live status. |
| `activeTab` | Send the start command to the currently active Instagram tab. |
| `debugger` | Dispatch trusted mouse and keyboard events via Chrome DevTools Protocol. |
| `https://www.instagram.com/*` | Inject the content script on Instagram pages. |

## How It Works

```mermaid
flowchart LR
    A[Popup: Start] --> B[content.js Loop]
    B --> C{Ad or Duplicate?}
    C -- Yes --> D[Scroll to Next Reel]
    C -- No --> E[Match Caption / Random Comment]
    E --> F[background.js: chrome.debugger]
    F --> G[Trusted Click & Type]
    G --> D
```

## Troubleshooting

- **"Refresh Instagram Reels tab first."**: Reload the Instagram tab after installing or reloading the extension so `content.js` is injected.
- **"Started debugging this browser" banner**: This is expected Chrome behavior whenever `chrome.debugger` is attached; it disappears automatically when the loop finishes.
- **Comment box or Post button not found**: Instagram periodically updates its DOM `aria-label` and `placeholder` attributes—check the selectors in `content.js`.

## Project Structure

```text
├── .github/            # Issue & PR templates
├── icons/              # Extension icons (16x16, 48x48, 128x128)
├── manifest.json       # Extension manifest (MV3)
├── background.js       # Service worker dispatching chrome.debugger input events
├── content.js          # Reel loop, ad/duplicate detection, smart matching, status pill
├── popup.html / .js    # Toolbar popup controls & live status
├── options.html / .js  # Auto-saving comment pool & smart rule editor
├── CHANGELOG.md        # Release history
├── CONTRIBUTING.md     # Local setup & PR guidelines
└── LICENSE             # MIT License
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

## License

Licensed under the [MIT License](LICENSE).

## Disclaimer

This tool is provided for educational and personal automation purposes. Automated commenting may violate Instagram's Terms of Use and can result in rate limits or account restrictions. Use conservative loop counts and delays.

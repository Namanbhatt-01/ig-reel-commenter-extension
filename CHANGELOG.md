# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-12-02

### Added
- Smart caption matching with keyword-to-comment rules (`smartMatch`, `smartRules`).
- Auto-saving Options page (`options.html` / `options.js`).
- Floating status pill with Stop button on Instagram Reels (`#ig-commenter-pill`).
- Sponsored/ad detection and duplicate URL skipping.

### Fixed
- Passed `currentUrl` to `scrollToNextReel(currentUrl)` on duplicate Reel skips.
- Used `textContent` instead of `innerHTML` in `updateSidePill()`.
- Removed unused `scripting` permission from `manifest.json`.

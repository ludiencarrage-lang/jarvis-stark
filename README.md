# JARVIS — Personal AI interface

A responsive, mobile-friendly JARVIS-inspired assistant interface with an animated blue core, text chat, browser speech recognition, and speech synthesis. The UI is in French by default and includes French, English, Spanish, German, Italian, Portuguese, and Japanese options.

## Run locally

Open `index.html` in a modern browser, or serve this folder from a local web server. Microphone access requires HTTPS (or localhost) and the user's permission. Speech recognition support varies by browser; on iPhone, use a current version of Safari and allow microphone access. Available voices are provided by the operating system/browser. The app prefers a voice that appears masculine by name where possible, but voice gender and availability cannot be guaranteed.

## About the assistant replies

This repository contains a standalone front-end only. The sample replies are local demonstrations, not a connected language model; connect a backend AI service to support open-ended conversation. Keep API credentials on the server and never embed private keys in browser code.

## Files

- `index.html` — accessible chat interface and voice settings.
- `styles.css` — responsive visual design and animated JARVIS core.
- `app.js` — chat demo, language selection, and browser speech APIs.

No build step or external JavaScript dependencies are required. The Google Fonts import is optional; system font fallbacks are included.

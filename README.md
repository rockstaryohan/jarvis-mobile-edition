# J.A.R.V.I.S Mobile Edition — Stark HUD

> *"At your service, Yohan Sir. All Stark HUD subsystems are online."*

An Iron Man–inspired **Personal AI Assistant** built as a mobile-first **Progressive Web App (PWA)** using vanilla HTML, CSS, JavaScript, the **Google Gemini API**, **Web Speech & Camera APIs**, and **Cloudflare Workers** — plus shared JSON tool contracts ready for multi-device expansion.

---

## Key Features

- **Stark HUD Command Center:** Reactive Arc Reactor core with live Canvas waveform rings (`IDLE`, `LISTENING`, `THINKING`, `SPEAKING`, `ERROR`) and switchable themes (**Mark VII Cyan**, **Mark LXXXV Crimson & Gold**, **Stealth Obsidian**).
- **Gemini AI Brain:** Multi-turn memory via `generativelanguage.googleapis.com` (`gemini-3.8-flash` via Interactions & `generateContent` APIs) with automatic model fallback (`gemini-3.6-flash`, `gemini-flash-latest`, or custom model IDs).
- **Hands-Free Voice & Wake Word:** One-tap mic input plus continuous `"Hey Jarvis"` wake-word loop, natural English Text-to-Speech, and optional Web Audio HUD chimes.
- **Visual Optics (Vision + Live Camera):** Upload any image or snap a photo directly through the built-in Live Camera modal for Gemini multimodal analysis.
- **Live System Telemetry:** Real-time `AI CORE`, `NETWORK`, `VOICE`, `MEMORY`, `NOTES`, and `BATTERY` indicators.
- **20+ Built-in Tools (Work Even Without an API Key for Local Utilities):**
  - Local Weather (GPS or `"weather in <city>"` via Open-Meteo)
  - Live Timers with countdown pills & spoken completion alerts
  - Persistent Notes & Reminders (`"note ..."`, `"show notes"`, sidebar Notes tab)
  - Safe Math Evaluator (`"calculate (25 * 4) + 10"`, `"15% of 2400"`)
  - Top Tech News (Hacker News), Crypto Prices (BTC/ETH), Currency Exchange (USD/EUR/GBP → INR)
  - Wikipedia Lookup, Dictionary Definitions, Multi-language Translation, Strong Password Generator (`crypto.getRandomValues`), Clipboard Copy, Dice/Coin, System Diagnostics
- **Autonomous Agent Mode:** Toggle `AGENT` or ask for `"morning briefing"` to let J.A.R.V.I.S plan tools, gather live data, and synthesize a concise report (with deterministic fallback if offline/throttled).
- **Cloudflare Worker Automation (`functions/worker.js`):** Cron-scheduled Telegram Morning Briefing with optional Gemini summarization.
- **Installable PWA:** `manifest.json` + `sw.js` offline app-shell caching with custom Arc Reactor icons.

---

## Project Structure

```text
jarvis-mobile-edition/
├── index.html                           # GitHub Pages root launcher -> ./frontend/index.html
├── README.md                            # Project documentation
├── LICENSE                              # MIT License
├── .gitignore                           # Ignore secrets and local artifacts
├── docs/
│   ├── ARCHITECTURE.md                  # System design & Season 2 multi-device blueprint
│   └── REGRESSION_CHECKLIST.md          # Feature & runtime verification checklist
├── shared/
│   └── contracts/
│       ├── tool-request.schema.json     # Shared tool invocation schema
│       └── tool-result.schema.json      # Shared verified tool result schema
├── functions/
│   └── worker.js                        # Cloudflare Worker Telegram briefing automation
└── frontend/
    ├── index.html                       # Stark HUD Command Center UI
    ├── style.css                        # Responsive Stark HUD themes & animations
    ├── script.js                        # AI Brain, Voice, Vision, Tools, Agent, Memory
    ├── manifest.json                    # PWA manifest
    ├── sw.js                            # Service Worker for offline shell caching
    └── assets/
        ├── arc-reactor.svg              # Vector Arc Reactor emblem
        ├── icon-192.png                 # 192x192 PWA icon
        └── icon-512.png                 # 512x512 PWA icon
```

---

## Quick Start

### 1. Run Locally
Serve the repository over any static HTTP server (required for Service Worker, Camera, and Mic APIs):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/frontend/` in Chrome or Edge.

### 2. Deploy to GitHub Pages
1. Push this repository to GitHub (`rockstaryohan/jarvis-mobile-edition`).
2. Go to **Repo Settings -> Pages -> Build and deployment**.
3. Select **Deploy from a branch** (`main` / `/ (root)`).
4. Open your GitHub Pages URL on Android Chrome and tap **Add to Home screen / Install App**.
5. Open **HUD Settings** inside the app and enter your **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/). Your key is stored only in your browser's `localStorage`.

### 3. Optional: Set Up Telegram Morning Briefing (Cloudflare Worker)
1. In Cloudflare Dashboard, create a new Worker and paste `functions/worker.js`.
2. Under **Settings -> Variables and Secrets**, add:
   - `TOKEN`: Your Telegram Bot token from `@BotFather`
   - `CHAT_ID`: Your Telegram chat ID from `@userinfobot`
   - `GEMINI_API_KEY` *(optional)*: Enables AI-written briefing summaries
   - `LAT` / `LON` *(optional)*: Latitude & longitude for weather in briefings
   - `TRIGGER_SECRET` *(optional)*: Bearer token for manual `POST /trigger` calls
3. Add a **Cron Trigger** (for example `30 1 * * *` for 7:00 AM IST daily) and deploy.

---

## Security Notes

- Never commit API keys, Telegram tokens, or `.env` files to Git.
- Browser-side Gemini keys stay inside `localStorage` and are transmitted via the `x-goog-api-key` header.
- Passwords generated by the built-in password tool are intentionally excluded from persisted chat memory.

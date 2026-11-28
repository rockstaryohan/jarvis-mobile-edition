# J.A.R.V.I.S Mobile Edition — System Architecture

## Vision & Design Principles

- **Visual Identity:** Stark HUD Command Center — interactive Arc Reactor core, live telemetry cards, and adaptive layout for Android portrait screens and desktop monitors.
- **Zero-Secret Source Policy:** API keys and bot tokens are never committed to Git. Frontend keys stay strictly in browser `localStorage`; automation tokens stay in Cloudflare Worker secrets.
- **Offline-Resilient Tools:** Local utilities (notes, timers, math, battery telemetry, diagnostics) continue working even when the Gemini API key is not yet set or the device is offline.
- **Honest Telemetry:** Subsystems never report fake metrics; unsupported browser APIs (such as Battery Status on iOS Safari) explicitly report as unavailable.

## Current Architecture (Season 1 PWA + Automation)

```text
J.A.R.V.I.S Mobile Edition
├── Root Entry (`index.html`)
│   └── Launches `./frontend/index.html` for GitHub Pages compatibility
├── Stark HUD Frontend (`frontend/`)
│   ├── Reactive Arc Reactor Core (`index.html` + `style.css` + Canvas visualizer)
│   ├── AI Brain (`script.js` -> Gemini REST `generateContent` + automatic model fallback)
│   ├── Voice & Wake Loop (Web Speech API `"Hey Jarvis"` wake word + Text-to-Speech)
│   ├── Vision & Optics (Image file upload + Live `getUserMedia` camera capture)
│   ├── Local Memory & Notes (`localStorage` multi-session chat history + notes panel)
│   ├── Client Tools (Weather, News, Crypto, Currency, Wiki, Dictionary, Translate, Math, Timers, Passwords, Diagnostics)
│   ├── Agent Mode (Tool planner + multi-step execution + deterministic fallback)
│   └── PWA Shell (`manifest.json` + `sw.js` offline cache)
├── Serverless Automation (`functions/worker.js`)
│   ├── Cron-triggered Telegram Morning Briefing
│   └── Authenticated manual trigger & health check endpoint
└── Shared Contracts (`shared/contracts/`)
    ├── `tool-request.schema.json`
    └── `tool-result.schema.json`
```

## Season 2 Evolution Path (Multi-Device Expansion)

As the project grows beyond the browser PWA, new components plug into the shared contracts in `shared/contracts/`:

1. **Android Native Agent (Kotlin + Jetpack Compose):** Foreground wake-word service, Android device controls (flashlight, alarms, app intents), and encrypted WebSocket bridge.
2. **PC Companion (Python + FastAPI + WebSocket):** Allowlisted desktop automation (system metrics, app launcher, scoped workspace commands) requiring explicit confirmation for destructive actions.
3. **Core Orchestrator:** Routes `tool-request.schema.json` payloads across `browser`, `android`, `pc`, and `cloud` targets and validates `tool-result.schema.json` verification flags.

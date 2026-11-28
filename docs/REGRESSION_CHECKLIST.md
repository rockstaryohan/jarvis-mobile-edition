# J.A.R.V.I.S Mobile Edition — Verification Checklist

Run these checks whenever updating the Stark HUD frontend or Cloudflare Worker:

## Core UI & Telemetry
- [ ] Root `index.html` redirects cleanly to `./frontend/index.html`.
- [ ] Arc Reactor core renders and animates smoothly in `IDLE`, `LISTENING`, `THINKING`, `SPEAKING`, and `ERROR` states.
- [ ] Switching HUD themes (`stark-cyan`, `mark-85`, `stealth`) updates palette and persists across reloads.
- [ ] Live telemetry shows accurate `NET`, `MEM`, `NOTES`, `VOICE`, and `BAT` status.

## Gemini Brain & Settings
- [ ] Opening HUD Settings lets you save, inspect/hide, and remove your Gemini API key without blocking local tools.
- [ ] Sending a text prompt with a valid Gemini key returns a structured reply and saves the conversation in `localStorage`.
- [ ] Switching between sessions in the sidebar restores messages and allows creating or deleting sessions.
- [ ] Selecting a custom model ID or switching preset models persists in Settings.

## Voice, Vision & Tools
- [ ] Manual microphone button captures speech and submits a command (on Chromium/supported browsers).
- [ ] `"Hey Jarvis"` wake toggle listens, acknowledges `"At your service..."`, executes the next command, and re-arms after TTS finishes.
- [ ] Image file upload attaches a preview and sends multimodal vision requests to Gemini.
- [ ] Live Camera modal opens webcam preview, flips cameras, and captures a snapshot cleanly.
- [ ] Local tools work without errors: `system diagnostics`, `note test`, `show notes`, `timer 10 seconds`, `calculate (25 * 4) + 10`, `weather in London`, `bitcoin`, `news`, `generate password`.
- [ ] Generated passwords are displayed in chat but excluded from saved `localStorage` chat history.

## Agent Mode & PWA
- [ ] Clicking `Morning Briefing` or toggling `AGENT` plans tools, runs them sequentially, and summarizes the results.
- [ ] PWA installs cleanly on Android Chrome via `manifest.json` and loads cached shell assets via `sw.js` when served over HTTPS/localhost.
- [ ] Cloudflare Worker (`functions/worker.js`) responds `200` on `GET /` and enforces `Bearer TRIGGER_SECRET` on `POST /trigger`.

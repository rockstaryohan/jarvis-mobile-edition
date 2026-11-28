(() => {
  'use strict';

  // ===== 1. STORAGE KEYS & CONFIG =====
  const KEYS = {
    apiKey: 'jarvis_gemini_key',
    legacyApiKey: 'jarvis_key',
    model: 'jarvis_model',
    commanderName: 'jarvis_commander_name',
    userName: 'jarvis_user_name',
    userNameCustom: 'jarvis_user_name_custom',
    theme: 'jarvis_theme',
    autoSpeak: 'jarvis_auto_speak',
    hudSfx: 'jarvis_hud_sfx',
    voiceUri: 'jarvis_voice_uri',
    speechRate: 'jarvis_speech_rate',
    memory: 'jarvis_memory',
    history: 'jarvis_conversation_history_v1',
    activeChat: 'jarvis_active_conversation_v1',
    notes: 'jarvis_notes_v1'
  };

  const DEFAULT_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.6-flash'];
  const DEPRECATED_MODELS = new Set([
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro'
  ]);
  const LANG_CODES = {
    telugu: 'te', hindi: 'hi', tamil: 'ta', kannada: 'kn', malayalam: 'ml',
    spanish: 'es', french: 'fr', german: 'de', japanese: 'ja', korean: 'ko',
    italian: 'it', portuguese: 'pt', arabic: 'ar', chinese: 'zh', russian: 'ru'
  };
  const WEATHER_CODES = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Depositing rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle',
    55: 'Dense drizzle', 61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
    71: 'Light snow', 73: 'Moderate snow', 75: 'Heavy snow', 80: 'Rain showers',
    81: 'Moderate rain showers', 82: 'Violent rain showers', 95: 'Thunderstorm'
  };

  // ===== 2. DOM REFERENCES =====
  const $ = id => document.getElementById(id);
  const el = {
    chat: $('chat'),
    stage: $('conversation-stage'),
    input: $('msg'),
    sendBtn: $('send'),
    micBtn: $('mic-btn'),
    wakeBtn: $('wake-btn'),
    wakeStatus: $('wake-status'),
    clearBtn: $('clear-btn'),
    camBtn: $('cam-btn'),
    liveCamBtn: $('live-cam-btn'),
    imgInput: $('img-input'),
    attachPreview: $('attachment-preview'),
    attachThumb: $('attachment-thumb'),
    attachName: $('attachment-name'),
    attachClear: $('attachment-clear'),
    agentToggle: $('agent-toggle'),
    historyList: $('history-list'),
    historyCount: $('history-count'),
    notesList: $('notes-list'),
    notesCount: $('notes-count'),
    noteForm: $('note-quick-form'),
    noteInput: $('note-quick-input'),
    tabSessions: $('tab-sessions'),
    tabNotes: $('tab-notes'),
    panelSessions: $('panel-sessions'),
    panelNotes: $('panel-notes'),
    menuBtn: $('menu-btn'),
    sidebarToggle: $('sidebar-toggle'),
    sidebarBackdrop: $('sidebar-backdrop'),
    newChatBtn: $('new-chat'),
    diagBtn: $('diag-btn'),
    settingsOpen: $('settings-open'),
    settingsClose: $('settings-close'),
    settingsPanel: $('settings-panel'),
    settingsScrim: $('settings-scrim'),
    apiKeyInput: $('api-key-input'),
    toggleKeyVis: $('toggle-key-vis'),
    saveApiKey: $('save-api-key'),
    testApiKey: $('test-api-key'),
    removeApiKey: $('remove-api-key'),
    keyFeedback: $('key-feedback'),
    modelSelect: $('model-select'),
    customModelInput: $('custom-model-input'),
    commanderNameInput: $('commander-name-input'),
    userNameInput: $('user-name-input'),
    themeSelect: $('theme-select'),
    autoSpeakToggle: $('auto-speak-toggle'),
    hudSfxToggle: $('hud-sfx-toggle'),
    voiceSelect: $('voice-select'),
    speechRate: $('speech-rate'),
    rateValue: $('rate-value'),
    clearMemorySetting: $('clear-memory-setting'),
    clearAllData: $('clear-all-data'),
    apiBanner: $('api-banner'),
    bannerSetupBtn: $('banner-setup-btn'),
    bannerDismissBtn: $('banner-dismiss-btn'),
    thinkingStatus: $('thinking-status'),
    thinkingLabel: $('thinking-label'),
    timersStrip: $('timers-strip'),
    coreWrap: $('arc-reactor-wrap'),
    coreCanvas: $('core-canvas'),
    coreStateLabel: $('core-state-label'),
    heroUserName: $('hero-user-name'),
    profileName: $('profile-name'),
    profileAvatar: $('profile-avatar'),
    topbarMode: $('topbar-mode'),
    statCoreBtn: $('stat-core-btn'),
    statCore: $('stat-core'),
    dotCore: $('dot-core'),
    statNet: $('stat-net'),
    dotNet: $('dot-net'),
    statBat: $('stat-bat'),
    cardCore: $('card-core'),
    cardNet: $('card-net'),
    cardVoice: $('card-voice'),
    cardMem: $('card-mem'),
    cardBat: $('card-bat'),
    cardNotes: $('card-notes'),
    teleProtocol: $('tele-protocol'),
    cameraModal: $('camera-modal'),
    cameraScrim: $('camera-scrim'),
    cameraVideo: $('camera-video'),
    cameraClose: $('camera-close'),
    cameraFlip: $('camera-flip'),
    cameraSnap: $('camera-snap')
  };

  // ===== 3. STATE =====
  let API_KEY = (localStorage.getItem(KEYS.apiKey) || localStorage.getItem(KEYS.legacyApiKey) || '').trim();
  if (API_KEY && !localStorage.getItem(KEYS.apiKey)) {
    localStorage.setItem(KEYS.apiKey, API_KEY);
  }

  let storedModel = (localStorage.getItem(KEYS.model) || '').trim();
  if (!storedModel || DEPRECATED_MODELS.has(storedModel)) {
    storedModel = 'gemini-3.8-flash';
    localStorage.setItem(KEYS.model, storedModel);
  }
  let selectedModel = storedModel;
  let commanderName = (localStorage.getItem(KEYS.commanderName) || 'yohanrockstar').trim() || 'yohanrockstar';
  const hasCustomAddress = localStorage.getItem(KEYS.userNameCustom) === 'true';
  let userName = hasCustomAddress
    ? ((localStorage.getItem(KEYS.userName) || 'Yohan Sir').trim() || 'Yohan Sir')
    : 'Yohan Sir';
  let autoSpeak = localStorage.getItem(KEYS.autoSpeak) !== 'false';
  let hudSfxEnabled = localStorage.getItem(KEYS.hudSfx) !== 'false';
  let selectedVoiceUri = localStorage.getItem(KEYS.voiceUri) || '';
  let speechRate = Number(localStorage.getItem(KEYS.speechRate) || '1.0') || 1.0;
  let agentModePinned = false;
  let pendingAttachment = null; // { base64, mime, dataUrl, name }
  let bannerDismissed = false;

  let MEMORY = [];
  let CONVERSATIONS = [];
  let ACTIVE_CONVERSATION_ID = localStorage.getItem(KEYS.activeChat) || '';
  let NOTES = [];
  const ACTIVE_TIMERS = [];
  let batteryRef = null;
  let visualState = 'IDLE';

  // Camera state
  let cameraStream = null;
  let cameraFacing = 'environment';

  // ===== 4. PERSISTENCE HELPERS =====
  function readJson(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '');
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function makeId(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function loadInitialState() {
    const storedMemory = readJson(KEYS.memory, []);
    if (Array.isArray(storedMemory)) {
      MEMORY = storedMemory.filter(
        m => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && !/^Your strong password:/i.test(m.text)
      );
    }

    const storedHistory = readJson(KEYS.history, []);
    if (Array.isArray(storedHistory)) {
      CONVERSATIONS = storedHistory
        .filter(c => c && typeof c.id === 'string' && Array.isArray(c.messages))
        .map(c => ({
          ...c,
          messages: c.messages.filter(m => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
        }));
    }

    let current = CONVERSATIONS.find(c => c.id === ACTIVE_CONVERSATION_ID);
    if (!current) {
      current = {
        id: makeId('chat'),
        title: conversationTitle(MEMORY),
        updatedAt: Date.now(),
        messages: MEMORY.slice(-120)
      };
      CONVERSATIONS.unshift(current);
      ACTIVE_CONVERSATION_ID = current.id;
    } else {
      MEMORY = current.messages.length ? current.messages.slice(-120) : MEMORY.slice(-120);
      current.messages = MEMORY;
      current.title = conversationTitle(MEMORY) || current.title || 'New Mission';
    }

    const storedNotes = readJson(KEYS.notes, []);
    if (Array.isArray(storedNotes)) {
      NOTES = storedNotes.filter(n => n && typeof n.id === 'string' && typeof n.text === 'string');
    }

    persistActiveState();
  }

  function conversationTitle(messages) {
    const first = (messages || []).find(m => m && m.role === 'user' && typeof m.text === 'string');
    return first ? (first.text.replace(/\s+/g, ' ').trim().slice(0, 42) || 'New Mission') : 'New Mission';
  }

  function currentConversation() {
    return CONVERSATIONS.find(c => c.id === ACTIVE_CONVERSATION_ID);
  }

  function persistActiveState() {
    localStorage.setItem(KEYS.memory, JSON.stringify(MEMORY));
    localStorage.setItem(KEYS.activeChat, ACTIVE_CONVERSATION_ID);
    localStorage.setItem(KEYS.history, JSON.stringify(CONVERSATIONS.slice(0, 30)));
    localStorage.setItem(KEYS.notes, JSON.stringify(NOTES));
  }

  function saveMemory() {
    const current = currentConversation();
    if (current) {
      current.messages = MEMORY.slice(-120);
      current.updatedAt = Date.now();
      current.title = conversationTitle(current.messages) || current.title || 'New Mission';
      CONVERSATIONS.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      CONVERSATIONS = CONVERSATIONS.slice(0, 30);
    }
    persistActiveState();
    renderHistoryList();
    updateTelemetry();
  }

  // ===== 5. WEB AUDIO STARK HUD SFX & CORE VISUALIZER =====
  let audioCtx = null;
  function playHudTone(type) {
    if (!hudSfxEnabled) return;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;
    try {
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const presets = {
        send: [520, 740, 0.09, 0.04],
        reply: [660, 880, 0.12, 0.04],
        wake: [440, 880, 0.16, 0.06],
        alert: [760, 480, 0.25, 0.07]
      };
      const [startFreq, endFreq, duration, volume] = presets[type] || presets.send;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio autoplay constraints
    }
  }

  function startCoreCanvas() {
    const canvas = el.coreCanvas;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      const styles = getComputedStyle(document.documentElement);
      const coreRgb = styles.getPropertyValue('--core-rgb').trim() || '56, 232, 255';
      const goldRgb = styles.getPropertyValue('--gold-rgb').trim() || '245, 185, 66';

      let amp = 3;
      let speed = 0.03;
      let strokeRgb = coreRgb;
      if (visualState === 'LISTENING') { amp = 10; speed = 0.09; strokeRgb = '56, 242, 166'; }
      else if (visualState === 'THINKING') { amp = 8; speed = 0.14; strokeRgb = goldRgb; }
      else if (visualState === 'SPEAKING') { amp = 12; speed = 0.11; strokeRgb = coreRgb; }
      else if (visualState === 'ERROR') { amp = 6; speed = 0.08; strokeRgb = '255, 93, 115'; }

      phase += speed;
      const bars = 48;
      const baseRadius = 78;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 + phase * 0.25;
        const wave = Math.sin(i * 0.7 + phase * 2.2) * 0.6 + Math.cos(i * 1.3 - phase * 1.7) * 0.4;
        const len = Math.max(2, amp * (0.6 + Math.abs(wave)));
        const r1 = baseRadius;
        const r2 = baseRadius + len;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.strokeStyle = `rgba(${strokeRgb}, ${visualState === 'IDLE' ? 0.35 : 0.75})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function setJarvisVisualState(state) {
    visualState = state || 'IDLE';
    if (el.coreWrap) el.coreWrap.dataset.state = visualState;
    if (el.coreStateLabel) {
      const labels = {
        IDLE: API_KEY ? 'CORE ONLINE · STANDBY' : 'LOCAL TOOLS · KEY STANDBY',
        LISTENING: 'AUDIO OPTICS · LISTENING',
        THINKING: 'NEURAL CORE · PROCESSING',
        SPEAKING: 'VOICE LINK · TRANSMITTING',
        ERROR: 'HUD ALERT · CHECK LOG'
      };
      el.coreStateLabel.textContent = labels[visualState] || labels.IDLE;
    }
  }

  // ===== 6. TELEMETRY & UI RENDERING =====
  function updateTelemetry() {
    const hasKey = Boolean(API_KEY);
    if (el.statCore) el.statCore.textContent = hasKey ? 'CORE: ONLINE' : 'CORE: STANDBY';
    if (el.dotCore) {
      el.dotCore.className = 'tele-dot ' + (hasKey ? 'ok' : '');
    }
    if (el.cardCore) {
      el.cardCore.textContent = hasKey ? 'ONLINE' : 'KEY NEEDED';
      el.cardCore.className = 'tele-v ' + (hasKey ? 'ok' : 'warn');
    }
    if (el.apiBanner) el.apiBanner.hidden = hasKey || bannerDismissed;

    const online = navigator.onLine !== false;
    if (el.statNet) el.statNet.textContent = online ? 'NET: ONLINE' : 'NET: OFFLINE';
    if (el.dotNet) el.dotNet.className = 'tele-dot ' + (online ? 'ok' : 'err');
    if (el.cardNet) {
      el.cardNet.textContent = online ? 'ONLINE' : 'OFFLINE';
      el.cardNet.className = 'tele-v ' + (online ? 'ok' : 'err');
    }

    if (el.cardMem) el.cardMem.textContent = `${MEMORY.length} MSGS`;
    if (el.cardNotes) el.cardNotes.textContent = `${NOTES.length} SAVED`;

    let batLabel = 'N/A';
    if (batteryRef && typeof batteryRef.level === 'number') {
      const pct = Math.round(batteryRef.level * 100);
      batLabel = `${batteryRef.charging ? '⚡ ' : ''}${pct}%`;
    }
    if (el.statBat) el.statBat.textContent = `BAT: ${batLabel}`;
    if (el.cardBat) {
      el.cardBat.textContent = batLabel;
      el.cardBat.className = 'tele-v ' + (batteryRef && batteryRef.level < 0.2 ? 'warn' : batteryRef ? 'ok' : '');
    }

    if (el.cardVoice) {
      if (!SR) {
        el.cardVoice.textContent = 'UNSUPPORTED';
        el.cardVoice.className = 'tele-v warn';
      } else if (wakeWordEnabled) {
        el.cardVoice.textContent = 'WAKE ARMED';
        el.cardVoice.className = 'tele-v ok';
      } else if (recognitionActive) {
        el.cardVoice.textContent = 'LISTENING';
        el.cardVoice.className = 'tele-v ok';
      } else {
        el.cardVoice.textContent = 'READY';
        el.cardVoice.className = 'tele-v ok';
      }
    }

    if (el.teleProtocol) {
      el.teleProtocol.textContent = `PROTOCOL: ${agentModePinned ? 'AGENT' : wakeWordEnabled ? 'HANDS-FREE' : 'STANDARD'}`;
    }

    if (visualState === 'IDLE') setJarvisVisualState('IDLE');
  }

  async function initBatteryTelemetry() {
    if (typeof navigator.getBattery !== 'function') {
      updateTelemetry();
      return;
    }
    try {
      batteryRef = await navigator.getBattery();
      batteryRef.addEventListener('levelchange', updateTelemetry);
      batteryRef.addEventListener('chargingchange', updateTelemetry);
      updateTelemetry();
    } catch {
      updateTelemetry();
    }
  }

  function applyCommanderName(name, persist = true) {
    commanderName = (name || 'yohanrockstar').trim() || 'yohanrockstar';
    if (persist) localStorage.setItem(KEYS.commanderName, commanderName);
    if (el.profileName) el.profileName.textContent = commanderName;
    if (el.profileAvatar) el.profileAvatar.textContent = commanderName[0].toUpperCase();
    if (el.commanderNameInput && el.commanderNameInput.value !== commanderName) el.commanderNameInput.value = commanderName;
  }

  function applyUserName(name, isUserEdit = false) {
    userName = (name || 'Yohan Sir').trim() || 'Yohan Sir';
    if (isUserEdit) {
      localStorage.setItem(KEYS.userName, userName);
      localStorage.setItem(KEYS.userNameCustom, 'true');
    }
    if (el.heroUserName) el.heroUserName.textContent = userName;
    if (el.userNameInput && el.userNameInput.value !== userName) el.userNameInput.value = userName;
  }

  function applyTheme(theme) {
    const allowed = new Set(['stark-cyan', 'mark-85', 'stealth']);
    const chosen = allowed.has(theme) ? theme : 'stark-cyan';
    document.documentElement.dataset.theme = chosen;
    localStorage.setItem(KEYS.theme, chosen);
    if (el.themeSelect) el.themeSelect.value = chosen;
    if (el.topbarMode) {
      const names = { 'stark-cyan': 'MARK VII HUD', 'mark-85': 'MARK LXXXV HUD', stealth: 'STEALTH HUD' };
      el.topbarMode.textContent = names[chosen];
    }
  }

  function setThinking(active, message) {
    const on = Boolean(active);
    if (on && el.thinkingLabel) el.thinkingLabel.textContent = message || 'J.A.R.V.I.S is processing';
    document.body.classList.toggle('is-thinking', on);
    if (el.thinkingStatus) el.thinkingStatus.hidden = !on;
  }

  function scrollChatToBottom() {
    if (!el.stage) return;
    requestAnimationFrame(() => {
      el.stage.scrollTop = el.stage.scrollHeight;
    });
  }

  // XSS-safe rich text rendering (bold, inline code, fenced code blocks, http/https links)
  function renderFormattedText(container, text) {
    container.replaceChildren();
    const source = String(text || '');
    const codeBlockRegex = /```(?:[\w-]*)\n?([\s\S]*?)```/g;
    let lastIdx = 0;
    let match;
    while ((match = codeBlockRegex.exec(source)) !== null) {
      if (match.index > lastIdx) {
        appendInlineFormatted(container, source.slice(lastIdx, match.index));
      }
      const pre = document.createElement('pre');
      pre.textContent = match[1].trim();
      container.appendChild(pre);
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < source.length) {
      appendInlineFormatted(container, source.slice(lastIdx));
    }
  }

  function appendInlineFormatted(parent, segment) {
    const tokenRegex = /(`[^`\n]+`|\*\*[^*\n]+\*\*|https?:\/\/[^\s<>"')]+)/g;
    let cursor = 0;
    let m;
    while ((m = tokenRegex.exec(segment)) !== null) {
      if (m.index > cursor) {
        parent.appendChild(document.createTextNode(segment.slice(cursor, m.index)));
      }
      const token = m[0];
      if (token.startsWith('`') && token.endsWith('`')) {
        const code = document.createElement('code');
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      } else if (token.startsWith('**') && token.endsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else {
        const a = document.createElement('a');
        a.href = token;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = token;
        parent.appendChild(a);
      }
      cursor = m.index + token.length;
    }
    if (cursor < segment.length) {
      parent.appendChild(document.createTextNode(segment.slice(cursor)));
    }
  }

  function addMessage(text, role = 'ai', options = {}) {
    const cleanText = String(text || '');
    const msg = document.createElement('div');
    msg.className = `msg ${role}`;

    const head = document.createElement('div');
    head.className = 'msg-head';

    const sender = document.createElement('span');
    sender.className = 'msg-sender';
    sender.textContent = role === 'user' ? userName.toUpperCase() : role === 'system' ? 'HUD SYSTEM' : 'J.A.R.V.I.S';
    head.appendChild(sender);

    if (role === 'ai' && !options.transient) {
      const tools = document.createElement('div');
      tools.className = 'msg-tools';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'msg-tool-btn';
      speakBtn.textContent = 'Speak';
      speakBtn.addEventListener('click', () => speak(msg.dataset.rawText || cleanText));

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'msg-tool-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msg.dataset.rawText || cleanText);
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
        } catch {
          copyBtn.textContent = 'Failed';
        }
      });

      tools.append(speakBtn, copyBtn);
      head.appendChild(tools);
    }

    msg.appendChild(head);

    if (options.imageUrl) {
      const img = document.createElement('img');
      img.className = 'msg-image';
      img.src = options.imageUrl;
      img.alt = 'Attached visual input';
      msg.appendChild(img);
    }

    const body = document.createElement('div');
    body.className = 'msg-body';
    renderFormattedText(body, cleanText);
    msg.appendChild(body);
    msg.dataset.rawText = cleanText;

    el.chat.appendChild(msg);
    document.body.classList.add('has-conversation');
    scrollChatToBottom();
    return msg;
  }

  function updateMessage(node, text) {
    if (!node) return;
    const body = node.querySelector('.msg-body');
    if (body) renderFormattedText(body, text);
    node.dataset.rawText = text;
    scrollChatToBottom();
  }

  function renderChatFromMemory() {
    el.chat.replaceChildren();
    MEMORY.forEach(m => addMessage(m.text, m.role === 'user' ? 'user' : 'ai'));
    document.body.classList.toggle('has-conversation', MEMORY.length > 0);
    scrollChatToBottom();
  }

  function renderHistoryList() {
    if (!el.historyList) return;
    const visible = CONVERSATIONS.filter(c => c.messages && c.messages.length).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (el.historyCount) el.historyCount.textContent = visible.length ? String(visible.length) : '';
    el.historyList.replaceChildren();

    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'Mission logs appear here.';
      el.historyList.appendChild(empty);
      return;
    }

    visible.forEach(item => {
      const row = document.createElement('div');
      row.className = 'history-row';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'history-item';
      button.setAttribute('aria-current', String(item.id === ACTIVE_CONVERSATION_ID));

      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5zM5 5.5v15');
      icon.appendChild(path);

      const label = document.createElement('span');
      label.className = 'history-item-label';
      label.textContent = item.title || conversationTitle(item.messages);

      button.append(icon, label);
      button.addEventListener('click', () => switchConversation(item.id));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'history-delete';
      delBtn.title = 'Delete session';
      delBtn.setAttribute('aria-label', 'Delete session');
      delBtn.textContent = '×';
      delBtn.addEventListener('click', e => {
        e.stopPropagation();
        deleteConversation(item.id);
      });

      row.append(button, delBtn);
      el.historyList.appendChild(row);
    });
  }

  function renderNotesList() {
    if (!el.notesList) return;
    if (el.notesCount) el.notesCount.textContent = NOTES.length ? String(NOTES.length) : '';
    el.notesList.replaceChildren();

    if (!NOTES.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'No saved notes yet. Say "note buy resistors" or add one above.';
      el.notesList.appendChild(empty);
      return;
    }

    NOTES.forEach((note, idx) => {
      const card = document.createElement('div');
      card.className = 'note-card';

      const content = document.createElement('div');
      content.className = 'note-card-text';
      content.textContent = `${idx + 1}. ${note.text}`;
      const stamp = document.createElement('small');
      stamp.textContent = new Date(note.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      content.appendChild(stamp);

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'history-delete';
      del.textContent = '×';
      del.title = 'Delete note';
      del.addEventListener('click', () => {
        NOTES.splice(idx, 1);
        persistActiveState();
        renderNotesList();
        updateTelemetry();
      });

      card.append(content, del);
      el.notesList.appendChild(card);
    });
  }

  function renderTimersStrip() {
    if (!el.timersStrip) return;
    el.timersStrip.replaceChildren();
    el.timersStrip.hidden = ACTIVE_TIMERS.length === 0;
    const now = Date.now();
    ACTIVE_TIMERS.forEach(timer => {
      const remainingSec = Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
      const min = Math.floor(remainingSec / 60);
      const sec = String(remainingSec % 60).padStart(2, '0');
      const pill = document.createElement('span');
      pill.className = 'timer-pill';
      pill.textContent = `⏱ ${timer.label}: ${min}:${sec}`;

      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = '×';
      cancel.title = 'Cancel timer';
      cancel.addEventListener('click', () => {
        clearTimeout(timer.timeoutId);
        const i = ACTIVE_TIMERS.indexOf(timer);
        if (i >= 0) ACTIVE_TIMERS.splice(i, 1);
        renderTimersStrip();
      });
      pill.appendChild(cancel);
      el.timersStrip.appendChild(pill);
    });
  }

  setInterval(() => {
    if (ACTIVE_TIMERS.length) renderTimersStrip();
  }, 1000);

  // ===== 7. CONVERSATION MANAGEMENT =====
  function closeSidebarOnMobile() {
    if (window.matchMedia('(max-width: 820px)').matches) {
      document.body.classList.remove('sidebar-open');
      if (el.sidebarBackdrop) el.sidebarBackdrop.hidden = true;
    }
  }

  function toggleSidebar() {
    if (window.matchMedia('(max-width: 820px)').matches) {
      const open = !document.body.classList.contains('sidebar-open');
      document.body.classList.toggle('sidebar-open', open);
      if (el.sidebarBackdrop) el.sidebarBackdrop.hidden = !open;
    } else {
      document.body.classList.toggle('sidebar-collapsed');
    }
  }

  function switchConversation(id) {
    if (id === ACTIVE_CONVERSATION_ID) {
      closeSidebarOnMobile();
      return;
    }
    const next = CONVERSATIONS.find(c => c.id === id);
    if (!next) return;
    const current = currentConversation();
    if (current) {
      current.messages = MEMORY.slice(-120);
      current.updatedAt = Date.now();
    }
    ACTIVE_CONVERSATION_ID = id;
    MEMORY = next.messages.slice(-120);
    persistActiveState();
    renderChatFromMemory();
    renderHistoryList();
    updateTelemetry();
    closeSidebarOnMobile();
  }

  function startNewConversation() {
    if (!MEMORY.length) {
      el.input.focus();
      closeSidebarOnMobile();
      return;
    }
    const current = currentConversation();
    if (current) {
      current.messages = MEMORY.slice(-120);
      current.updatedAt = Date.now();
    }
    const fresh = { id: makeId('chat'), title: 'New Mission', updatedAt: Date.now(), messages: [] };
    CONVERSATIONS.unshift(fresh);
    CONVERSATIONS = CONVERSATIONS.slice(0, 30);
    ACTIVE_CONVERSATION_ID = fresh.id;
    MEMORY = [];
    persistActiveState();
    renderChatFromMemory();
    renderHistoryList();
    updateTelemetry();
    el.input.value = '';
    el.input.style.height = 'auto';
    el.input.focus();
    closeSidebarOnMobile();
  }

  function deleteConversation(id) {
    CONVERSATIONS = CONVERSATIONS.filter(c => c.id !== id);
    if (id === ACTIVE_CONVERSATION_ID) {
      if (CONVERSATIONS.length) {
        ACTIVE_CONVERSATION_ID = CONVERSATIONS[0].id;
        MEMORY = CONVERSATIONS[0].messages.slice(-120);
      } else {
        const fresh = { id: makeId('chat'), title: 'New Mission', updatedAt: Date.now(), messages: [] };
        CONVERSATIONS = [fresh];
        ACTIVE_CONVERSATION_ID = fresh.id;
        MEMORY = [];
      }
      renderChatFromMemory();
    }
    persistActiveState();
    renderHistoryList();
    updateTelemetry();
  }

  // ===== 8. GEMINI BRAIN =====
  function getSystemInstruction() {
    return `You are J.A.R.V.I.S (Just A Rather Very Intelligent System), a razor-sharp, polite, subtly witty Iron Man personal AI assistant. Address the user as "${userName}". Be concise, structured, and helpful. Never fabricate live tool outputs or hardware measurements.`;
  }

  function buildModelCandidates() {
    const list = [selectedModel, ...DEFAULT_MODELS].map(m => String(m || '').trim()).filter(Boolean);
    return [...new Set(list)];
  }

  function extractGeminiText(data) {
    if (typeof data?.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
    const steps = Array.isArray(data?.steps) ? data.steps : Array.isArray(data?.outputs) ? data.outputs : [];
    if (steps.length) {
      const interactionReply = steps
        .filter(step => step && (step.type === 'model_output' || step.type === 'text' || !step.type))
        .flatMap(step => Array.isArray(step.content) ? step.content : typeof step.text === 'string' ? [{ type: 'text', text: step.text }] : [])
        .filter(part => part && typeof part.text === 'string')
        .map(part => part.text)
        .join('\n')
        .trim();
      if (interactionReply) return interactionReply;
    }
    const parts = data?.candidates?.[0]?.content?.parts;
    if (Array.isArray(parts)) {
      const joined = parts.map(p => (typeof p?.text === 'string' ? p.text : '')).join('').trim();
      if (joined) return joined;
    }
    return '';
  }

  function convertContentsToInteractionInput(contents) {
    return contents.map(turn => {
      const mappedParts = (turn.parts || []).map(part => {
        if (part.inlineData) {
          return {
            type: 'image',
            data: part.inlineData.data,
            mime_type: part.inlineData.mimeType || 'image/jpeg'
          };
        }
        return { type: 'text', text: String(part.text || '') };
      });
      return {
        type: turn.role === 'model' ? 'model_output' : 'user_input',
        content: mappedParts
      };
    });
  }

  function extractApiErrorMessage(data, fallbackMsg) {
    const err = Array.isArray(data) ? data[0]?.error : data?.error;
    return err?.message || fallbackMsg;
  }

  function isInvalidApiKeyError(message = '', status = 0) {
    if (status === 401 || status === 403) return true;
    return /api key not valid|api_key_invalid|permission denied|unauthorized/i.test(message);
  }

  function isRetryableGeminiError(message = '', status = 0) {
    if (isInvalidApiKeyError(message, status)) return false;
    if (/timed out|aborted|timeout/i.test(message)) return false;
    if (status === 429 || status === 503 || status >= 500 || status === 404) return true;
    return /high demand|temporar|quota|rate|unavailable|not found|deprecated|no longer available|overload/i.test(message);
  }

  async function fetchGeminiWithTimeout(url, body, timeoutMs = 45000) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': API_KEY
        },
        body: JSON.stringify(body),
        ...(controller ? { signal: controller.signal } : {})
      });
      const data = await response.json().catch(() => ({}));
      return { response, data };
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error(`Gemini request timed out after ${Math.round(timeoutMs / 1000)}s. Check your network/VPN or try another model in HUD Settings.`);
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function requestGenerateContentEndpoint(model, contents, systemInstruction, useLowThinking) {
    const body = { contents };
    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    if (useLowThinking && /^gemini-3\./i.test(model)) {
      body.generationConfig = { thinkingConfig: { thinkingLevel: 'low' } };
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    return await fetchGeminiWithTimeout(url, body, 45000);
  }

  async function requestGeminiGenerateContent(contents, systemInstruction = getSystemInstruction()) {
    const key = (API_KEY || '').trim();
    if (!key) {
      throw new Error('Gemini API key is not configured. Click "Configure API Key" or open HUD Settings.');
    }
    API_KEY = key;
    const candidates = buildModelCandidates();
    let lastError = null;

    for (const model of candidates) {
      if (document.body.classList.contains('is-thinking') && el.thinkingLabel) {
        el.thinkingLabel.textContent = `Querying ${model}...`;
      }

      // 1. Primary fast path: generateContent with low thinking latency for Gemini 3.x
      try {
        let { response, data } = await requestGenerateContentEndpoint(model, contents, systemInstruction, true);
        if (!response.ok && response.status === 400 && /thinking|generationConfig/i.test(extractApiErrorMessage(data, ''))) {
          ({ response, data } = await requestGenerateContentEndpoint(model, contents, systemInstruction, false));
        }

        const apiErrMsg = extractApiErrorMessage(data, `Gemini request failed (${response.status})`);
        if (response.ok && !(Array.isArray(data) ? data[0]?.error : data?.error)) {
          const reply = extractGeminiText(data);
          if (reply) return reply;
          const reason = data?.candidates?.[0]?.finishReason;
          throw new Error(reason ? `Gemini finished with ${reason} and no text.` : 'Gemini returned an empty response.');
        }

        lastError = new Error(apiErrMsg);
        if (isInvalidApiKeyError(apiErrMsg, response.status)) throw lastError;

        // 2. If generateContent says model requires Interactions API or is 404, try Interactions API
        if (response.status === 404 || /interactions api|not found|unsupported/i.test(apiErrMsg)) {
          const payload = {
            model,
            input: convertContentsToInteractionInput(contents),
            store: false
          };
          if (systemInstruction) payload.system_instruction = systemInstruction;
          if (/^gemini-3\./i.test(model)) payload.generation_config = { thinking_level: 'low' };

          const inter = await fetchGeminiWithTimeout(
            'https://generativelanguage.googleapis.com/v1beta/interactions?api_revision=2026-05-20',
            payload,
            45000
          );
          const interErr = extractApiErrorMessage(inter.data, `Interactions failed (${inter.response.status})`);
          if (inter.response.ok && !(Array.isArray(inter.data) ? inter.data[0]?.error : inter.data?.error)) {
            const reply = extractGeminiText(inter.data);
            if (reply) return reply;
          } else {
            lastError = new Error(interErr);
            if (isInvalidApiKeyError(interErr, inter.response.status)) throw lastError;
          }
        }

        if (!isRetryableGeminiError(lastError.message, response.status)) throw lastError;
      } catch (err) {
        lastError = err;
        if (!isRetryableGeminiError(err?.message || '')) throw err;
      }
    }
    throw lastError || new Error('All configured Gemini models failed.');
  }

  async function callGeminiChat(prompt) {
    const history = MEMORY.slice(-14).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));
    history.push({ role: 'user', parts: [{ text: prompt }] });
    return requestGeminiGenerateContent(history);
  }

  // ===== 9. SAFE MATH PARSER (NO EVAL) =====
  function evaluateMathExpression(expr) {
    const tokens = [];
    let i = 0;
    const s = expr.replace(/,/g, '').trim();
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let num = '';
        while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
        const val = Number(num);
        if (!Number.isFinite(val)) return null;
        tokens.push({ type: 'num', value: val });
        continue;
      }
      if ('+-*/%^()'.includes(ch)) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }
      return null;
    }
    if (!tokens.length) return null;

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
        const op = consume().value;
        const right = parsePower();
        if ((op === '/' || op === '%') && right === 0) throw new Error('Division by zero.');
        left = op === '*' ? left * right : op === '/' ? left / right : left % right;
      }
      return left;
    }

    function parsePower() {
      let base = parseUnary();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        consume();
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      if (peek() && peek().type === 'op' && peek().value === '(') {
        consume();
        const val = parseExpr();
        if (!peek() || peek().value !== ')') throw new Error('Mismatched parentheses.');
        consume();
        return val;
      }
      const tok = consume();
      if (!tok || tok.type !== 'num') throw new Error('Invalid math syntax.');
      return tok.value;
    }

    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return result;
  }

  // ===== 10. CLIENT-SIDE TOOLS (THE HANDS) =====
  async function fetchToolJson(url, timeoutMs = 9000) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : {});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function getWeatherSummary(data, placeLabel) {
    const current = data?.current_weather;
    if (!current || !Number.isFinite(Number(current.temperature))) {
      throw new Error('Weather data unavailable.');
    }
    const condition = WEATHER_CODES[current.weathercode] || 'Observed conditions';
    const wind = Number.isFinite(Number(current.windspeed)) ? `, wind ${current.windspeed} km/h` : '';
    return `${placeLabel}: ${current.temperature}°C (${condition}${wind}), ${userName}.`;
  }

  async function runWeatherTool(cityQuery = '') {
    if (cityQuery) {
      const geo = await fetchToolJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityQuery)}&count=1&language=en&format=json`
      );
      const place = geo?.results?.[0];
      if (!place) return `I could not locate coordinates for "${cityQuery}", ${userName}.`;
      const forecast = await fetchToolJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true`
      );
      const label = [place.name, place.country].filter(Boolean).join(', ');
      return getWeatherSummary(forecast, label);
    }

    if (!navigator.geolocation) {
      return `Geolocation is unavailable on this browser, ${userName}. Try asking "weather in Hyderabad" or any city name.`;
    }
    return await new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        async pos => {
          try {
            const forecast = await fetchToolJson(
              `https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current_weather=true`
            );
            resolve(getWeatherSummary(forecast, 'Local atmospheric scan'));
          } catch {
            resolve(`Weather service is currently unreachable, ${userName}.`);
          }
        },
        () => resolve(`Location access was declined, ${userName}. Try "weather in <city>" instead.`),
        { timeout: 5000, maximumAge: 300000 }
      );
    });
  }

  function buildDiagnosticsReport() {
    const bat = batteryRef
      ? `${Math.round(batteryRef.level * 100)}% (${batteryRef.charging ? 'Charging' : 'Discharging'})`
      : 'Unavailable in this browser';
    const lines = [
      `**STARK HUD DIAGNOSTICS REPORT**`,
      `- **AI Core:** ${API_KEY ? `Online (${selectedModel})` : 'Standby — Gemini API key not set'}`,
      `- **Network Link:** ${navigator.onLine !== false ? 'Online' : 'Offline'}`,
      `- **Battery Telemetry:** ${bat}`,
      `- **Voice Recognition:** ${SR ? (wakeWordEnabled ? 'Armed (Hey Jarvis)' : 'Ready') : 'Unsupported'}`,
      `- **Speech Synthesis:** ${'speechSynthesis' in window ? `Available (${voices.length} voices)` : 'Unsupported'}`,
      `- **Camera Optics:** ${navigator.mediaDevices?.getUserMedia ? 'Supported' : 'Unavailable'}`,
      `- **Memory Buffer:** ${MEMORY.length} prior messages in active session (${CONVERSATIONS.length} sessions stored)`,
      `- **Notes Storage:** ${NOTES.length} saved notes`,
      `- **Viewport:** ${window.innerWidth}×${window.innerHeight}px`
    ];
    return lines.join('\n');
  }

  async function handleTools(rawText) {
    const text = String(rawText || '').trim();
    const lower = text.toLowerCase();

    // 1. Web Launchers & Direct URLs
    if (/^(?:please\s+)?(?:open\s+)?(youtube|google|github)(?:\s+please)?[.!?]*$/i.test(text)) {
      const site = text.match(/(youtube|google|github)/i)[1].toLowerCase();
      const urls = { youtube: 'https://youtube.com', google: 'https://google.com', github: 'https://github.com' };
      window.open(urls[site], '_blank', 'noopener,noreferrer');
      return `Opening ${site.charAt(0).toUpperCase() + site.slice(1)}, ${userName}.`;
    }

    const urlMatch = text.match(/^(?:open|visit|go to)\s+(https?:\/\/\S+)\s*$/i);
    if (urlMatch) {
      try {
        const dest = new URL(urlMatch[1]);
        if (dest.protocol !== 'http:' && dest.protocol !== 'https:') {
          return `Only HTTP and HTTPS protocols are permitted, ${userName}.`;
        }
        window.open(dest.href, '_blank', 'noopener,noreferrer');
        return `Routing to ${dest.hostname}, ${userName}.`;
      } catch {
        return `That URL does not appear valid, ${userName}.`;
      }
    }

    const googleMatch = text.match(/^(?:google\s+search|search\s+(?:on\s+)?google)(?:\s+for)?\s+(.+)$/i);
    if (googleMatch) {
      const q = googleMatch[1].trim();
      window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
      return `Searching Google for "${q}", ${userName}.`;
    }

    const ytMatch = text.match(/^(?:play|youtube(?:\s+search)?|search\s+(?:on\s+)?youtube)(?:\s+for)?\s+(.+)$/i);
    if (ytMatch) {
      const q = ytMatch[1].trim();
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
      return `Searching YouTube for "${q}", ${userName}.`;
    }

    // 2. Wikipedia Lookup
    const wikiMatch = text.match(/^(?:search|wiki|wikipedia|look up)\s+(?:for\s+)?(.+)$/i);
    if (wikiMatch) {
      const q = wikiMatch[1].trim();
      try {
        const data = await fetchToolJson(
          `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(q)}&format=json&origin=*`
        );
        const hit = data?.query?.search?.[0];
        if (!hit) return `No Wikipedia archive matched "${q}", ${userName}.`;
        const snippet = String(hit.snippet || '')
          .replace(/<[^>]*>/g, '')
          .replace(/&quot;/g, '"')
          .replace(/&#0?39;/g, "'")
          .replace(/&amp;/g, '&');
        return `**${hit.title}:** ${snippet}`;
      } catch {
        return `Wikipedia lookup failed, ${userName}.`;
      }
    }

    // 3. System Diagnostics & Battery
    if (/\b(?:system diagnostics|diagnostics|system status|status report)\b/i.test(lower)) {
      return buildDiagnosticsReport();
    }
    if (/\b(?:battery|power level|charge level)\b/i.test(lower)) {
      if (!batteryRef) return `Battery telemetry is not exposed by this browser, ${userName}.`;
      const pct = Math.round(batteryRef.level * 100);
      return `Power reserve is at ${pct}% and ${batteryRef.charging ? 'currently charging' : 'running on battery'}, ${userName}.`;
    }

    // 4. Notes & Reminders
    const addNoteMatch = text.match(/^(?:note|remember|save note|add note)\s+(.+)$/i);
    if (addNoteMatch) {
      const noteText = addNoteMatch[1].trim();
      NOTES.unshift({ id: makeId('note'), text: noteText, createdAt: Date.now() });
      persistActiveState();
      renderNotesList();
      updateTelemetry();
      return `Logged to your notes, ${userName}: "${noteText}".`;
    }
    if (/^(?:show|list|read|my)\s+notes?$/i.test(lower)) {
      if (!NOTES.length) return `Your notes archive is empty, ${userName}.`;
      return `**Saved Notes (${NOTES.length}):**\n` + NOTES.map((n, i) => `${i + 1}. ${n.text}`).join('\n');
    }
    const delNoteMatch = lower.match(/^(?:delete|remove)\s+note\s+(\d+)$/i);
    if (delNoteMatch) {
      const idx = Number(delNoteMatch[1]) - 1;
      if (idx < 0 || idx >= NOTES.length) return `Note #${idx + 1} was not found, ${userName}.`;
      const removed = NOTES.splice(idx, 1)[0];
      persistActiveState();
      renderNotesList();
      updateTelemetry();
      return `Removed note #${idx + 1} ("${removed.text}"), ${userName}.`;
    }
    if (/^clear\s+notes$/i.test(lower)) {
      NOTES = [];
      persistActiveState();
      renderNotesList();
      updateTelemetry();
      return `All saved notes have been cleared, ${userName}.`;
    }

    // 5. Clipboard Copy Last Reply
    if (/^copy\s+last\s+(?:reply|response|message)$/i.test(lower)) {
      const lastAi = [...MEMORY].reverse().find(m => m.role === 'model');
      if (!lastAi) return `There is no previous response to copy, ${userName}.`;
      try {
        await navigator.clipboard.writeText(lastAi.text);
        return `Copied my previous response to your clipboard, ${userName}.`;
      } catch {
        return `Clipboard permission was blocked; use the Copy button on the message card, ${userName}.`;
      }
    }

    // 6. Time & Date
    if (/\b(?:what time(?: is it)?|current time|tell me the time|time now)\b/.test(lower) || /^time(?:\s+please)?[.!?]*$/.test(lower)) {
      const localTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const dateStr = new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
      return `It is ${localTime} on ${dateStr}, ${userName}.`;
    }

    // 7. Weather (City or GPS)
    if (/\bweather\b/i.test(lower)) {
      const cityMatch = text.match(/\bweather\s+(?:in|at|for)\s+([a-zA-Z\s.-]{2,40})[?.!]*$/i);
      return await runWeatherTool(cityMatch ? cityMatch[1].trim() : '');
    }

    // 8. Timers
    if (/\btimer\b/i.test(lower)) {
      const m = lower.match(/(\d+(?:\.\d+)?)\s*(seconds?|secs?|sec|s|minutes?|mins?|min|m|hours?|hrs?|hr|h)/i);
      if (!m) return `Specify a duration, ${userName}, such as "timer 5 minutes".`;
      const amount = Number(m[1]);
      const unit = m[2].toLowerCase();
      if (!Number.isFinite(amount) || amount <= 0) return `Timer duration must be greater than zero, ${userName}.`;
      const factor = /^h/.test(unit) ? 3600000 : /^s/.test(unit) ? 1000 : 60000;
      const ms = amount * factor;
      if (ms > 86400000) return `Maximum timer duration is 24 hours, ${userName}.`;

      const label = `${amount} ${unit}`;
      const timerObj = { id: makeId('tmr'), label, endsAt: Date.now() + ms, timeoutId: null };
      timerObj.timeoutId = setTimeout(() => {
        const idx = ACTIVE_TIMERS.indexOf(timerObj);
        if (idx >= 0) ACTIVE_TIMERS.splice(idx, 1);
        renderTimersStrip();
        playHudTone('alert');
        addMessage(`Timer complete (${label}), ${userName}.`, 'ai');
        speakWithWakePause(`Timer complete, ${userName}. ${label} have elapsed.`);
      }, ms);
      ACTIVE_TIMERS.push(timerObj);
      renderTimersStrip();
      return `Countdown armed for ${label}, ${userName}.`;
    }

    // 9. Safe Calculator
    const pctMatch = lower.match(/^(?:what is\s+|calculate\s+)?(\d+(?:\.\d+)?)\s*%\s+of\s+(\d+(?:\.\d+)?)[?.\s]*$/i);
    if (pctMatch) {
      const res = (Number(pctMatch[1]) / 100) * Number(pctMatch[2]);
      return `${pctMatch[1]}% of ${pctMatch[2]} is **${Number(res.toFixed(6))}**, ${userName}.`;
    }
    const calcMatch = text.match(/^(?:calculate|calc|compute|what is)\s+([0-9+\-*/%^().\s,]+)[?.\s]*$/i)
      || (/^[0-9\s().,]+(?:[+\-*/%^][0-9\s().,]+)+$/.test(text) ? [text, text] : null);
    if (calcMatch) {
      try {
        const val = evaluateMathExpression(calcMatch[1]);
        if (val !== null) return `Result: **${Number(val.toFixed(8))}**, ${userName}.`;
      } catch (err) {
        return `Calculation error: ${err.message}`;
      }
    }

    // 10. Dice & Coin
    if (/\b(?:roll\s+(?:a\s+)?dice|dice)\b/i.test(lower)) {
      return `Dice roll: **${Math.floor(Math.random() * 6) + 1}**, ${userName}.`;
    }
    if (/\b(?:flip\s+(?:a\s+)?coin|coin\s+flip|toss\s+a\s+coin)\b/i.test(lower)) {
      return `Coin toss: **${Math.random() < 0.5 ? 'Heads' : 'Tails'}**, ${userName}.`;
    }

    // 11. News
    if (/\b(?:tech\s+news|top\s+news|news)\b/i.test(lower) && !/\bbriefing\b/i.test(lower)) {
      try {
        const ids = await fetchToolJson('https://hacker-news.firebaseio.com/v0/topstories.json');
        if (!Array.isArray(ids) || !ids.length) throw new Error('No stories');
        const items = await Promise.all(
          ids.slice(0, 6).map(id => fetchToolJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(() => null))
        );
        const top = items.filter(x => x && typeof x.title === 'string').slice(0, 3);
        if (!top.length) throw new Error('No titles');
        return `**Top Tech Headlines:**\n` + top.map((s, i) => `${i + 1}. ${s.title}${s.url ? ` (${s.url})` : ''}`).join('\n');
      } catch {
        return `Tech news feed is unreachable right now, ${userName}.`;
      }
    }

    // 12. Crypto Snapshot
    if (/\b(?:bitcoin|btc|ethereum|eth|crypto)\b/i.test(lower) && !/\bbriefing\b/i.test(lower)) {
      try {
        const data = await fetchToolJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd,inr');
        const btc = data?.bitcoin;
        const eth = data?.ethereum;
        if (!btc?.usd) throw new Error('Missing crypto data');
        const parts = [`- **Bitcoin (BTC):** \$${btc.usd.toLocaleString()} (₹${btc.inr.toLocaleString()})`];
        if (eth?.usd) parts.push(`- **Ethereum (ETH):** \$${eth.usd.toLocaleString()} (₹${eth.inr.toLocaleString()})`);
        return `**Market Telemetry:**\n${parts.join('\n')}`;
      } catch {
        return `Crypto market feed is temporarily unavailable, ${userName}.`;
      }
    }

    // 13. Currency Exchange
    if (/\b(?:usd|dollar|dollars|eur|euro|gbp|exchange rate|to inr)\b/i.test(lower)) {
      const amountMatch = lower.match(/(\d+(?:\.\d+)?)/);
      const amount = amountMatch ? Number(amountMatch[1]) : 1;
      if (!Number.isFinite(amount) || amount <= 0) return `Please specify a positive amount, ${userName}.`;
      const base = /\beur|euro\b/i.test(lower) ? 'EUR' : /\bgbp|pound\b/i.test(lower) ? 'GBP' : 'USD';
      let rate = null;
      try {
        const data = await fetchToolJson(`https://open.er-api.com/v6/latest/${base}`);
        if (Number.isFinite(Number(data?.rates?.INR))) rate = Number(data.rates.INR);
      } catch {}
      if (!rate) {
        try {
          const backup = await fetchToolJson(`https://api.frankfurter.dev/v1/latest?base=${base}&symbols=INR`);
          if (Number.isFinite(Number(backup?.rates?.INR))) rate = Number(backup.rates.INR);
        } catch {}
      }
      if (!rate) return `Currency exchange service is unreachable right now, ${userName}.`;
      return `${amount} ${base} is approximately **₹${Math.round(amount * rate).toLocaleString()} INR**, ${userName}.`;
    }

    // 14. Dictionary Meaning
    const defMatch = text.match(/^(?:meaning(?:\s+of)?|define)\s+([a-zA-Z-]+)[?.!]*$/i);
    if (defMatch) {
      const word = defMatch[1].trim();
      try {
        const data = await fetchToolJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
        const def = data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition;
        if (def) return `**${word}:** ${def}`;
      } catch {}
      try {
        const dm = await fetchToolJson(`https://api.datamuse.com/words?sp=${encodeURIComponent(word)}&md=d&max=1`);
        const def = dm?.[0]?.defs?.[0]?.replace(/^[a-z]{1,5}\s+/i, '').trim();
        if (def) return `**${word}:** ${def}`;
      } catch {}
      return `No dictionary definition found for "${word}", ${userName}.`;
    }

    // 15. Translate
    const transMatch = text.match(/^translate\s+(.+?)(?:\s+to\s+([a-zA-Z]+))?$/i);
    if (transMatch) {
      const phrase = transMatch[1].trim();
      const targetName = (transMatch[2] || 'telugu').toLowerCase();
      const targetCode = LANG_CODES[targetName] || (targetName.length === 2 ? targetName : 'te');
      try {
        const data = await fetchToolJson(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(phrase)}&langpair=en|${encodeURIComponent(targetCode)}`
        );
        const translated = data?.responseData?.translatedText;
        if (!translated) throw new Error('Empty translation');
        return `Translation (${targetCode.toUpperCase()}): **${translated}**`;
      } catch {
        return `Translation service is currently unavailable, ${userName}.`;
      }
    }

    // 16. Strong Password Generator (never saved in MEMORY)
    if (/\b(?:generate|create|strong)\s+password\b/i.test(lower) || /^password$/i.test(lower)) {
      const cryptoObj = globalThis.crypto;
      if (!cryptoObj?.getRandomValues) return `Cryptographic random generation is unavailable here, ${userName}.`;
      const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '!@#$%&*'];
      const pool = sets.join('');
      const randIdx = max => {
        const limit = 0x100000000 - (0x100000000 % max);
        const buf = new Uint32Array(1);
        do { cryptoObj.getRandomValues(buf); } while (buf[0] >= limit);
        return buf[0] % max;
      };
      const chars = sets.map(set => set[randIdx(set.length)]);
      while (chars.length < 16) chars.push(pool[randIdx(pool.length)]);
      for (let i = chars.length - 1; i > 0; i--) {
        const j = randIdx(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      return `Your strong password: \`${chars.join('')}\``;
    }

    // 17. Joke & Quote
    if (/\b(?:tell me a joke|joke)\b/i.test(lower)) {
      try {
        const j = await fetchToolJson('https://official-joke-api.appspot.com/random_joke');
        if (j?.setup && j?.punchline) return `${j.setup} — ${j.punchline}`;
      } catch {}
      return `Why do programmers prefer dark mode? Because light attracts bugs.`;
    }
    if (/\b(?:quote|motivate)\b/i.test(lower)) {
      try {
        const q = await fetchToolJson('https://dummyjson.com/quotes/random');
        if (q?.quote && q?.author) return `"${q.quote}" — ${q.author}`;
      } catch {}
      return `"Sometimes you gotta run before you can walk." — Tony Stark`;
    }

    // 18. Stark Protocols (Offline Personality)
    if (/^house party protocol$/i.test(lower)) {
      return `House Party Protocol acknowledged, ${userName}. All Stark HUD subsystems, local tools, and voice optics are standing by.`;
    }

    return null;
  }

  // ===== 11. AGENT MODE =====
  const AGENT_TOOLS = {
    time: () => handleTools('what time is it'),
    weather: () => handleTools('weather'),
    news: () => handleTools('top news'),
    crypto: () => handleTools('bitcoin'),
    battery: () => handleTools('battery'),
    notes: () => handleTools('show notes')
  };

  function isAgentModeRequest(text) {
    if (agentModePinned) return true;
    return /\b(?:agent(?:\s+mode)?|morning\s+briefing|briefing|brief\s+me)\b/i.test(text)
      || (/\b(?:plan|analyze|research)\b/i.test(text) && /\b(?:time|weather|news|crypto|bitcoin|battery|notes)\b/i.test(text));
  }

  function deterministicAgentPlan(goal) {
    const t = goal.toLowerCase();
    const isBriefing = /\b(?:morning|daily|briefing|brief me)\b/.test(t);
    const chosen = [];
    if (isBriefing || /\btime\b/.test(t)) chosen.push('time');
    if (isBriefing || /\bweather\b/.test(t)) chosen.push('weather');
    if (isBriefing || /\bnews\b/.test(t)) chosen.push('news');
    if (/\b(?:crypto|bitcoin|btc|market)\b/.test(t)) chosen.push('crypto');
    if (isBriefing || /\bbattery|power|status\b/.test(t)) chosen.push('battery');
    if (isBriefing || /\bnotes?|reminders?\b/.test(t)) chosen.push('notes');
    return [...new Set(chosen)];
  }

  function parsePlanArray(raw) {
    const clean = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const s = clean.indexOf('[');
    const e = clean.lastIndexOf(']');
    if (s < 0 || e <= s) throw new Error('Invalid plan JSON');
    const arr = JSON.parse(clean.slice(s, e + 1));
    if (!Array.isArray(arr)) throw new Error('Plan is not an array');
    const allowed = new Set(Object.keys(AGENT_TOOLS));
    return [...new Set(arr.map(x => String(x || '').trim().toLowerCase()).filter(x => allowed.has(x)))];
  }

  async function runAgent(goal) {
    setThinking(true, 'Planning mission tools...');
    let plan = [];
    if (API_KEY) {
      try {
        const planPrompt = `Select only needed tools from [time, weather, news, crypto, battery, notes] for this goal. Return ONLY a JSON array of tool names. Goal: ${JSON.stringify(goal)}`;
        plan = parsePlanArray(await requestGeminiGenerateContent([{ role: 'user', parts: [{ text: planPrompt }] }], 'Return a valid JSON array only.'));
      } catch {
        plan = deterministicAgentPlan(goal);
      }
    } else {
      plan = deterministicAgentPlan(goal);
    }

    if (!plan.length) plan = ['time', 'battery', 'notes'];

    const results = {};
    for (let i = 0; i < plan.length; i++) {
      const toolName = plan[i];
      setThinking(true, `[${i + 1}/${plan.length}] Running ${toolName}...`);
      try {
        results[toolName] = await AGENT_TOOLS[toolName]();
      } catch (err) {
        results[toolName] = `Tool error: ${err?.message || 'failed'}`;
      }
    }

    if (API_KEY) {
      setThinking(true, 'Synthesizing J.A.R.V.I.S briefing...');
      try {
        const synthPrompt = `Goal: ${JSON.stringify(goal)}\nObserved tool results:\n${JSON.stringify(results, null, 2)}\nGive a crisp, intelligent J.A.R.V.I.S briefing for ${userName} using ONLY these observed facts.`;
        return await callGeminiChat(synthPrompt);
      } catch {
        // Fall through to local synthesis
      }
    }

    return `**J.A.R.V.I.S Mission Briefing for ${userName}:**\n` + Object.entries(results)
      .map(([k, v]) => `- **${k.toUpperCase()}:** ${String(v).replace(/\n+/g, ' ')}`)
      .join('\n');
  }

  // ===== 12. CORE MESSAGE PIPELINE =====
  async function handleUserSubmission(rawText) {
    const text = String(rawText || '').trim();
    if (!text && !pendingAttachment) return;

    playHudTone('send');

    if (pendingAttachment) {
      const attachment = pendingAttachment;
      const question = text || 'Analyze this image concisely and note key details.';
      clearAttachment();
      addMessage(question, 'user', { imageUrl: attachment.dataUrl });
      await askVision(attachment.base64, attachment.mime, question);
      return;
    }

    addMessage(text, 'user');
    await askJarvis(text);
  }

  async function askJarvis(prompt) {
    setThinking(true, 'J.A.R.V.I.S is thinking...');
    setJarvisVisualState('THINKING');
    const replyNode = addMessage('Processing request...', 'ai', { transient: true });

    try {
      if (isAgentModeRequest(prompt)) {
        const reply = await runAgent(prompt);
        MEMORY.push({ role: 'user', text: prompt });
        MEMORY.push({ role: 'model', text: reply });
        saveMemory();
        finalizeReply(replyNode, reply);
        return;
      }

      const toolReply = await handleTools(prompt);
      if (toolReply) {
        const isPassword = toolReply.startsWith('Your strong password:');
        if (!isPassword) {
          MEMORY.push({ role: 'user', text: prompt });
          MEMORY.push({ role: 'model', text: toolReply });
          saveMemory();
        }
        finalizeReply(
          replyNode,
          toolReply,
          isPassword ? `Strong password generated and displayed on your HUD, ${userName}.` : toolReply
        );
        return;
      }

      const aiReply = await callGeminiChat(prompt);
      MEMORY.push({ role: 'user', text: prompt });
      MEMORY.push({ role: 'model', text: aiReply });
      saveMemory();
      finalizeReply(replyNode, aiReply);
    } catch (err) {
      setJarvisVisualState('ERROR');
      updateMessage(replyNode, `HUD Error: ${err?.message || 'Request failed.'}`);
      playHudTone('alert');
      setTimeout(() => setJarvisVisualState('IDLE'), 2200);
    } finally {
      setThinking(false);
      if (wakeCommandPending && !wakeReplyPending) finishWakeReply();
    }
  }

  function finalizeReply(replyNode, displayText, speechText = displayText) {
    replyNode.classList.remove('transient');
    updateMessage(replyNode, displayText);
    // Attach action buttons now that message is finalized
    const head = replyNode.querySelector('.msg-head');
    if (head && !head.querySelector('.msg-tools')) {
      const tools = document.createElement('div');
      tools.className = 'msg-tools';

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'msg-tool-btn';
      speakBtn.textContent = 'Speak';
      speakBtn.addEventListener('click', () => speak(replyNode.dataset.rawText || displayText));

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'msg-tool-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(replyNode.dataset.rawText || displayText);
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
        } catch {}
      });
      tools.append(speakBtn, copyBtn);
      head.appendChild(tools);
    }

    playHudTone('reply');
    setJarvisVisualState('SPEAKING');
    speakAssistantReply(speechText);
    setTimeout(() => {
      if (visualState === 'SPEAKING') setJarvisVisualState('IDLE');
    }, 2600);
  }

  async function askVision(base64, mime, question) {
    setThinking(true, 'Analyzing visual input...');
    setJarvisVisualState('THINKING');
    const replyNode = addMessage('Scanning visual input...', 'ai', { transient: true });
    try {
      const reply = await requestGeminiGenerateContent([
        {
          role: 'user',
          parts: [
            { text: question },
            { inlineData: { mimeType: mime || 'image/jpeg', data: base64 } }
          ]
        }
      ]);
      MEMORY.push({ role: 'user', text: `[IMAGE] ${question}` });
      MEMORY.push({ role: 'model', text: reply });
      saveMemory();
      finalizeReply(replyNode, reply);
    } catch (err) {
      setJarvisVisualState('ERROR');
      updateMessage(replyNode, `Vision Error: ${err?.message || 'Image analysis failed.'}`);
      playHudTone('alert');
      setTimeout(() => setJarvisVisualState('IDLE'), 2200);
    } finally {
      setThinking(false);
    }
  }

  // ===== 13. ATTACHMENTS & LIVE CAMERA OPTICS =====
  function setAttachment(dataUrl, mime, name) {
    const base64 = String(dataUrl || '').split(',')[1] || '';
    if (!base64) return;
    pendingAttachment = { base64, mime: mime || 'image/jpeg', dataUrl, name: name || 'Image' };
    if (el.attachThumb) el.attachThumb.src = dataUrl;
    if (el.attachName) el.attachName.textContent = pendingAttachment.name;
    if (el.attachPreview) el.attachPreview.hidden = false;
    el.input.placeholder = 'Ask about this image (or Send)...';
    el.input.focus();
  }

  function clearAttachment() {
    pendingAttachment = null;
    if (el.attachPreview) el.attachPreview.hidden = true;
    if (el.imgInput) el.imgInput.value = '';
    el.input.placeholder = 'Ask J.A.R.V.I.S...';
  }

  async function openLiveCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      addMessage('Live camera capture is unavailable in this browser. Use the image upload button instead.', 'system');
      return;
    }
    try {
      stopCameraStream();
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing },
        audio: false
      });
      if (el.cameraVideo) el.cameraVideo.srcObject = cameraStream;
      if (el.cameraModal) el.cameraModal.hidden = false;
      if (el.cameraScrim) el.cameraScrim.hidden = false;
    } catch (err) {
      addMessage(`Could not access camera: ${err?.message || 'permission denied'}.`, 'system');
    }
  }

  function stopCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop());
      cameraStream = null;
    }
    if (el.cameraVideo) el.cameraVideo.srcObject = null;
  }

  function closeLiveCamera() {
    stopCameraStream();
    if (el.cameraModal) el.cameraModal.hidden = true;
    if (el.cameraScrim) el.cameraScrim.hidden = true;
  }

  // ===== 14. SPEECH RECOGNITION, WAKE WORD & TTS =====
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = SR ? new SR() : null;
  const WAKE_WORD_PATTERN = /\bhey[\s,.:;!?-]*jarvis\b/i;

  let wakeWordEnabled = false;
  let wakeAwaitingCommand = false;
  let wakePromptPending = false;
  let wakeReplyPending = false;
  let pendingWakeReplyText = null;
  let wakeCommandPending = false;
  let recognitionActive = false;
  let recognitionMode = 'manual';
  let wakeRestartTimer = null;
  let voices = [];

  if (rec) rec.lang = 'en-US';

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch {
      voices = [];
    }
    if (!el.voiceSelect) return;
    const prev = selectedVoiceUri;
    el.voiceSelect.replaceChildren();
    const defOpt = document.createElement('option');
    defOpt.value = '';
    defOpt.textContent = 'Auto (Best English / J.A.R.V.I.S Voice)';
    el.voiceSelect.appendChild(defOpt);
    voices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      el.voiceSelect.appendChild(opt);
    });
    el.voiceSelect.value = prev;
  }
  loadVoices();
  if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = loadVoices;

  function updateWakeUI(customMsg) {
    if (el.wakeBtn) {
      el.wakeBtn.classList.toggle('active', wakeWordEnabled);
      el.wakeBtn.classList.toggle('listening', wakeWordEnabled && recognitionActive);
      el.wakeBtn.setAttribute('aria-pressed', String(wakeWordEnabled));
    }
    if (el.wakeStatus) {
      el.wakeStatus.textContent = customMsg || (wakeWordEnabled
        ? (document.hidden ? 'PAUSED (BG)' : wakeAwaitingCommand ? 'NEXT CMD' : recognitionActive ? 'LISTENING' : 'WAKE: ON')
        : 'WAKE: OFF');
    }
    updateTelemetry();
  }

  function stopRecognition() {
    if (!rec || !recognitionActive) return;
    try { rec.stop(); } catch { recognitionActive = false; }
  }

  function startRecognition(mode = 'manual') {
    if (!rec || recognitionActive) return false;
    if (mode === 'wake' && document.hidden) {
      updateWakeUI('PAUSED (BG)');
      return false;
    }
    recognitionMode = mode;
    rec.continuous = mode === 'wake';
    rec.interimResults = false;
    try {
      rec.start();
      recognitionActive = true;
      if (mode === 'manual') el.micBtn.classList.add('listening');
      updateWakeUI();
      setJarvisVisualState('LISTENING');
      return true;
    } catch {
      recognitionActive = false;
      el.micBtn.classList.remove('listening');
      if (mode === 'wake') wakeWordEnabled = false;
      updateWakeUI();
      addMessage('Voice input could not start. Verify microphone permissions.', 'system');
      setJarvisVisualState('IDLE');
      return false;
    }
  }

  function scheduleWakeRestart() {
    if (wakeRestartTimer) clearTimeout(wakeRestartTimer);
    if (!wakeWordEnabled || wakeCommandPending || wakePromptPending || wakeReplyPending) return;
    wakeRestartTimer = setTimeout(() => {
      wakeRestartTimer = null;
      if (wakeWordEnabled && !document.hidden && !recognitionActive && !wakeCommandPending && !wakePromptPending && !wakeReplyPending) {
        startRecognition('wake');
      }
    }, 500);
  }

  function promptForWakeCommand() {
    wakeAwaitingCommand = true;
    wakePromptPending = true;
    updateWakeUI('SAY COMMAND');
    stopRecognition();
    playHudTone('wake');
    const ack = `At your service, ${userName}. Go ahead.`;
    addMessage(ack, 'ai', { transient: true });
    speak(ack, () => {
      wakePromptPending = false;
      if (wakeWordEnabled) scheduleWakeRestart();
    });
  }

  if (rec) {
    rec.onstart = () => {
      recognitionActive = true;
      updateWakeUI();
      setJarvisVisualState('LISTENING');
    };

    rec.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (!res.isFinal) continue;
        const transcript = res[0]?.transcript?.trim();
        if (!transcript) continue;

        if (!wakeWordEnabled) {
          if (recognitionMode === 'manual') handleUserSubmission(transcript);
          continue;
        }

        const wakeMatch = transcript.match(WAKE_WORD_PATTERN);
        if (wakeAwaitingCommand) {
          const cmd = wakeMatch
            ? transcript.slice(wakeMatch.index + wakeMatch[0].length).replace(/^[\s,.:;!?-]+/, '').trim()
            : transcript;
          if (cmd) {
            wakeAwaitingCommand = false;
            wakeCommandPending = true;
            updateWakeUI('PROCESSING');
            stopRecognition();
            handleUserSubmission(cmd);
            return;
          }
          if (wakeMatch) { promptForWakeCommand(); return; }
          continue;
        }

        if (!wakeMatch) continue;
        const cmd = transcript.slice(wakeMatch.index + wakeMatch[0].length).replace(/^[\s,.:;!?-]+/, '').trim();
        if (cmd) {
          wakeCommandPending = true;
          updateWakeUI('PROCESSING');
          stopRecognition();
          handleUserSubmission(cmd);
          return;
        }
        promptForWakeCommand();
        return;
      }
    };

    rec.onerror = event => {
      recognitionActive = false;
      el.micBtn.classList.remove('listening');
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        wakeWordEnabled = false;
        wakeAwaitingCommand = false;
        addMessage('Microphone permission denied. Allow mic access to use voice.', 'system');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        addMessage(`Voice recognition error (${event.error}).`, 'system');
      }
      updateWakeUI();
      if (!document.body.classList.contains('is-thinking')) setJarvisVisualState('IDLE');
    };

    rec.onend = () => {
      recognitionActive = false;
      el.micBtn.classList.remove('listening');
      if (wakeWordEnabled && document.hidden) {
        updateWakeUI('PAUSED (BG)');
      } else if (wakeWordEnabled && !wakeCommandPending && !wakePromptPending && !wakeReplyPending) {
        updateWakeUI('REARMING');
        scheduleWakeRestart();
      } else {
        updateWakeUI();
        if (!document.body.classList.contains('is-thinking')) setJarvisVisualState('IDLE');
      }
    };
  } else {
    if (el.wakeBtn) el.wakeBtn.disabled = true;
    if (el.wakeStatus) el.wakeStatus.textContent = 'NO VOICE';
  }

  function toggleWakeWord() {
    if (!rec) {
      addMessage('Speech recognition is not supported in this browser.', 'system');
      return;
    }
    wakeWordEnabled = !wakeWordEnabled;
    wakeAwaitingCommand = false;
    updateWakeUI();
    if (wakeWordEnabled) {
      playHudTone('wake');
      if (recognitionActive && recognitionMode === 'manual') stopRecognition();
      else if (!recognitionActive) startRecognition('wake');
    } else {
      if (wakeRestartTimer) clearTimeout(wakeRestartTimer);
      wakeRestartTimer = null;
      stopRecognition();
      updateWakeUI();
    }
  }

  function finishWakeReply() {
    wakeReplyPending = false;
    pendingWakeReplyText = null;
    wakeCommandPending = false;
    if (wakeWordEnabled) {
      wakeAwaitingCommand = true;
      updateWakeUI('NEXT CMD');
      scheduleWakeRestart();
    } else {
      updateWakeUI();
    }
  }

  function speakAssistantReply(text) {
    if (!autoSpeak) {
      if (wakeCommandPending) finishWakeReply();
      return;
    }
    const cleanForSpeech = String(text || '').replace(/[*`#]/g, '');
    if (wakeWordEnabled && wakeCommandPending) {
      wakeReplyPending = true;
      if (document.hidden) {
        pendingWakeReplyText = cleanForSpeech;
        return;
      }
      pendingWakeReplyText = null;
      speak(cleanForSpeech, finishWakeReply);
    } else {
      speak(cleanForSpeech);
    }
  }

  function speakWithWakePause(text) {
    if (!autoSpeak) return;
    if (!wakeWordEnabled) { speak(text); return; }
    wakePromptPending = true;
    stopRecognition();
    speak(text, () => {
      wakePromptPending = false;
      if (wakeWordEnabled) scheduleWakeRestart();
    });
  }

  function speak(text, onComplete) {
    let done = false;
    let fallback = null;
    const finish = () => {
      if (done) return;
      done = true;
      if (fallback) clearTimeout(fallback);
      if (typeof onComplete === 'function') onComplete();
    };
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      finish();
      return;
    }
    const clean = String(text || '').replace(/[*`#]/g, '').slice(0, 1200);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = speechRate;
    utterance.pitch = 0.94;

    const chosenVoice = (selectedVoiceUri && voices.find(v => v.voiceURI === selectedVoiceUri))
      || voices.find(v => /^en[-_](GB|IN|US)/i.test(v.lang))
      || voices.find(v => /^en/i.test(v.lang));
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    }
    utterance.onend = finish;
    utterance.onerror = finish;
    if (typeof onComplete === 'function') {
      fallback = setTimeout(finish, Math.max(8000, Math.min(60000, clean.length * 90)));
    }
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!wakeWordEnabled) return;
    if (document.hidden) {
      if (wakeRestartTimer) clearTimeout(wakeRestartTimer);
      wakeRestartTimer = null;
      if (recognitionActive) stopRecognition();
      updateWakeUI('PAUSED (BG)');
      return;
    }
    if (wakeReplyPending && pendingWakeReplyText !== null) {
      const txt = pendingWakeReplyText;
      pendingWakeReplyText = null;
      speak(txt, finishWakeReply);
      return;
    }
    if (!recognitionActive && !wakeCommandPending && !wakePromptPending && !wakeReplyPending) {
      scheduleWakeRestart();
    }
  });

  // ===== 15. SETTINGS DRAWER & EVENT BINDINGS =====
  function openSettings() {
    if (el.apiKeyInput) el.apiKeyInput.value = API_KEY;
    if (el.keyFeedback) el.keyFeedback.textContent = '';
    if (el.commanderNameInput) el.commanderNameInput.value = commanderName;
    if (el.userNameInput) el.userNameInput.value = userName;
    if (el.autoSpeakToggle) el.autoSpeakToggle.checked = autoSpeak;
    if (el.hudSfxToggle) el.hudSfxToggle.checked = hudSfxEnabled;
    if (el.speechRate) el.speechRate.value = String(speechRate);
    if (el.rateValue) el.rateValue.textContent = `${speechRate}x`;

    const presets = new Set(['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-flash-latest']);
    if (presets.has(selectedModel)) {
      el.modelSelect.value = selectedModel;
      el.customModelInput.hidden = true;
    } else {
      el.modelSelect.value = 'custom';
      el.customModelInput.hidden = false;
      el.customModelInput.value = selectedModel;
    }

    el.settingsPanel.hidden = false;
    el.settingsScrim.hidden = false;
    closeSidebarOnMobile();
  }

  function closeSettings() {
    if (el.apiKeyInput) {
      const typed = el.apiKeyInput.value.trim();
      if (typed && typed !== API_KEY) {
        API_KEY = typed;
        localStorage.setItem(KEYS.apiKey, API_KEY);
        updateTelemetry();
      }
    }
    el.settingsPanel.hidden = true;
    el.settingsScrim.hidden = true;
  }

  function bindEvents() {
    el.sendBtn.addEventListener('click', () => {
      const val = el.input.value;
      el.input.value = '';
      el.input.style.height = 'auto';
      handleUserSubmission(val);
    });

    el.input.addEventListener('input', () => {
      el.input.style.height = 'auto';
      el.input.style.height = `${Math.min(el.input.scrollHeight, 160)}px`;
    });

    el.input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        el.sendBtn.click();
      }
    });

    el.clearBtn.addEventListener('click', () => {
      MEMORY = [];
      saveMemory();
      renderChatFromMemory();
      setThinking(false);
      setJarvisVisualState('IDLE');
    });

    el.newChatBtn.addEventListener('click', startNewConversation);
    el.menuBtn.addEventListener('click', toggleSidebar);
    el.sidebarToggle.addEventListener('click', toggleSidebar);
    el.sidebarBackdrop.addEventListener('click', closeSidebarOnMobile);

    el.tabSessions.addEventListener('click', () => {
      el.tabSessions.classList.add('active');
      el.tabNotes.classList.remove('active');
      el.panelSessions.hidden = false;
      el.panelNotes.hidden = true;
    });
    el.tabNotes.addEventListener('click', () => {
      el.tabNotes.classList.add('active');
      el.tabSessions.classList.remove('active');
      el.panelNotes.hidden = false;
      el.panelSessions.hidden = true;
    });

    el.noteForm.addEventListener('submit', e => {
      e.preventDefault();
      const txt = el.noteInput.value.trim();
      if (!txt) return;
      NOTES.unshift({ id: makeId('note'), text: txt, createdAt: Date.now() });
      el.noteInput.value = '';
      persistActiveState();
      renderNotesList();
      updateTelemetry();
    });

    el.diagBtn.addEventListener('click', () => {
      closeSidebarOnMobile();
      handleUserSubmission('system diagnostics');
    });

    el.agentToggle.addEventListener('click', () => {
      agentModePinned = !agentModePinned;
      el.agentToggle.setAttribute('aria-pressed', String(agentModePinned));
      updateTelemetry();
    });

    el.wakeBtn.addEventListener('click', toggleWakeWord);
    el.micBtn.addEventListener('click', () => {
      if (!rec) {
        addMessage('Voice input is not supported in this browser.', 'system');
        return;
      }
      if (wakeWordEnabled) {
        addMessage('Disable Wake Word before triggering one-shot mic input.', 'system');
        return;
      }
      if (recognitionActive && recognitionMode === 'manual') stopRecognition();
      else startRecognition('manual');
    });

    // Vision & Camera
    el.camBtn.addEventListener('click', () => el.imgInput.click());
    el.imgInput.addEventListener('change', () => {
      const file = el.imgInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => setAttachment(reader.result, file.type, file.name);
      reader.readAsDataURL(file);
    });
    el.attachClear.addEventListener('click', clearAttachment);
    el.liveCamBtn.addEventListener('click', openLiveCamera);
    el.cameraClose.addEventListener('click', closeLiveCamera);
    el.cameraScrim.addEventListener('click', closeLiveCamera);
    el.cameraFlip.addEventListener('click', () => {
      cameraFacing = cameraFacing === 'environment' ? 'user' : 'environment';
      openLiveCamera();
    });
    el.cameraSnap.addEventListener('click', () => {
      if (!el.cameraVideo || !el.cameraVideo.videoWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = el.cameraVideo.videoWidth;
      canvas.height = el.cameraVideo.videoHeight;
      canvas.getContext('2d').drawImage(el.cameraVideo, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      closeLiveCamera();
      setAttachment(dataUrl, 'image/jpeg', 'Camera Capture.jpg');
    });

    // Quick Prompt Cards
    document.querySelectorAll('[data-prompt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const prompt = btn.dataset.prompt || '';
        if (prompt) handleUserSubmission(prompt);
      });
    });

    // Settings
    el.settingsOpen.addEventListener('click', openSettings);
    el.statCoreBtn.addEventListener('click', openSettings);
    el.bannerSetupBtn.addEventListener('click', openSettings);
    el.bannerDismissBtn.addEventListener('click', () => {
      bannerDismissed = true;
      el.apiBanner.hidden = true;
    });
    el.settingsClose.addEventListener('click', closeSettings);
    el.settingsScrim.addEventListener('click', closeSettings);

    el.toggleKeyVis.addEventListener('click', () => {
      const isPwd = el.apiKeyInput.type === 'password';
      el.apiKeyInput.type = isPwd ? 'text' : 'password';
      el.toggleKeyVis.textContent = isPwd ? 'Hide' : 'Show';
    });

    el.saveApiKey.addEventListener('click', () => {
      const val = el.apiKeyInput.value.trim();
      if (!val) {
        el.keyFeedback.textContent = 'Enter a valid Gemini API key first.';
        return;
      }
      API_KEY = val;
      localStorage.setItem(KEYS.apiKey, val);
      el.keyFeedback.textContent = 'API key saved locally.';
      updateTelemetry();
    });

    el.testApiKey.addEventListener('click', async () => {
      const val = el.apiKeyInput.value.trim();
      if (!val) {
        el.keyFeedback.textContent = 'Enter a Gemini API key first.';
        return;
      }
      API_KEY = val;
      localStorage.setItem(KEYS.apiKey, val);
      updateTelemetry();
      el.testApiKey.disabled = true;
      el.keyFeedback.textContent = `Testing ${selectedModel}...`;
      try {
        await requestGeminiGenerateContent(
          [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
          'Reply with OK only.'
        );
        el.keyFeedback.textContent = `Connected! ${selectedModel} responded.`;
      } catch (err) {
        el.keyFeedback.textContent = `Failed: ${err?.message || 'Unknown error'}`;
      } finally {
        el.testApiKey.disabled = false;
      }
    });

    el.removeApiKey.addEventListener('click', () => {
      API_KEY = '';
      localStorage.removeItem(KEYS.apiKey);
      localStorage.removeItem(KEYS.legacyApiKey);
      el.apiKeyInput.value = '';
      el.keyFeedback.textContent = 'API key removed from browser.';
      updateTelemetry();
    });

    el.modelSelect.addEventListener('change', () => {
      if (el.modelSelect.value === 'custom') {
        el.customModelInput.hidden = false;
        el.customModelInput.focus();
      } else {
        el.customModelInput.hidden = true;
        selectedModel = el.modelSelect.value;
        localStorage.setItem(KEYS.model, selectedModel);
      }
    });

    el.customModelInput.addEventListener('change', () => {
      const val = el.customModelInput.value.trim();
      if (val) {
        selectedModel = val;
        localStorage.setItem(KEYS.model, selectedModel);
      }
    });

    el.commanderNameInput.addEventListener('input', () => applyCommanderName(el.commanderNameInput.value, true));
    el.userNameInput.addEventListener('input', () => applyUserName(el.userNameInput.value, true));
    el.themeSelect.addEventListener('change', () => applyTheme(el.themeSelect.value));
    el.autoSpeakToggle.addEventListener('change', () => {
      autoSpeak = el.autoSpeakToggle.checked;
      localStorage.setItem(KEYS.autoSpeak, String(autoSpeak));
    });
    el.hudSfxToggle.addEventListener('change', () => {
      hudSfxEnabled = el.hudSfxToggle.checked;
      localStorage.setItem(KEYS.hudSfx, String(hudSfxEnabled));
    });
    el.voiceSelect.addEventListener('change', () => {
      selectedVoiceUri = el.voiceSelect.value;
      localStorage.setItem(KEYS.voiceUri, selectedVoiceUri);
    });
    el.speechRate.addEventListener('input', () => {
      speechRate = Number(el.speechRate.value) || 1.0;
      el.rateValue.textContent = `${speechRate.toFixed(2).replace(/\.00$/, '.0')}x`;
      localStorage.setItem(KEYS.speechRate, String(speechRate));
    });

    el.clearMemorySetting.addEventListener('click', () => {
      el.clearBtn.click();
      closeSettings();
    });

    el.clearAllData.addEventListener('click', () => {
      MEMORY = [];
      NOTES = [];
      CONVERSATIONS = [{ id: makeId('chat'), title: 'New Mission', updatedAt: Date.now(), messages: [] }];
      ACTIVE_CONVERSATION_ID = CONVERSATIONS[0].id;
      persistActiveState();
      renderChatFromMemory();
      renderHistoryList();
      renderNotesList();
      updateTelemetry();
      closeSettings();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!el.settingsPanel.hidden) closeSettings();
        if (!el.cameraModal.hidden) closeLiveCamera();
        closeSidebarOnMobile();
      }
    });

    window.addEventListener('online', updateTelemetry);
    window.addEventListener('offline', updateTelemetry);
  }

  // ===== 16. PWA SERVICE WORKER REGISTRATION =====
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const okHost = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!okHost) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // ===== 17. BOOTSTRAP =====
  loadInitialState();
  applyCommanderName(commanderName, false);
  applyUserName(userName, false);
  applyTheme(localStorage.getItem(KEYS.theme) || 'stark-cyan');
  renderHistoryList();
  renderNotesList();
  renderChatFromMemory();
  bindEvents();
  startCoreCanvas();
  initBatteryTelemetry();
  updateTelemetry();
  registerServiceWorker();
})();

/**
 * J.A.R.V.I.S Mobile Edition — Cloudflare Worker Automation
 *
 * Automated Daily Briefing via Telegram Bot + Cron Trigger.
 * Required Secrets (Cloudflare Dashboard -> Workers -> Settings -> Variables & Secrets):
 *   - TOKEN (or TELEGRAM_TOKEN): Telegram Bot token from @BotFather
 *   - CHAT_ID (or TELEGRAM_CHAT_ID): Target Telegram chat ID
 * Optional Secrets / Vars:
 *   - GEMINI_API_KEY: Enables AI-written J.A.R.V.I.S briefing summary
 *   - COMMANDER_NAME: Defaults to "Yohan Sir"
 *   - LAT / LON: Optional coordinates for local Open-Meteo weather
 *   - TRIGGER_SECRET: Bearer token required for manual POST /trigger requests
 */

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return await res.json();
}

async function gatherBriefingData(env) {
  const result = {
    generatedAt: new Date().toISOString(),
    weather: null,
    bitcoinUsd: null,
    headlines: []
  };

  const tasks = [];

  // 1. Optional Weather via Open-Meteo
  if (env.LAT && env.LON) {
    tasks.push(
      fetchJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(env.LAT)}&longitude=${encodeURIComponent(env.LON)}&current_weather=true`
      )
        .then(data => {
          if (data?.current_weather?.temperature !== undefined) {
            result.weather = `${data.current_weather.temperature}°C, wind ${data.current_weather.windspeed} km/h`;
          }
        })
        .catch(() => {})
    );
  }

  // 2. Bitcoin snapshot
  tasks.push(
    fetchJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr')
      .then(data => {
        if (data?.bitcoin?.usd) {
          result.bitcoinUsd = `$${Number(data.bitcoin.usd).toLocaleString()} (₹${Number(data.bitcoin.inr).toLocaleString()})`;
        }
      })
      .catch(() => {})
  );

  // 3. Top 3 Hacker News stories
  tasks.push(
    fetchJson('https://hacker-news.firebaseio.com/v0/topstories.json')
      .then(async ids => {
        if (!Array.isArray(ids)) return;
        const stories = await Promise.all(
          ids.slice(0, 5).map(id => fetchJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(() => null))
        );
        result.headlines = stories
          .filter(s => s && typeof s.title === 'string')
          .slice(0, 3)
          .map(s => s.title);
      })
      .catch(() => {})
  );

  await Promise.all(tasks);
  return result;
}

async function formatBriefingWithGemini(env, data) {
  const commander = env.COMMANDER_NAME || 'Yohan Sir';
  const fallbackLines = [
    `Good morning, ${commander}. J.A.R.V.I.S Morning Briefing:`,
    data.weather ? `• Weather: ${data.weather}` : null,
    data.bitcoinUsd ? `• Bitcoin: ${data.bitcoinUsd}` : null,
    data.headlines.length ? `• Top Tech:\n${data.headlines.map((h, i) => `  ${i + 1}. ${h}`).join('\n')}` : null
  ].filter(Boolean);

  const fallbackText = fallbackLines.join('\n\n');
  if (!env.GEMINI_API_KEY) return fallbackText;

  try {
    const prompt = `Write a concise, witty Iron Man J.A.R.V.I.S morning briefing for ${commander} using ONLY these verified facts:\n${JSON.stringify(data, null, 2)}`;
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      }
    );
    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    return text || fallbackText;
  } catch {
    return fallbackText;
  }
}

async function sendTelegramMessage(env, text) {
  const token = env.TOKEN || env.TELEGRAM_TOKEN;
  const chatId = env.CHAT_ID || env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    throw new Error('Missing Telegram TOKEN or CHAT_ID secret in Cloudflare Worker environment.');
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: text.slice(0, 4000)
    })
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.ok) {
    throw new Error(payload.description || `Telegram API error (${res.status})`);
  }
  return payload;
}

async function runMorningBriefing(env) {
  const data = await gatherBriefingData(env);
  const message = await formatBriefingWithGemini(env, data);
  return await sendTelegramMessage(env, message);
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runMorningBriefing(env));
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return Response.json({
        status: 'online',
        service: 'jarvis-mobile-automation',
        endpoints: ['GET /', 'POST /trigger']
      });
    }

    if (request.method === 'POST' && url.pathname === '/trigger') {
      const secret = env.TRIGGER_SECRET;
      const auth = request.headers.get('Authorization') || '';
      if (!secret || auth !== `Bearer ${secret}`) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
      try {
        await runMorningBriefing(env);
        return Response.json({ ok: true, sent: true });
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    return Response.json({ error: 'Not found' }, { status: 404 });
  }
};

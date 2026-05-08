// ─────────────────────────────────────────────────────
//  APEX Analytics — Production Server
//  Node 18+  |  express · cors · dotenv · express-rate-limit
// ─────────────────────────────────────────────────────
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Rate limiter: 1 request / 6 seconds per IP ───────
const limiter = rateLimit({
  windowMs       : 6000,
  max            : 1,
  message        : { error: 'Too many requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders  : false,
});

// ── Health check ─────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status  : 'ok',
    version : '1.0.0',
    time    : new Date().toISOString(),
    ready   : !!process.env.ANTHROPIC_API_KEY,
  });
});

// ── Main analysis endpoint ────────────────────────────
app.post('/api/analyze', limiter, async (req, res) => {
  const { company } = req.body || {};
  if (!company || typeof company !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "company" field.' });
  }
  const safe = company.trim().slice(0, 200);
  if (!safe) return res.status(400).json({ error: 'Company name is empty.' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('[APEX] ANTHROPIC_API_KEY not set.');
    return res.status(500).json({ error: 'API key not configured on server. Set ANTHROPIC_API_KEY in .env' });
  }

  let rawText = '';
  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method : 'POST',
      headers: {
        'Content-Type'      : 'application/json',
        'x-api-key'         : apiKey,
        'anthropic-version' : '2023-06-01',
      },
      body: JSON.stringify({
        model      : 'claude-sonnet-4-20250514',
        max_tokens : 4000,
        messages   : [{ role: 'user', content: buildPrompt(safe) }],
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error('[APEX] Upstream', upstream.status, detail.slice(0, 200));
      return res.status(502).json({ error: `AI service error ${upstream.status}.` });
    }

    const data = await upstream.json();
    rawText = (data.content?.[0]?.text || '').trim();
    const clean = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(clean);
    return res.json({ success: true, data: parsed });

  } catch (err) {
    if (err instanceof SyntaxError) {
      console.error('[APEX] JSON parse error. Snippet:', rawText.slice(0, 300));
      return res.status(502).json({ error: 'AI returned malformed data. Please try again.' });
    }
    console.error('[APEX] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ── SPA catch-all ─────────────────────────────────────
app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
);

// ── Boot ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   APEX Analytics  v1.0.0                 ║
  ╠══════════════════════════════════════════╣
  ║  http://localhost:${String(PORT).padEnd(24)}║
  ║  Key: ${process.env.ANTHROPIC_API_KEY ? '✓ configured' : '✗ MISSING — add to .env'}${' '.repeat(Math.max(0,32-(process.env.ANTHROPIC_API_KEY?12:27)))}║
  ╚══════════════════════════════════════════╝
  `);
});

// ── Prompt ────────────────────────────────────────────
function buildPrompt(company) {
  return `You are a world-class financial analyst with CFA-level expertise.
Analyze the public company "${company}" and return a single JSON object.
Use realistic, well-reasoned estimates based on publicly known information as of early 2025.
All numbers must be plausible and internally consistent.

Return ONLY raw JSON — absolutely no markdown fences, no commentary, no text before or after.

Required JSON schema:
{
  "company": {
    "name": string,
    "ticker": string,
    "sector": string,
    "exchange": string,
    "founded": number,
    "employees": string,
    "hq": string,
    "description": string
  },
  "price": {
    "current": number,
    "dayChange": number,
    "dayChangePct": number,
    "week52High": number,
    "week52Low": number,
    "avgVolume": string,
    "marketCap": string,
    "beta": number
  },
  "sentiment": {
    "overall": number,
    "social": number,
    "news": number,
    "analyst": number,
    "institutional": number,
    "summary": string
  },
  "assets": {
    "totalAssets": string,
    "currentAssets": string,
    "fixedAssets": string,
    "cashEquivalents": string,
    "intangibles": string,
    "notes": string
  },
  "debts": {
    "totalDebt": string,
    "longTermDebt": string,
    "shortTermDebt": string,
    "debtToEquity": number,
    "interestCoverage": number,
    "creditRating": string,
    "outlook": string,
    "notes": string
  },
  "revenue": {
    "annual": string,
    "yoy": number,
    "streams": [{ "name": string, "pct": number, "trend": "up" or "down" }],
    "grossMargin": number,
    "operatingMargin": number,
    "netMargin": number
  },
  "financials": {
    "eps": number,
    "pe": number,
    "forwardPe": number,
    "roe": number,
    "roa": number,
    "fcf": string,
    "dividendYield": number,
    "payoutRatio": number,
    "bookValue": number,
    "ebitda": string
  },
  "growth": {
    "revenueGrowth1Y": number,
    "revenueGrowth3Y": number,
    "earningsGrowth1Y": number,
    "earningsGrowth3Y": number,
    "userGrowth": string,
    "expansionPlans": string,
    "yoyData": [{ "year": string, "revenue": number, "earnings": number }]
  },
  "liquidity": {
    "currentRatio": number,
    "quickRatio": number,
    "cashRatio": number,
    "operatingCashFlow": string,
    "workingCapital": string,
    "assessment": string
  },
  "credit": {
    "score": number,
    "rating": string,
    "watchStatus": string,
    "debtServiceCoverage": number,
    "leverageRatio": number,
    "analysis": string
  },
  "stress": [
    {
      "scenario": string,
      "stockImpact": number,
      "revenueImpact": number,
      "probability": number,
      "description": string,
      "severity": "low" or "medium" or "high"
    }
  ],
  "geopolitical": [
    {
      "region": string,
      "flag": string,
      "exposure": string,
      "impact": "positive" or "negative" or "neutral",
      "score": number,
      "detail": string
    }
  ],
  "projection": {
    "historicalVolatility": number,
    "avgDailyMove": number,
    "avgWeeklyMove": number,
    "future": [
      {
        "year": string,
        "priceBase": number,
        "priceBull": number,
        "priceBear": number,
        "revenue": string,
        "dividend": number,
        "eps": number
      }
    ],
    "summary": string
  },
  "risk": {
    "intraday": {
      "rating": "Low" or "Medium" or "High" or "Very High",
      "score": number,
      "spread": string,
      "avgVolatility": string,
      "keyRisks": [string],
      "opportunities": [string],
      "strategy": string
    },
    "scalping": {
      "rating": "Low" or "Medium" or "High" or "Very High",
      "score": number,
      "momentum": string,
      "gapRisk": string,
      "keyRisks": [string],
      "opportunities": [string],
      "strategy": string
    },
    "position": {
      "rating": "Low" or "Medium" or "High" or "Very High",
      "score": number,
      "trend": string,
      "support": number,
      "resistance": number,
      "keyRisks": [string],
      "opportunities": [string],
      "strategy": string
    },
    "longterm": {
      "rating": "Low" or "Medium" or "High" or "Very High",
      "score": number,
      "moat": string,
      "growthOutlook": string,
      "keyRisks": [string],
      "opportunities": [string],
      "strategy": string
    }
  }
}

Rules:
- stress: minimum 7 scenarios (macro, sector, regulatory, competitive, geopolitical, black-swan)
- geopolitical: minimum 6 regions
- projection.future: exactly 5 entries, years 2025-2029
- growth.yoyData: minimum 6 years (2019-2024)
- revenue.streams: minimum 4, must sum to 100
- priceBear < priceBase < priceBull for every projection year`;
}

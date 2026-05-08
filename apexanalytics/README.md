# APEX Analytics 📊

**AI-powered financial intelligence engine** — market sentiment, financial statements, stress testing, geopolitical risk, price projections, and 4-perspective trading risk analysis for any public company.

---

## Features

| Module | What it covers |
|---|---|
| **Overview** | Revenue streams, margins, key metrics, historical bar chart |
| **Financials** | Assets, liabilities, debt structure, liquidity, valuation |
| **Sentiment** | Social · News · Analyst · Institutional radar + pie |
| **Growth** | YoY revenue & earnings, expansion plans, user growth |
| **Stress Test** | 7+ scenarios: macro, regulatory, competitive, black-swan |
| **Geopolitical** | 6+ regional exposure scores with flags and detail |
| **Projections** | Bull/Base/Bear price chart + 5-year table (EPS, revenue, dividend) |
| **Risk Analysis** | 4-perspective cards: Intraday · Scalping · Position · Long-Term |

---

## Quick Start

### 1. Clone & install

```bash
git clone https://github.com/your-username/apex-analytics.git
cd apex-analytics
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and add your Anthropic API key:
#   ANTHROPIC_API_KEY=sk-ant-...
```

Get an API key at: https://console.anthropic.com

### 3. Run locally

```bash
npm start
# → http://localhost:3000
```

---

## Deployment Options

### Option A — Render.com (Recommended, free tier)

1. Push repo to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variable:** `ANTHROPIC_API_KEY=sk-ant-...`
5. Deploy → get a `*.onrender.com` URL
6. Add your custom domain (see below)

### Option B — Railway.app

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set ANTHROPIC_API_KEY=sk-ant-...
railway domain   # add apexanalytics.in here
```

### Option C — Fly.io

```bash
npm install -g flyctl
flyctl launch
flyctl secrets set ANTHROPIC_API_KEY=sk-ant-...
flyctl deploy
```

### Option D — VPS / DigitalOcean (Ubuntu)

```bash
# On server:
sudo apt update && sudo apt install -y nodejs npm nginx
npm install -g pm2

git clone https://github.com/your-username/apex-analytics.git
cd apex-analytics && npm install

# Create .env with your API key
pm2 start server.js --name apex
pm2 startup && pm2 save

# Nginx reverse proxy
sudo nano /etc/nginx/sites-available/apexanalytics
```

Nginx config:
```nginx
server {
    listen 80;
    server_name apexanalytics.in www.apexanalytics.in;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/apexanalytics /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Free SSL via Let's Encrypt:
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d apexanalytics.in -d www.apexanalytics.in
```

---

## Domain Registration

### Registering `apexanalytics.in`

1. Check availability at any registrar:
   - **GoDaddy** — https://in.godaddy.com
   - **Namecheap** — https://namecheap.com
   - **BigRock** — https://bigrock.in (India-focused)
   - **GoDaddy India** — https://godaddy.com/domainsearch/find?domainToCheck=apexanalytics.in

2. `.in` domains typically cost ₹600–₹900/year (~$8-11 USD)

3. If `apexanalytics.in` is taken, good alternatives:
   | Domain | Notes |
   |---|---|
   | `apexanalytics.co` | Clean, global |
   | `apexanalytics.app` | Modern, Google TLD |
   | `apexanalytics.io` | Popular for tech |
   | `apexfinance.in` | Finance-focused |
   | `apexintel.in` | Intelligence angle |
   | `tradeapex.in` | Trading-focused |
   | `apexmarkets.in` | Markets angle |

### DNS Setup (after deployment)

Add these DNS records at your registrar:

**For Render/Railway (CNAME)**
```
Type    Name    Value
CNAME   @       your-app.onrender.com
CNAME   www     your-app.onrender.com
```

**For VPS (A record)**
```
Type    Name    Value
A       @       YOUR.SERVER.IP.ADDRESS
A       www     YOUR.SERVER.IP.ADDRESS
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | — | Your Claude API key |
| `PORT` | No | `3000` | Server port |
| `NODE_ENV` | No | `development` | Set to `production` for deployment |
| `RATE_LIMIT_RPM` | No | `10` | Max requests/IP/minute |

---

## Architecture

```
apex-analytics/
├── server.js          # Express backend — proxies Anthropic API
├── public/
│   └── index.html     # Full SPA — Chart.js, Tabler Icons
├── .env.example       # Environment template
├── .gitignore
├── package.json
└── README.md
```

The server acts as a **secure proxy** — the API key never reaches the browser. All analysis requests go: `Browser → /api/analyze → Claude API → Browser`.

---

## Disclaimer

APEX Analytics provides AI-generated estimates for educational and research purposes only. Data is not real-time and should not be construed as financial advice. Always consult a licensed financial advisor before making investment decisions.

---

## License

MIT © 2025 APEX Analytics

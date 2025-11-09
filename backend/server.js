// CommonJS + Node 18+ global fetch => no node-fetch needed
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());               // allow your front-end to call this server
app.use(express.json());

const PORT = process.env.PORT || 8787;
const FINNHUB_KEY = process.env.FINNHUB_KEY;

if (!FINNHUB_KEY) {
  console.warn('WARNING: FINNHUB_KEY is not set in .env');
}

function q(url, params = {}) {
  const u = new URL(url);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) u.searchParams.set(k, v);
  }
  u.searchParams.set('token', FINNHUB_KEY);
  return u.toString();
}

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Proxy endpoints
app.get('/api/search', async (req, res) => {
  try {
    const url = q('https://finnhub.io/api/v1/search', { q: req.query.q || '' });
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `Finnhub ${r.status}` });
    res.json(await r.json());
  } catch (e) {
    res.status(500).json({ error: e.message || 'Search failed' });
  }
});

app.get('/api/profile', async (req, res) => {
  try {
    const url = q('https://finnhub.io/api/v1/stock/profile2', { symbol: req.query.symbol });
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `Finnhub ${r.status}` });
    res.json(await r.json());
  } catch (e) {
    res.status(500).json({ error: e.message || 'Profile failed' });
  }
});

app.get('/api/quote', async (req, res) => {
  try {
    const url = q('https://finnhub.io/api/v1/quote', { symbol: req.query.symbol });
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `Finnhub ${r.status}` });
    res.json(await r.json());
  } catch (e) {
    res.status(500).json({ error: e.message || 'Quote failed' });
  }
});

app.get('/api/metrics', async (req, res) => {
  try {
    const url = q('https://finnhub.io/api/v1/stock/metric', {
    symbol: req.query.symbol,
    metric: 'all'
  });
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `Finnhub ${r.status}` });
    res.json(await r.json());
  } catch (e) {
    res.status(500).json({ error: e.message || 'Metrics failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy running at http://localhost:${PORT}`);
});

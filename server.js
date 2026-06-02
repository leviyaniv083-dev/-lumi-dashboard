const express = require('express');
const https   = require('https');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Cache ─────────────────────────────────────────────────────────────────────
let cache = {
  meta:       null,   // { symbol, open, high, low, price, volume, change, changePct, lastUpdate }
  intraday:   [],     // [{ time, price, vol }]
  participants: {},   // { name: [{time,price,qty,val,type,counterparty}] }
  lastFetch:  0,
};

// ── Yahoo Finance fetch ───────────────────────────────────────────────────────
function fetchYahoo(symbol) {
  return new Promise((resolve, reject) => {
    const url = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1m&range=1d&includePrePost=false`;
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        'Accept': 'application/json',
        'Referer': 'https://finance.yahoo.com',
      }
    };
    https.get(url, options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(new Error('JSON parse error: ' + e.message)); }
      });
    }).on('error', reject);
  });
}

async function refreshData() {
  try {
    const raw = await fetchYahoo(process.env.SYMBOL || 'LUMI.TA');
    const result = raw?.chart?.result?.[0];
    if (!result) throw new Error('No data in response');

    const meta   = result.meta;
    const ts     = result.timestamp || [];
    const closes = result.indicators?.quote?.[0]?.close || [];
    const vols   = result.indicators?.quote?.[0]?.volume || [];

    // Build intraday array
    const intraday = ts.map((t, i) => ({
      time:  new Date(t * 1000).toLocaleTimeString('he-IL', { hour:'2-digit', minute:'2-digit', hour12: false }),
      price: Math.round((closes[i] || 0) * 100),  // convert ₪ to agorot
      vol:   vols[i] || 0,
    })).filter(r => r.price > 0);

    const open   = Math.round((meta.chartPreviousClose || meta.regularMarketOpen || 0) * 100);
    const price  = Math.round((meta.regularMarketPrice || 0) * 100);
    const change = price - open;
    const pct    = open ? ((change / open) * 100).toFixed(2) : '0.00';

    cache = {
      meta: {
        symbol:    meta.symbol,
        open,
        high:      Math.round((meta.regularMarketDayHigh || 0) * 100),
        low:       Math.round((meta.regularMarketDayLow  || 0) * 100),
        price,
        volume:    meta.regularMarketVolume || 0,
        change,
        changePct: pct,
        lastUpdate: new Date().toLocaleTimeString('he-IL'),
      },
      intraday,
      participants: cache.participants,  // keep uploaded participant data
      lastFetch: Date.now(),
    };

    console.log(`[${cache.meta.lastUpdate}] ${meta.symbol}: ${(price/100).toFixed(2)} ₪ (${pct}%)`);
  } catch(e) {
    console.error('Fetch error:', e.message);
  }
}

// Refresh on start and every 60s
refreshData();
setInterval(refreshData, 60_000);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '20mb' }));

// Live data API
app.get('/api/data', (req, res) => {
  res.json(cache);
});

// Upload participant data (Excel processed client-side, POST parsed trades)
app.post('/api/participants', (req, res) => {
  const { participants } = req.body;
  if (participants && typeof participants === 'object') {
    cache.participants = participants;
    res.json({ ok: true, names: Object.keys(participants) });
  } else {
    res.status(400).json({ error: 'Invalid data' });
  }
});

// Serve dashboard
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => console.log(`🚀 Dashboard running on port ${PORT}`));

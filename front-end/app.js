// ========= Configure your backend proxy base URL (no API key in client) =========
const API_BASE = "http://localhost:8787";
// ==============================================================================

// Element helpers
const $ = (id) => document.getElementById(id);
const companyInput = $("companyInput");
const searchBtn = $("searchBtn");
const statusBox = $("status");
const card = $("card");

// Output fields
const out = {
  name: $("companyName"),
  exchCur: $("exchangeCurrency"),
  price: $("price"),
  change: $("change"),
  symbol: $("symbol"),
  open: $("open"),
  high: $("high"),
  low: $("low"),
  prevClose: $("prevClose"),
  marketCap: $("marketCap"),
  // NEW:
  volume: $("volume"),
  pe: $("pe"),
  peg: $("peg"),
  roe: $("roe"),
  pb: $("pb"),
  de: $("de"),
};

// Auto year in footer
$("year").textContent = new Date().getFullYear();

/* =========================
   Formatting helpers
   ========================= */

// Money-ish numbers (2 dp, locale-aware)
function fmtMoney(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// Integers / big ints (commas)
function fmtInt(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Math.round(Number(n)).toLocaleString();
}

// Ratio-ish numbers with up to 2 dp
function fmtRatio(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// Percent helper: accepts 0–1 or 0–100 inputs
function fmtPct(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  const v = Number(n);
  const pct = Math.abs(v) <= 1 ? v * 100 : v;
  return pct.toFixed(2) + "%";
}

// Format large dollar values to T/B/M with two decimals
function fmtCapFromDollars(usd) {
  if (usd === null || usd === undefined || isNaN(usd)) return "—";
  const v = Number(usd);
  const abs = Math.abs(v);
  if (abs >= 1e12) return (v / 1e12).toFixed(2) + "T";
  if (abs >= 1e9)  return (v / 1e9 ).toFixed(2) + "B";
  if (abs >= 1e6)  return (v / 1e6 ).toFixed(2) + "M";
  return fmtMoney(v);
}

// Backend returns profile.marketCapitalization in **billions USD**
// Convert → dollars, then format nicely.
function fmtFinnhubMarketCap(billions) {
  if (billions === null || billions === undefined || isNaN(billions)) return "—";
  const usd = Number(billions) * 1e9; // billions → dollars
  return fmtCapFromDollars(usd);
}

/* =========================
   API helpers (through your backend proxy)
   Expected backend routes:
     GET /api/search?q=Company
     GET /api/profile?symbol=SYM
     GET /api/quote?symbol=SYM
     GET /api/metrics?symbol=SYM
   Each should forward to Finnhub and inject your API key server-side.
   ========================= */

async function backendJSON(path, params) {
  if (!API_BASE || API_BASE.includes("YOUR-BACKEND-URL")) {
    throw new Error("Backend not configured. Set API_BASE in app.js to your proxy URL.");
  }
  const u = new URL(path, API_BASE);
  Object.entries(params || {}).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { headers: { "Accept": "application/json" } });
  if (!r.ok) {
    if (r.status === 403) {
      throw new Error("403 Forbidden — backend denied. Check proxy key, plan limits, or referer rules.");
    }
    throw new Error(`Network error ${r.status}`);
  }
  return r.json();
}

// Find best symbol by company name
async function searchSymbolByCompanyName(name) {
  const j = await backendJSON("/api/search", { q: name });
  const results = (j.result || []).filter(x => x.symbol && x.description);
  if (results.length === 0) return null;
  const common = results.find(r => (r.type || "").toLowerCase().includes("common"));
  return common || results[0];
}

// Company profile
async function getProfile(symbol) {
  return backendJSON("/api/profile", { symbol });
}

// Realtime-ish quote
async function getQuote(symbol) {
  return backendJSON("/api/quote", { symbol });
}

// Fundamentals / ratios
async function getMetrics(symbol) {
  return backendJSON("/api/metrics", { symbol, metric: "all" });
}

/* =========================
   UI helpers
   ========================= */

function setStatus(msg, isError = false) {
  statusBox.textContent = msg || "";
  statusBox.style.color = isError ? "#ff9aa9" : "var(--muted)";
}

// --- Clear ‘X’ in the search bar ---
const clearBtn = document.getElementById("clearBtn");
function toggleClear() {
  clearBtn.style.display = companyInput.value.trim() ? "block" : "none";
}
function clearSearch() {
  companyInput.value = "";
  toggleClear();
  setStatus("Cleared. Type a company name.");
  card.classList.add("hidden");
  companyInput.focus();
}
companyInput.addEventListener("input", toggleClear);
clearBtn.addEventListener("click", clearSearch);
companyInput.addEventListener("keydown", (e) => { if (e.key === "Escape") clearSearch(); });
// initialize state:
toggleClear();

function showCard(data) {
  card.classList.remove("hidden");

  out.name.textContent = data.name || "—";
  out.exchCur.textContent = [data.exchange, data.currency].filter(Boolean).join(" • ") || "—";
  out.symbol.textContent = data.symbol || "—";

  out.open.textContent = fmtMoney(data.open);
  out.high.textContent = fmtMoney(data.high);
  out.low.textContent = fmtMoney(data.low);
  out.prevClose.textContent = fmtMoney(data.prevClose);

  // Market cap (billions → formatted)
  out.marketCap.textContent = fmtFinnhubMarketCap(data.marketCapBillions);

  // NEW fields:
  out.volume.textContent = data.volume != null ? fmtInt(data.volume) : "—";
  out.pe.textContent     = data.pe != null ? fmtRatio(data.pe)   : "—";
  out.peg.textContent    = data.peg != null ? fmtRatio(data.peg) : "—";
  out.roe.textContent    = data.roe != null ? fmtPct(data.roe)   : "—";
  out.pb.textContent     = data.pb != null ? fmtRatio(data.pb)   : "—";
  out.de.textContent     = data.de != null ? fmtRatio(data.de)   : "—";

  // Price & change chip
  const price = Number(data.price);
  const prev  = Number(data.prevClose);
  const change    = (isFinite(price) && isFinite(prev)) ? (price - prev) : null;
  const changePct = (isFinite(price) && isFinite(prev) && prev !== 0)
    ? (change / prev * 100)
    : null;

  out.price.textContent = isFinite(price) ? fmtMoney(price) : "—";

  if (change === null) {
    out.change.textContent = "—";
    out.change.className = "chip";
  } else {
    const sign = change >= 0 ? "+" : "";
    const pct  = (changePct ?? 0).toFixed(2);
    out.change.textContent = `${sign}${change.toFixed(2)} (${pct}%)`;
    out.change.className = "chip " + (change >= 0 ? "up" : "down");
  }
}

/* =========================
   Controller
   ========================= */

async function runSearch() {
  const q = companyInput.value.trim();
  if (!q) { setStatus("Please enter a company name."); return; }

  setStatus("Searching…");
  card.classList.add("hidden");

  try {
    const found = await searchSymbolByCompanyName(q);
    if (!found) {
      setStatus("No results. Try another name.", true);
      return;
    }

    setStatus(`Found: ${found.description} (${found.symbol}) — fetching details…`);

    // Fetch profile, quote, and metrics together
    const [profile, quote, metrics] = await Promise.all([
      getProfile(found.symbol),
      getQuote(found.symbol),
      getMetrics(found.symbol),
    ]);

    // Pull desired metrics with safe fallbacks (names may vary)
    const m = (metrics && metrics.metric) || {};
    const pe  = m.peTTM ?? m.peInclExtraTTM ?? m.peBasicExclExtraTTM ?? null;
    const peg = m.pegTTM ?? m.pegAnnual ?? null;
    const roe = m.roeTTM ?? m.roeAnnual ?? m.roe ?? null;  // could be 25 (percent) or 0.25 (ratio)
    const pb  = m.priceToBookTTM ?? m.pbAnnual ?? null;
    const de  = m.totalDebtToEquityAnnual ?? m.debtToEquityAnnual ?? m.debtEquityRatio ?? null;

    showCard({
      symbol: found.symbol,
      name: profile.name || found.description || found.symbol,
      exchange: profile.exchange || profile.market || "",
      currency: profile.currency || "USD",
      // IMPORTANT: backend passes through Finnhub value in billions
      marketCapBillions: profile.marketCapitalization,

      open: quote.o,
      high: quote.h,
      low: quote.l,
      price: quote.c,
      prevClose: quote.pc,

      // NEW fields:
      volume: quote.v ?? null,
      pe, peg, roe, pb, de,
    });

    setStatus("");
  } catch (err) {
    if (String(err.message || "").includes("403")) {
      setStatus(
        "403 Forbidden — check: 1) backend URL (API_BASE) is correct, 2) proxy holds valid Finnhub key, 3) plan/rate limits, 4) referer/domain rules.",
        true
      );
    } else {
      setStatus(err.message || "Something went wrong.", true);
    }
  }
}

// Events
searchBtn.addEventListener("click", runSearch);
companyInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runSearch(); });

// Focus input on load
companyInput.focus();

# 📈 Stock Overview (Finnhub + FastAPI Proxy)

A simple web app to search a **company name**, resolve its **stock symbol**, and view **live price data** and **fundamental metrics**.

## 📝 About
Instead of manually looking up stock ticker symbols or switching between finance websites, this app lets you simply **type a company name** (e.g., *Tesla*, *Apple*, *Netflix*).  
The system will automatically:

1. Find the correct stock **symbol** via Finnhub.
2. Fetch **real-time market data** (price, day movement, OHLC).
3. Display **financial performance indicators** that help evaluate the company:
   - P/E (Price-to-Earnings)
   - PEG (Price/Earnings Growth)
   - ROE (Return on Equity)
   - P/B (Price-to-Book)
   - D/E (Debt-to-Equity)

Your **API key never touches the browser**.  
The frontend requests data **through a secure FastAPI backend proxy**, so it's safe to host or publish publicly.

---

## 🚀 Features
- Search a company by name → auto-detect symbol
- Live price + day change indicator (green/red)
- Open, High, Low, Previous Close
- Market Cap (formatted T / B / M)
- Volume, P/E, PEG, ROE, P/B, D/E
- Secure: API key stays server-side (not exposed to front-end)

---


## 🗂️ Project Structure
```
stock-price-api-project/
├─ .env                     # API key & port (not committed)
├─ .gitignore
├─ README.md
├─ backend/
│  ├─ main.py              # FastAPI server (API + static files)
│  └─ requirements.txt     # Python dependencies
└─ front-end/
   ├─ index.html
   ├─ app.js
   └─ styles.css
```

---

## 🔧 Requirements
- **Python 3.10+**
- Finnhub API key (free tier is fine)

---

## 📥 Clone the Repository
```
git clone https://github.com/maninampally/stock-price-api-project.git
cd stock-price-api-project
```
## ⚙️ Setup

### 1) Install Python dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2) Create `.env` in the project root
```
FINNHUB_KEY=YOUR_FINNHUB_API_KEY
PORT=8787
```

### 3) Start the app
```bash
python main.py
```

The app runs at:
```
http://localhost:8787
```

FastAPI serves both the **API** and the **frontend** from a single server — no separate static server needed.

Auto-generated API docs available at:
```
http://localhost:8787/docs
```

---

## 🔌 Backend API (Proxy Endpoints)

| Endpoint | Description |
|---------|-------------|
| `/api/search?q=NAME` | Search symbols by company name |
| `/api/profile?symbol=SYM` | Company profile details |
| `/api/quote?symbol=SYM` | Live quote data (price, OHLC, volume) |
| `/api/metrics?symbol=SYM` | Financial ratios and fundamentals |

Backend automatically appends:
```
token = FINNHUB_KEY
```
So **the API key never touches the frontend**.

---

## 🛡️ Security Notes
- `.env` is already ignored by `.gitignore` (safe)
- API key **remains server-side** (protected)
- Frontend only calls the proxy, never Finnhub directly

---

## ✅ Example Search Flow
1. User enters **"Apple"**
2. `/api/search` → returns symbol `AAPL`
3. Fetches:
   - `/api/profile`
   - `/api/quote`
   - `/api/metrics`
4. UI updates card with price + fundamentals

---

## 📄 License
Open for personal or educational use.


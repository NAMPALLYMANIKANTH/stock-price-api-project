import os
from pathlib import Path

import httpx
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

# Load .env from project root
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

FINNHUB_KEY = os.getenv("FINNHUB_KEY")
PORT = int(os.getenv("PORT", 8787))

if not FINNHUB_KEY:
    print("WARNING: FINNHUB_KEY is not set in .env")

app = FastAPI(title="Stock Price API Proxy")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

FINNHUB_BASE = "https://finnhub.io/api/v1"


async def finnhub_get(path: str, params: dict | None = None):
    """Make authenticated GET request to Finnhub."""
    params = params or {}
    params["token"] = FINNHUB_KEY
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{FINNHUB_BASE}{path}", params=params)
        if r.status_code != 200:
            return JSONResponse(
                status_code=r.status_code,
                content={"error": f"Finnhub {r.status_code}"},
            )
        return r.json()


@app.get("/api/health")
async def health():
    return {"ok": True}


@app.get("/api/search")
async def search(q: str = Query(default="")):
    try:
        return await finnhub_get("/search", {"q": q})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e) or "Search failed"})


@app.get("/api/profile")
async def profile(symbol: str = Query()):
    try:
        return await finnhub_get("/stock/profile2", {"symbol": symbol})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e) or "Profile failed"})


@app.get("/api/quote")
async def quote(symbol: str = Query()):
    try:
        return await finnhub_get("/quote", {"symbol": symbol})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e) or "Quote failed"})


@app.get("/api/metrics")
async def metrics(symbol: str = Query()):
    try:
        return await finnhub_get("/stock/metric", {"symbol": symbol, "metric": "all"})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e) or "Metrics failed"})


# Serve front-end static files (index.html, app.js, styles.css)
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "front-end"
if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)

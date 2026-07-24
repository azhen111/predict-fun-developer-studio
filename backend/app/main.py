"""FastAPI application entry point for the Predict.fun Developer Studio backend."""

from fastapi import FastAPI

app = FastAPI(
    title="Predict.fun Developer Studio API",
    description=(
        "Independent developer tool. Not affiliated with, endorsed by, or "
        "maintained by Predict.fun."
    ),
    version="0.1.0",
)


@app.get("/api/health")
async def health() -> dict:
    return {"success": True, "status": "ok", "environment": "testnet"}

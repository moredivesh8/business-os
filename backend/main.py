from __future__ import annotations

from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agents import (
    run_anomaly_forecast_agent,
    run_executive_brief_agent,
    run_telemetry_agent,
)

load_dotenv()

app = FastAPI(title="BusinessOS Multi-Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AgentQueryRequest(BaseModel):
    query: str
    campaigns: list[dict[str, Any]]
    channels: list[dict[str, Any]]
    kaggle_url: str | None = None
    google_api_key: str | None = None


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "business-os-agents"}


@app.post("/api/agent/query")
async def query_agents(payload: AgentQueryRequest) -> dict[str, Any]:
    telemetry = run_telemetry_agent(payload.campaigns, payload.channels)
    forecast = run_anomaly_forecast_agent(payload.campaigns)
    agent_name, answer = await run_executive_brief_agent(
        query=payload.query,
        telemetry=telemetry,
        forecast=forecast,
        kaggle_url=payload.kaggle_url,
        google_api_key=payload.google_api_key,
    )
    return {
        "agent": agent_name,
        "answer": answer,
        "telemetry": telemetry,
        "forecast": forecast,
    }

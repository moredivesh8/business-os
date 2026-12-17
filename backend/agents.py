"""Multi-agent orchestration pipeline for BusinessOS.

Implements three specialized agents:
1. TelemetryAttributionAgent: Computes channel ROI, campaign conversion efficiency, and funnel totals.
2. AnomalyForecastAgent: Detects statistical variances and estimates next-period deal trajectory.
3. ExecutiveBriefAgent: Synthesizes natural-language insights via Google Gemini API, a remote Kaggle GPU LLM worker, or deterministic analytical fallback.
"""

from __future__ import annotations

import os
from typing import Any

import httpx


def run_telemetry_agent(campaigns: list[dict[str, Any]], channels: list[dict[str, Any]]) -> dict[str, Any]:
    total_visitors = sum(int(c.get("visitors", 0)) for c in campaigns)
    total_contacts = sum(int(c.get("contacts", 0)) for c in campaigns)
    total_leads = sum(float(c.get("leads", 0)) for c in campaigns)
    top_campaign = max(campaigns, key=lambda c: float(c.get("value", 0)), default={})
    top_channel = max(channels, key=lambda ch: float(ch.get("amount", 0)), default={})

    cvr = (total_contacts / total_visitors * 100) if total_visitors else 0.0
    return {
        "total_visitors": total_visitors,
        "total_contacts": total_contacts,
        "total_leads": round(total_leads, 1),
        "overall_cvr": round(cvr, 2),
        "top_campaign": top_campaign,
        "top_channel": top_channel,
    }


def run_anomaly_forecast_agent(campaigns: list[dict[str, Any]]) -> dict[str, Any]:
    if not campaigns:
        return {"mean_value": 0.0, "outliers": [], "projected_deals": 0.0}

    values = [float(c.get("value", 0)) for c in campaigns]
    mean_val = sum(values) / len(values)
    variance = sum((v - mean_val) ** 2 for v in values) / len(values)
    std_dev = variance ** 0.5 or 1.0

    outliers = []
    for c in campaigns:
        z = (float(c.get("value", 0)) - mean_val) / std_dev
        if abs(z) >= 1.0:
            outliers.append({"campaign": c.get("name"), "z_score": round(z, 2)})

    total_leads = sum(float(c.get("leads", 0)) for c in campaigns)
    return {
        "mean_value": round(mean_val, 2),
        "outliers": outliers,
        "projected_deals": round(total_leads * 0.48, 1),
    }


async def run_executive_brief_agent(
    query: str,
    telemetry: dict[str, Any],
    forecast: dict[str, Any],
    kaggle_url: str | None = None,
    google_api_key: str | None = None,
) -> tuple[str, str]:
    context = (
        f"Visitors: {telemetry['total_visitors']}, Contacts: {telemetry['total_contacts']}, "
        f"CVR: {telemetry['overall_cvr']}%, Leads: {telemetry['total_leads']}, "
        f"Top Campaign: {telemetry['top_campaign'].get('name', 'N/A')} "
        f"(${telemetry['top_campaign'].get('value', 0)}), "
        f"Top Channel: {telemetry['top_channel'].get('channel', 'N/A')} "
        f"(${telemetry['top_channel'].get('amount', 0)}), "
        f"Projected Deals: {forecast['projected_deals']}."
    )

    # 1. Optional Remote Kaggle GPU LLM Worker
    if kaggle_url:
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    f"{kaggle_url.rstrip('/')}/infer",
                    json={"prompt": f"Business Telemetry: {context}\nUser Question: {query}"},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return "ExecutiveBriefAgent (Kaggle GPU LLM)", data.get("response", context)
        except Exception:
            pass

    # 2. Optional Google Gemini API (Google ADK pattern)
    api_key = google_api_key or os.getenv("GEMINI_API_KEY")
    if api_key:
        try:
            from google import genai

            client = genai.Client(api_key=api_key)
            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=(
                    "You are BusinessOS ExecutiveBriefAgent. Answer concisely with numbers and one action.\n"
                    f"Telemetry Context: {context}\nQuery: {query}"
                ),
            )
            if resp and resp.text:
                return "ExecutiveBriefAgent (Gemini ADK)", resp.text.strip()
        except Exception:
            pass

    # 3. Deterministic Analytical Engine Fallback
    top_c = telemetry["top_campaign"]
    top_ch = telemetry["top_channel"]
    outliers_txt = (
        ", ".join(f"{o['campaign']} ({o['z_score']:+}σ)" for o in forecast["outliers"])
        or "No extreme variance detected"
    )
    answer = (
        f"Telemetry Synthesis ({telemetry['overall_cvr']}% visitor-to-contact CVR):\n"
        f"• Top Channel: {top_ch.get('channel', 'Direct')} (${top_ch.get('amount', 0):.2f})\n"
        f"• Top Campaign: {top_c.get('name', 'ROQ')} (${top_c.get('value', 0):.2f} value)\n"
        f"• Variance & Forecast: {outliers_txt} · Projected deals = {forecast['projected_deals']}\n"
        f"• Recommended Action: Shift 15% of lower-performing retargeting spend into {top_ch.get('channel', 'Direct')}."
    )
    return "BusinessOS Multi-Agent Pipeline (FastAPI)", answer

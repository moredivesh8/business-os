# BusinessOS — AI-Driven Business Analytics & Multi-Agent Automation

An obsidian-emerald revenue telemetry and multi-agent analytics suite architected for autonomous executive briefings, channel attribution, anomaly detection, and live CSV ingestion.

## Architecture
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, custom SVG Deals & Revenue dual-series area chart and Top Revenue Channels donut chart.
- **Backend (`backend/`)**: Python FastAPI orchestrating three specialized agents:
  1. `TelemetryAttributionAgent` — multi-touch channel ROI & funnel conversion math
  2. `AnomalyForecastAgent` — rolling Z-score variance & deal projection
  3. `ExecutiveBriefAgent` — Google Gemini API (ADK pattern), Kaggle GPU LLM worker (`kaggle/businessos_llm_agent_worker.ipynb`), or offline analytical engine fallback.

## Quick Start

### 1. Frontend
```bash
npm install
npm run dev
```

### 2. Python FastAPI Multi-Agent Backend (Optional)
```bash
cd backend
pip install -r requirements.txt
# Optional: set GEMINI_API_KEY in .env
uvicorn main:app --port 8001 --reload
```

### 3. Kaggle GPU LLM Worker (Optional)
Upload `kaggle/businessos_llm_agent_worker.ipynb` to Kaggle with T4 GPU enabled and paste the generated tunnel URL in **Data Platform**.

"""
FastAPI backend — sirve las ofertas almacenadas en data/jobs.json.

Para desarrollo local:
    cd backend
    uvicorn src.app:app --reload --port 8000

Luego en el frontend agrega a .env.local:
    VITE_API_URL=http://localhost:8000
"""

import json
from datetime import date
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Lima Data Jobs API",
    description="API de ofertas de trabajo en datos para Lima, Perú.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:4173",   # Vite preview
        "http://127.0.0.1:5173",
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)

DATA_FILE = Path(__file__).parent.parent / "data" / "jobs.json"


def _load_jobs() -> dict:
    if not DATA_FILE.exists():
        raise HTTPException(
            status_code=503,
            detail="Datos no disponibles. Ejecuta run_scraper.py primero.",
        )
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


# ── Endpoints ──────────────────────────────────────────────────────────────

@app.get("/api/jobs")
def get_jobs(
    tier: int | None = None,
    modality: str | None = None,
    q: str | None = None,
):
    """
    Retorna la lista de ofertas de trabajo.
    Parámetros opcionales:
      - tier: 1, 2 o 3
      - modality: remote | hybrid | onsite
      - q: búsqueda por texto
    """
    data = _load_jobs()
    jobs = data["jobs"]

    if tier is not None:
        jobs = [j for j in jobs if j.get("tier") == tier]

    if modality:
        jobs = [j for j in jobs if j.get("modality") == modality]

    if q:
        q_lower = q.lower()
        jobs = [
            j for j in jobs
            if q_lower in j.get("title", "").lower()
            or q_lower in j.get("company", "").lower()
            or any(q_lower in t.lower() for t in j.get("technologies", []))
        ]

    return {
        "lastUpdated": data.get("lastUpdated", str(date.today())),
        "totalJobs": len(jobs),
        "source": "api",
        "jobs": jobs,
    }


@app.get("/api/jobs/stats")
def get_stats():
    """Métricas agregadas del dataset actual."""
    data = _load_jobs()
    jobs = data["jobs"]

    tier_count = {1: 0, 2: 0, 3: 0}
    modality_count = {"remote": 0, "hybrid": 0, "onsite": 0}
    companies = set()
    salaries_pen = []

    for j in jobs:
        tier_count[j.get("tier", 2)] = tier_count.get(j.get("tier", 2), 0) + 1
        modality_count[j.get("modality", "onsite")] = (
            modality_count.get(j.get("modality", "onsite"), 0) + 1
        )
        companies.add(j.get("company", ""))
        avg = (j.get("salaryMin", 0) + j.get("salaryMax", 0)) / 2
        rate = 3.8 if j.get("currency") == "USD" else 1
        salaries_pen.append(avg * rate)

    avg_salary = int(sum(salaries_pen) / len(salaries_pen)) if salaries_pen else 0

    return {
        "totalJobs": len(jobs),
        "lastUpdated": data.get("lastUpdated"),
        "byTier": tier_count,
        "byModality": modality_count,
        "companiesCount": len(companies),
        "avgSalaryPEN": avg_salary,
    }


@app.get("/api/health")
def health():
    file_exists = DATA_FILE.exists()
    last_updated = None
    if file_exists:
        try:
            last_updated = json.loads(DATA_FILE.read_text())["lastUpdated"]
        except Exception:
            pass
    return {
        "status": "ok" if file_exists else "no-data",
        "lastUpdated": last_updated,
        "dataFile": str(DATA_FILE),
    }

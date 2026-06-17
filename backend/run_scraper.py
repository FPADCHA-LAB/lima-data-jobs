"""
Punto de entrada del scraper. Ejecutar desde la raíz del proyecto:

    cd lima-data-jobs
    python backend/run_scraper.py

Variables de entorno opcionales (ver backend/.env.example):
    SCRAPER_DELAY      — segundos entre requests (default 2.5)
    SCRAPER_MAX_PAGES  — páginas a paginar por keyword (default 3)
    OUTPUT_PATH        — ruta del JSON de salida (default frontend/src/data/jobsMock.json)
"""

import json
import logging
import os
import sys
import uuid
from datetime import date
from pathlib import Path

# Asegurar que el módulo src/ sea importable
sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv
from src.scrapers.bumeran import BumeranScraper
from src.scrapers.computrabajo import ComputrabajoScraper
from src.utils.classifier import classify_job

load_dotenv(Path(__file__).parent / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# ── Configuración ──────────────────────────────────────────────────────────

DELAY = float(os.getenv("SCRAPER_DELAY", "2.5"))
MAX_PAGES = int(os.getenv("SCRAPER_MAX_PAGES", "3"))

# Ruta de salida relativa a la raíz del REPO (no del backend/)
REPO_ROOT = Path(__file__).parent.parent
OUTPUT_PATH = REPO_ROOT / os.getenv("OUTPUT_PATH", "frontend/src/data/jobsMock.json")

# También guarda copia en backend/data/
BACKEND_DATA = Path(__file__).parent / "data" / "jobs.json"

# Salario estimado si el sitio no lo publica (mediana del mercado Lima)
SALARY_FALLBACK = {
    1: {"min": 3000, "max": 5000, "currency": "PEN"},
    2: {"min": 2500, "max": 4000, "currency": "PEN"},
    3: {"min": 3000, "max": 5000, "currency": "PEN"},
}


# ── Pipeline principal ─────────────────────────────────────────────────────

def run():
    logger.info("=" * 55)
    logger.info("  Lima Data Jobs — Scraper diario")
    logger.info(f"  Fecha: {date.today()}  |  Salida: {OUTPUT_PATH}")
    logger.info("=" * 55)

    scrapers = [
        BumeranScraper(delay=DELAY, max_pages=MAX_PAGES),
        ComputrabajoScraper(delay=DELAY, max_pages=MAX_PAGES),
    ]

    raw_jobs: list[dict] = []
    for scraper in scrapers:
        logger.info(f"\n── {scraper.source_name} ──────────────────────────")
        try:
            jobs = scraper.scrape_all()
            raw_jobs.extend(jobs)
            logger.info(f"   Obtenidas: {len(jobs)} ofertas")
        except Exception as e:
            logger.error(f"   Scraper {scraper.source_name} falló: {e}")

    if not raw_jobs:
        logger.warning("⚠  Sin resultados — se conserva el archivo existente.")
        return

    logger.info(f"\n── Clasificando {len(raw_jobs)} ofertas...")
    processed = []
    for job in raw_jobs:
        classification = classify_job(job["title"], job.get("description", ""))
        job.update(classification)

        # Salario fallback si el sitio no lo publicó
        if job.get("salaryMin", 0) == 0:
            fb = SALARY_FALLBACK.get(job["tier"], SALARY_FALLBACK[2])
            job["salaryMin"] = fb["min"]
            job["salaryMax"] = fb["max"]
            job["currency"] = fb["currency"]

        # Campos requeridos por el frontend
        job.setdefault("id", f"job-{uuid.uuid4().hex[:8]}")
        job.setdefault("posted", str(date.today()))
        job.setdefault("companyLogo", _slug(job.get("company", "")))
        job.setdefault("requirements", _split_description(job.get("description", "")))
        job.setdefault("benefits", [])
        job.setdefault("openPositions", 1)
        job.setdefault("featured", False)
        job.setdefault("saved", False)

        processed.append(job)

    # Deduplicar por (title, company)
    seen = set()
    unique = []
    for job in processed:
        key = (job["title"].lower().strip(), job["company"].lower().strip())
        if key not in seen:
            seen.add(key)
            unique.append(job)

    logger.info(f"   Únicas después de dedup: {len(unique)}")

    # Marcar las 5 más recientes como destacadas
    unique_sorted = sorted(unique, key=lambda j: j.get("posted", ""), reverse=True)
    for i, job in enumerate(unique_sorted):
        job["featured"] = i < 5

    # Construir payload final
    payload = {
        "lastUpdated": str(date.today()),
        "totalJobs": len(unique),
        "source": "scraper",
        "jobs": unique,
    }

    # Escribir salida
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    BACKEND_DATA.parent.mkdir(parents=True, exist_ok=True)
    BACKEND_DATA.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    logger.info(f"\n✓ Guardadas {len(unique)} ofertas en:")
    logger.info(f"  → {OUTPUT_PATH}")
    logger.info(f"  → {BACKEND_DATA}")

    # Resumen por tier
    t1 = sum(1 for j in unique if j["tier"] == 1)
    t2 = sum(1 for j in unique if j["tier"] == 2)
    t3 = sum(1 for j in unique if j["tier"] == 3)
    logger.info(f"\n  🎯 DS Entry-Level : {t1}")
    logger.info(f"  📊 Rol Afín       : {t2}")
    logger.info(f"  🚀 Emergente      : {t3}")
    logger.info("\n✓ Scraper completado exitosamente.\n")


# ── Helpers ────────────────────────────────────────────────────────────────

def _slug(text: str) -> str:
    return text.lower().replace(" ", "-").replace(".", "")[:20]


def _split_description(desc: str, max_items: int = 4) -> list[str]:
    """Intenta extraer bullets de la descripción si no hay requisitos explícitos."""
    if not desc:
        return []
    sentences = [s.strip() for s in desc.split(".") if len(s.strip()) > 20]
    return sentences[:max_items]


if __name__ == "__main__":
    run()

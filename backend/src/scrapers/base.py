"""
Clase base para todos los scrapers de ofertas de trabajo.
Maneja: user-agent, rate limiting, reintentos, normalización básica.
"""

import time
import random
import logging
from abc import ABC, abstractmethod

import requests
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64; rv:126.0) Gecko/20100101 Firefox/126.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:126.0) Gecko/20100101 Firefox/126.0",
]

# Palabras clave a buscar en cada fuente
SEARCH_KEYWORDS = [
    "data scientist",
    "machine learning",
    "data analyst",
    "analista de datos",
    "business intelligence",
    "data engineer",
    "analytics engineer",
    "mlops",
    "inteligencia artificial",
    "ciencia de datos",
]

LIMA_DISTRICTS = [
    "San Isidro", "Miraflores", "Surco", "Santiago de Surco",
    "San Borja", "La Molina", "Barranco", "Magdalena",
    "Lince", "La Victoria", "Surquillo", "San Miguel",
    "Chorrillos", "Pueblo Libre",
]


class BaseScraper(ABC):
    """Scraper base — extiende esta clase para cada portal de empleo."""

    source_name: str = "Unknown"
    delay: float = 2.5
    max_pages: int = 3

    def __init__(self, delay: float = 2.5, max_pages: int = 3):
        self.delay = delay
        self.max_pages = max_pages
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": self._random_ua()})

    # ── Interfaz pública ───────────────────────────────────────────────────

    def scrape_all(self) -> list[dict]:
        """Busca todas las keywords y retorna lista deduplicada de ofertas."""
        all_jobs: list[dict] = []
        seen: set[str] = set()

        for keyword in SEARCH_KEYWORDS:
            logger.info(f"[{self.source_name}] Buscando: '{keyword}'")
            try:
                jobs = self.search(keyword)
                for job in jobs:
                    key = self._dedup_key(job)
                    if key not in seen:
                        seen.add(key)
                        all_jobs.append(job)
                self._sleep()
            except Exception as e:
                logger.warning(f"[{self.source_name}] Error en '{keyword}': {e}")

        logger.info(f"[{self.source_name}] Total encontradas: {len(all_jobs)}")
        return all_jobs

    @abstractmethod
    def search(self, keyword: str) -> list[dict]:
        """Busca una keyword y retorna lista de ofertas crudas."""
        ...

    # ── Helpers para subclases ─────────────────────────────────────────────

    def get(self, url: str, params: dict = None) -> BeautifulSoup | None:
        """GET con reintentos y devuelve BeautifulSoup o None si falla."""
        for attempt in range(3):
            try:
                self.session.headers["User-Agent"] = self._random_ua()
                resp = self.session.get(url, params=params, timeout=15)
                resp.raise_for_status()
                return BeautifulSoup(resp.text, "lxml")
            except requests.HTTPError as e:
                if e.response.status_code == 429:
                    logger.warning(f"Rate limit — esperando 30s...")
                    time.sleep(30)
                else:
                    logger.warning(f"HTTP {e.response.status_code} en {url}")
                    return None
            except requests.RequestException as e:
                wait = (attempt + 1) * 5
                logger.warning(f"Intento {attempt+1} fallido ({e}), reintentando en {wait}s...")
                time.sleep(wait)
        return None

    def normalize_district(self, location_text: str) -> str:
        """Intenta mapear el texto de ubicación a un distrito de Lima conocido."""
        loc = location_text.lower()
        for district in LIMA_DISTRICTS:
            if district.lower() in loc:
                return district
        if "lima" in loc:
            return "Lima"
        return "Lima"

    def normalize_modality(self, text: str) -> str:
        text = text.lower()
        if any(w in text for w in ["remoto", "remote", "teletrabajo", "100% remoto"]):
            return "remote"
        if any(w in text for w in ["híbrido", "hibrido", "hybrid"]):
            return "hybrid"
        return "onsite"

    def empty_job(self) -> dict:
        """Estructura base de una oferta para ser completada por la subclase."""
        return {
            "title": "",
            "company": "",
            "district": "Lima",
            "modality": "hybrid",
            "salaryMin": 0,
            "salaryMax": 0,
            "currency": "PEN",
            "description": "",
            "requirements": [],
            "benefits": [],
            "sector": "Tecnología",
            "source": self.source_name,
            "applyUrl": "#",
            "featured": False,
            "openPositions": 1,
            "saved": False,
        }

    # ── Privados ───────────────────────────────────────────────────────────

    def _random_ua(self) -> str:
        return random.choice(USER_AGENTS)

    def _sleep(self):
        jitter = random.uniform(0.5, 1.5)
        time.sleep(self.delay + jitter)

    @staticmethod
    def _dedup_key(job: dict) -> str:
        title = job.get("title", "").lower().strip()
        company = job.get("company", "").lower().strip()
        return f"{title}|{company}"

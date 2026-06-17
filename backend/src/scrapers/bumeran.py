"""
Scraper para Bumeran.com.pe
URL base: https://www.bumeran.com.pe/empleos-busqueda-{keyword}.html?where=Lima

Nota: Los selectores CSS pueden cambiar si Bumeran rediseña su HTML.
      Actualizar _parse_card() y _parse_detail() si es necesario.
"""

import logging
import re
from urllib.parse import urljoin, quote

from .base import BaseScraper

logger = logging.getLogger(__name__)

BASE_URL = "https://www.bumeran.com.pe"


class BumeranScraper(BaseScraper):
    source_name = "Bumeran"

    def search(self, keyword: str) -> list[dict]:
        jobs = []
        keyword_slug = keyword.replace(" ", "+")

        for page in range(1, self.max_pages + 1):
            url = f"{BASE_URL}/empleos-busqueda-{quote(keyword_slug)}.html"
            params = {"where": "Lima"}
            if page > 1:
                params["page"] = page

            soup = self.get(url, params=params)
            if soup is None:
                break

            cards = soup.select("div.aviso-container, article.aviso, div[class*='aviso']")

            # Fallback: busca cualquier card de job listing
            if not cards:
                cards = soup.select("[data-qa='posting-list-item'], .job-item, li.aviso")

            if not cards:
                logger.debug(f"[Bumeran] Sin resultados en página {page} para '{keyword}'")
                break

            for card in cards:
                job = self._parse_card(card)
                if job and self._is_data_related(job["title"]):
                    jobs.append(job)

            # Si hay menos resultados que esperado, no hay más páginas
            if len(cards) < 10:
                break

            self._sleep()

        return jobs

    def _parse_card(self, card) -> dict | None:
        try:
            job = self.empty_job()

            # Título
            title_el = card.select_one(
                "h2.title, h3.title, a.title, [data-qa='posting-title-label'], .aviso-title"
            )
            if not title_el:
                return None
            job["title"] = title_el.get_text(strip=True)

            # Empresa
            company_el = card.select_one(
                ".company-name, [data-qa='posting-company-label'], .empresa, .aviso-empresa"
            )
            job["company"] = company_el.get_text(strip=True) if company_el else "Empresa confidencial"

            # Ubicación / modalidad
            location_el = card.select_one(
                ".location, [data-qa='posting-location-label'], .aviso-location, .lugar"
            )
            if location_el:
                loc_text = location_el.get_text(strip=True)
                job["district"] = self.normalize_district(loc_text)
                job["modality"] = self.normalize_modality(loc_text)

            # Modalidad explícita
            modality_el = card.select_one(".modality, .modalidad, [data-qa*='modality']")
            if modality_el:
                job["modality"] = self.normalize_modality(modality_el.get_text(strip=True))

            # Salario (a veces visible en la card)
            salary_el = card.select_one(".salary, .aviso-salary, [data-qa*='salary'], .sueldo")
            if salary_el:
                min_s, max_s, currency = self._parse_salary(salary_el.get_text(strip=True))
                job["salaryMin"] = min_s
                job["salaryMax"] = max_s
                job["currency"] = currency

            # Fecha publicación
            date_el = card.select_one(".date, .aviso-date, time, [data-qa*='date']")
            if date_el:
                job["posted"] = self._parse_date(date_el.get("datetime") or date_el.get_text(strip=True))

            # URL de la oferta para obtener detalle
            link_el = card.select_one("a[href*='/empleos/'], a[href*='/aviso/'], a.title")
            if link_el and link_el.get("href"):
                job["applyUrl"] = urljoin(BASE_URL, link_el["href"])
                # Intentar obtener más detalle
                self._enrich_from_detail(job)

            return job if job["title"] else None

        except Exception as e:
            logger.debug(f"[Bumeran] Error parseando card: {e}")
            return None

    def _enrich_from_detail(self, job: dict):
        """Visita la página de detalle para obtener descripción, requisitos y salario."""
        if job["applyUrl"] == "#":
            return
        try:
            self._sleep()
            soup = self.get(job["applyUrl"])
            if not soup:
                return

            # Descripción
            desc_el = soup.select_one(
                ".description, [data-qa='posting-description'], .aviso-description, #description"
            )
            if desc_el:
                job["description"] = desc_el.get_text(separator=" ", strip=True)[:800]

            # Requisitos (lista de bullets si existe)
            req_els = soup.select(
                ".requirements li, [data-qa*='requirement'] li, .aviso-requirements li"
            )
            if req_els:
                job["requirements"] = [r.get_text(strip=True) for r in req_els[:6]]

            # Beneficios
            ben_els = soup.select(".benefits li, [data-qa*='benefit'] li")
            if ben_els:
                job["benefits"] = [b.get_text(strip=True) for b in ben_els[:5]]

            # Salario si no lo teníamos
            if job["salaryMin"] == 0:
                salary_el = soup.select_one(
                    ".salary, [data-qa*='salary'], .aviso-salary, .sueldo"
                )
                if salary_el:
                    min_s, max_s, currency = self._parse_salary(salary_el.get_text(strip=True))
                    job["salaryMin"] = min_s
                    job["salaryMax"] = max_s
                    job["currency"] = currency

            # Sector / industria
            sector_el = soup.select_one(".industry, .sector, [data-qa*='industry']")
            if sector_el:
                job["sector"] = sector_el.get_text(strip=True)

        except Exception as e:
            logger.debug(f"[Bumeran] Error enriqueciendo detalle: {e}")

    # ── Parsers auxiliares ─────────────────────────────────────────────────

    def _parse_salary(self, text: str) -> tuple[int, int, str]:
        """Extrae min, max y currency de un string de salario."""
        text = text.replace(",", "").replace(".", "")
        currency = "USD" if "$" in text or "USD" in text.upper() else "PEN"

        numbers = re.findall(r'\d{3,6}', text)
        if len(numbers) >= 2:
            return int(numbers[0]), int(numbers[1]), currency
        if len(numbers) == 1:
            val = int(numbers[0])
            return val, int(val * 1.3), currency
        return 0, 0, "PEN"

    def _parse_date(self, text: str) -> str:
        """Convierte texto de fecha relativa a YYYY-MM-DD aproximado."""
        from datetime import date, timedelta
        today = date.today()

        if not text:
            return str(today)
        text = text.lower()
        if "hoy" in text or "today" in text:
            return str(today)
        if "ayer" in text or "yesterday" in text:
            return str(today - timedelta(days=1))

        match = re.search(r'(\d+)\s+d[íi]a', text)
        if match:
            return str(today - timedelta(days=int(match.group(1))))

        match = re.search(r'(\d+)\s+semana', text)
        if match:
            return str(today - timedelta(weeks=int(match.group(1))))

        # Si trae fecha ISO directa
        match = re.search(r'(\d{4}-\d{2}-\d{2})', text)
        if match:
            return match.group(1)

        return str(today)

    @staticmethod
    def _is_data_related(title: str) -> bool:
        keywords = [
            "data", "datos", "analista", "analyst", "machine learning",
            "inteligencia", "business intelligence", "bi", "analytics",
            "mlops", "scientist", "engineer", "ciencia",
        ]
        title_lower = title.lower()
        return any(k in title_lower for k in keywords)

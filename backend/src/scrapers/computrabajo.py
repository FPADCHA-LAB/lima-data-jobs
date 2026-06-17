"""
Scraper para Computrabajo Perú (pe.computrabajo.com)
URL base: https://pe.computrabajo.com/ofertas-de-trabajo?q={keyword}&l=Lima+Metropolitana

Nota: Los selectores CSS pueden cambiar. Actualizar si el sitio se rediseña.
"""

import logging
import re
from urllib.parse import urljoin, urlencode

from .base import BaseScraper

logger = logging.getLogger(__name__)

BASE_URL = "https://pe.computrabajo.com"


class ComputrabajoScraper(BaseScraper):
    source_name = "Computrabajo"

    def search(self, keyword: str) -> list[dict]:
        jobs = []

        for page in range(1, self.max_pages + 1):
            params = {
                "q": keyword,
                "l": "Lima Metropolitana",
            }
            if page > 1:
                params["p"] = page

            url = f"{BASE_URL}/ofertas-de-trabajo"
            soup = self.get(url, params=params)
            if soup is None:
                break

            # Computrabajo usa article.box_offer o div con clase similar
            cards = soup.select(
                "article.box_offer, article[data-id], div.oferta, .offer-item"
            )

            if not cards:
                # Fallback con selectores más genéricos
                cards = soup.select("article, .job-listing-item")
                cards = [c for c in cards if c.select_one("h2, h3, .title")]

            if not cards:
                logger.debug(f"[Computrabajo] Sin resultados en página {page} para '{keyword}'")
                break

            for card in cards:
                job = self._parse_card(card)
                if job and self._is_data_related(job["title"]):
                    jobs.append(job)

            if len(cards) < 10:
                break

            self._sleep()

        return jobs

    def _parse_card(self, card) -> dict | None:
        try:
            job = self.empty_job()

            # Título
            title_el = card.select_one(
                "h2 a, h3 a, h2.title, h3.title, a.j_jobTitleFeedEl, .title a, p.fs18"
            )
            if not title_el:
                return None
            job["title"] = title_el.get_text(strip=True)

            # Link
            href = title_el.get("href") if title_el.name == "a" else None
            if not href:
                link_el = card.select_one("a[href*='/oferta/'], a[href*='/trabajo-de/']")
                href = link_el["href"] if link_el else None

            if href:
                job["applyUrl"] = urljoin(BASE_URL, href)

            # Empresa
            company_el = card.select_one(
                ".company, .empresa, span.fs16, a[data-company], p.fs16 a"
            )
            job["company"] = company_el.get_text(strip=True) if company_el else "Empresa confidencial"

            # Ubicación
            location_el = card.select_one(
                ".location, .ubicacion, span[itemprop='addressLocality'], p.fs13 span, .city"
            )
            if location_el:
                loc_text = location_el.get_text(strip=True)
                job["district"] = self.normalize_district(loc_text)

            # Modalidad
            modality_els = card.select(".tag, .label, span.badge, .modalidad")
            for el in modality_els:
                text = el.get_text(strip=True).lower()
                if any(w in text for w in ["remoto", "remote", "híbrido", "hibrido", "presencial"]):
                    job["modality"] = self.normalize_modality(text)
                    break

            # Salario
            salary_el = card.select_one(
                ".salary, .sueldo, span[class*='salary'], p.fs13 b"
            )
            if salary_el:
                min_s, max_s, currency = self._parse_salary(salary_el.get_text(strip=True))
                job["salaryMin"] = min_s
                job["salaryMax"] = max_s
                job["currency"] = currency

            # Fecha
            date_el = card.select_one("time, .date, .fecha, span[class*='date']")
            if date_el:
                job["posted"] = self._parse_date(
                    date_el.get("datetime") or date_el.get_text(strip=True)
                )

            # Enriquecer con página de detalle
            if job["applyUrl"] != "#":
                self._enrich_from_detail(job)

            return job if job["title"] else None

        except Exception as e:
            logger.debug(f"[Computrabajo] Error parseando card: {e}")
            return None

    def _enrich_from_detail(self, job: dict):
        try:
            self._sleep()
            soup = self.get(job["applyUrl"])
            if not soup:
                return

            # Descripción
            desc_el = soup.select_one(
                "#description_offer, .description_content, .oferta-contenido, section.description, div[id*='description']"
            )
            if desc_el:
                job["description"] = desc_el.get_text(separator=" ", strip=True)[:800]

            # Requisitos — a veces en listas dentro de la descripción
            req_section = soup.select_one(
                "#requirements, .requisitos, section[class*='require']"
            )
            if req_section:
                items = req_section.select("li")
                if items:
                    job["requirements"] = [i.get_text(strip=True) for i in items[:6]]

            # Salario en detalle
            if job["salaryMin"] == 0:
                salary_el = soup.select_one(
                    ".salary_label, .sueldo, [class*='salary'], p.fs18 b"
                )
                if salary_el:
                    min_s, max_s, currency = self._parse_salary(salary_el.get_text(strip=True))
                    job["salaryMin"] = min_s
                    job["salaryMax"] = max_s
                    job["currency"] = currency

            # Beneficios
            ben_section = soup.select_one(".benefits, .beneficios, section[class*='benefit']")
            if ben_section:
                items = ben_section.select("li, span.tag")
                if items:
                    job["benefits"] = [i.get_text(strip=True) for i in items[:5]]

            # Sector / área
            sector_el = soup.select_one(".category, .area, .sector, [class*='category']")
            if sector_el:
                job["sector"] = sector_el.get_text(strip=True)

        except Exception as e:
            logger.debug(f"[Computrabajo] Error enriqueciendo detalle: {e}")

    def _parse_salary(self, text: str) -> tuple[int, int, str]:
        text = text.replace(",", "").replace(".", "").strip()
        currency = "USD" if "$" in text or "USD" in text.upper() else "PEN"
        numbers = re.findall(r'\d{3,6}', text)
        if len(numbers) >= 2:
            return int(numbers[0]), int(numbers[1]), currency
        if len(numbers) == 1:
            val = int(numbers[0])
            return val, int(val * 1.3), currency
        return 0, 0, "PEN"

    def _parse_date(self, text: str) -> str:
        from datetime import date, timedelta
        today = date.today()

        if not text:
            return str(today)
        text_lower = text.lower()

        if "hoy" in text_lower or "today" in text_lower:
            return str(today)
        if "ayer" in text_lower:
            return str(today - timedelta(days=1))

        match = re.search(r'(\d+)\s+d[íi]a', text_lower)
        if match:
            return str(today - timedelta(days=int(match.group(1))))

        match = re.search(r'(\d+)\s+semana', text_lower)
        if match:
            return str(today - timedelta(weeks=int(match.group(1))))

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
        return any(k in title.lower() for k in keywords)

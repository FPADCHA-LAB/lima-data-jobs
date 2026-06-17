"""
Clasifica títulos de trabajo en 3 tiers según el mercado peruano de datos.
Tier 1 = DS Entry-Level (prioridad máxima)
Tier 2 = Roles afines (Data Analyst, BI, Data Engineer, Analytics Engineer)
Tier 3 = Roles emergentes (MLOps, LLM, GenAI, Decision Scientist, etc.)
"""

import re

# ── Patrones por tier (aplicados al título en minúsculas) ──────────────────

TIER1_PATTERNS = [
    r'data\s+scientist',
    r'científico\s+de\s+datos',
    r'ciencia\s+de\s+datos',
    r'machine\s+learning\s+engineer',
    r'\bml\s+engineer',
    r'ai\s+engineer',
    r'ingeniero\s+(de\s+)?ia',
    r'deep\s+learning',
]

TIER2_PATTERNS = [
    r'data\s+anal[yi]st',
    r'analista\s+de\s+datos',
    r'business\s+intelligence',
    r'\bbi\s+anal',
    r'analista\s+bi',
    r'analista\s+business',
    r'data\s+engineer',
    r'ingeniero\s+de\s+datos',
    r'analytics\s+engineer',
    r'reporting\s+anal',
    r'analista\s+de\s+reportes',
    r'analista\s+funcional\s+datos',
    r'bi\s+developer',
    r'desarrollador\s+bi',
    r'tableau\s+developer',
    r'power\s+bi\s+developer',
]

TIER3_PATTERNS = [
    r'\bmlops\b',
    r'ml\s+ops',
    r'\bllm\b',
    r'gen\s*ai',
    r'generative\s+ai',
    r'ia\s+generativa',
    r'ai\s+product',
    r'producto\s+(de\s+)?ia',
    r'decision\s+scientist',
    r'quantitative\s+anal',
    r'quant\s+anal',
    r'computer\s+vision',
    r'visión\s+computacional',
    r'\bnlp\b',
    r'natural\s+language',
    r'procesamiento.*lenguaje',
    r'ai\s+operat',
    r'consultor.*datos',
    r'data\s+consultant',
    r'data\s+product\s+manager',
]

ENTRY_PATTERNS = [
    r'\bjunior\b',
    r'\bjr\.?\b',
    r'\btrainee\b',
    r'\bentry[\s-]level\b',
    r'\bpracticante\b',
    r'\basistente\b',
    r'\bpasante\b',
    r'\bintern\b',
    r'\bi+\b',           # "Nivel I", "Analista I"
]

# ── Detección de tecnologías ───────────────────────────────────────────────

TECH_PATTERNS = {
    "Python":        r'\bpython\b',
    "SQL":           r'\bsql\b',
    "R":             r'\b(?:lenguaje\s+)?r\b(?!\s*studio)',
    "Power BI":      r'power\s*bi',
    "Tableau":       r'\btableau\b',
    "Excel":         r'\bexcel\b',
    "Scikit-learn":  r'scikit[\s-]learn|sklearn',
    "TensorFlow":    r'tensorflow',
    "PyTorch":       r'pytorch',
    "Pandas":        r'\bpandas\b',
    "NumPy":         r'\bnumpy\b',
    "Spark":         r'\bspark\b',
    "AWS":           r'\baws\b|amazon\s+web\s+services',
    "Azure":         r'\bazure\b',
    "GCP":           r'\bgcp\b|google\s+cloud',
    "Docker":        r'\bdocker\b',
    "Kubernetes":    r'\bkubernetes\b|\bk8s\b',
    "Airflow":       r'\bairflow\b',
    "dbt":           r'\bdbt\b',
    "MLflow":        r'\bmlflow\b',
    "BigQuery":      r'\bbigquery\b',
    "Redshift":      r'\bredshift\b',
    "Databricks":    r'\bdatabricks\b',
    "Looker":        r'\blooker\b',
    "Git":           r'\bgit\b',
    "LangChain":     r'langchain',
    "SAP":           r'\bsap\b',
    "SAS":           r'\bsas\b',
    "DAX":           r'\bdax\b',
    "FastAPI":       r'\bfastapi\b',
    "PostgreSQL":    r'\bpostgresql\b|\bpostgres\b',
}

# ── Clasificador principal ─────────────────────────────────────────────────

def classify_job(title: str, description: str = "") -> dict:
    """
    Retorna un dict con:
      tier, tierLabel, experienceLevel, yearsExperience, technologies
    """
    text = (title + " " + description).lower()
    title_lower = title.lower()

    tier = _detect_tier(title_lower, text)
    experience = _detect_experience(title_lower, text)
    technologies = _detect_technologies(text)

    tier_labels = {
        1: "DS Entry-Level",
        2: "Rol Afín",
        3: "Emergente",
    }

    return {
        "tier": tier,
        "tierLabel": tier_labels[tier],
        "experienceLevel": experience["level"],
        "yearsExperience": experience["years"],
        "technologies": technologies,
    }


def _detect_tier(title: str, full_text: str) -> int:
    for p in TIER1_PATTERNS:
        if re.search(p, title):
            return 1
    for p in TIER3_PATTERNS:
        if re.search(p, title):
            return 3
    for p in TIER2_PATTERNS:
        if re.search(p, title):
            return 2
    # Fallback: si menciona keywords de datos en el texto, tier 2
    if re.search(r'\bdatos?\b|\bdata\b|\banalytics?\b|\breportes?\b', full_text):
        return 2
    return 2


def _detect_experience(title: str, full_text: str) -> dict:
    for p in ENTRY_PATTERNS:
        if re.search(p, title) or re.search(p, full_text):
            if re.search(r'\btrainee\b|\bpracticante\b|\bpasante\b|\bintern\b', title):
                return {"level": "Trainee", "years": "0"}
            return {"level": "Junior", "years": "0-2"}
    return {"level": "Junior", "years": "0-2"}


def _detect_technologies(text: str) -> list[str]:
    found = []
    for tech, pattern in TECH_PATTERNS.items():
        if re.search(pattern, text, re.IGNORECASE):
            found.append(tech)
    return found if found else ["Datos", "SQL"]

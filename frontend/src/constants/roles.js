export const TIERS = {
  1: {
    id: 1,
    label: "DS Entry-Level",
    emoji: "🎯",
    description: "Data Science de entrada: el objetivo principal del dashboard",
    color: "emerald",
    tailwind: {
      badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
      border: "border-emerald-400",
      dot: "bg-emerald-500",
    },
  },
  2: {
    id: 2,
    label: "Rol Afín",
    emoji: "📊",
    description: "Roles de datos relacionados: Data Analyst, BI, Data Engineer",
    color: "sky",
    tailwind: {
      badge: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
      border: "border-sky-400",
      dot: "bg-sky-500",
    },
  },
  3: {
    id: 3,
    label: "Emergente",
    emoji: "🚀",
    description: "Roles nuevos en el ecosistema de datos e IA",
    color: "violet",
    tailwind: {
      badge: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
      border: "border-violet-400",
      dot: "bg-violet-500",
    },
  },
};

export const MODALITY_LABELS = {
  remote: { label: "Remoto", icon: "Wifi" },
  hybrid: { label: "Híbrido", icon: "Building2" },
  onsite: { label: "Presencial", icon: "MapPin" },
};

export const EXPERIENCE_LEVELS = ["Trainee", "Junior", "Entry-Level"];

export const CURRENCY_SYMBOLS = {
  PEN: "S/.",
  USD: "$",
};

export const SECTORS = [
  "Banca",
  "Fintech / Banca Digital",
  "Fintech / Pagos",
  "Seguros",
  "Retail",
  "Retail / E-commerce",
  "Retail / Marketing",
  "Consumo Masivo / FMCG",
  "Consultoría TI / Multinacional",
  "Consultoría / Big4-adjacent",
  "Telecomunicaciones",
  "Agrotech",
  "Finanzas / AFP",
  "Microfinanzas / Banca",
  "Banca / Riesgo",
  "Consultoría Tech / IA",
];

export const TOP_TECHNOLOGIES = [
  "Python",
  "SQL",
  "Power BI",
  "Tableau",
  "Machine Learning",
  "TensorFlow",
  "PyTorch",
  "Scikit-learn",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Spark",
  "dbt",
  "Airflow",
  "LangChain",
  "MLflow",
  "Git",
  "Excel",
  "R",
];

export const DISTRICTS = [
  "San Isidro",
  "Miraflores",
  "Surco",
  "San Borja",
  "La Molina",
  "La Victoria",
  "Lince",
  "Surquillo",
  "Magdalena",
  "San Miguel",
];

export const SOURCES = ["LinkedIn", "Bumeran", "Computrabajo", "Indeed", "Glassdoor"];

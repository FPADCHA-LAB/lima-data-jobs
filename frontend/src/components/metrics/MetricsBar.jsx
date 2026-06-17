import { Briefcase, TrendingUp, Building2, Globe } from 'lucide-react'
import { cn } from '../../lib/utils'

function MetricCard({ icon: Icon, value, label, colorClass }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl border',
        'bg-white dark:bg-gray-900',
        'border-gray-100 dark:border-gray-800',
        'shadow-sm'
      )}
    >
      <div className={cn('p-2 rounded-lg shrink-0', colorClass)}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-lg font-bold text-gray-900 dark:text-white leading-none truncate">
          {value}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{label}</p>
      </div>
    </div>
  )
}

export default function MetricsBar({ jobs }) {
  const entryCount = jobs.filter((j) => j.tier === 1).length

  const salariesPEN = jobs.map((j) => {
    const avg = (j.salaryMin + j.salaryMax) / 2
    return j.currency === 'USD' ? avg * 3.8 : avg
  })
  const avgSalary = salariesPEN.length
    ? Math.round(salariesPEN.reduce((a, b) => a + b, 0) / salariesPEN.length)
    : 0

  const companiesCount = new Set(jobs.map((j) => j.company)).size

  const flexibleCount = jobs.filter(
    (j) => j.modality === 'remote' || j.modality === 'hybrid'
  ).length
  const flexiblePct = jobs.length ? Math.round((flexibleCount / jobs.length) * 100) : 0

  return (
    <div className="px-4 lg:px-6 pt-4 pb-2 grid grid-cols-2 lg:grid-cols-4 gap-3">
      <MetricCard
        icon={Briefcase}
        value={entryCount}
        label="Puestos DS Entry-Level"
        colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400"
      />
      <MetricCard
        icon={TrendingUp}
        value={`S/. ${avgSalary.toLocaleString('es-PE')}`}
        label="Salario promedio estimado"
        colorClass="bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400"
      />
      <MetricCard
        icon={Building2}
        value={companiesCount}
        label="Empresas contratando"
        colorClass="bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400"
      />
      <MetricCard
        icon={Globe}
        value={`${flexiblePct}%`}
        label="Remoto o híbrido"
        colorClass="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400"
      />
    </div>
  )
}

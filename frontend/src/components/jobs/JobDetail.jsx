import {
  X,
  MapPin,
  Building2,
  Wifi,
  Bookmark,
  ExternalLink,
  Calendar,
  Users,
  Briefcase,
  Tag,
} from 'lucide-react'
import { cn, formatSalary, daysAgo } from '../../lib/utils'
import { TIERS, MODALITY_LABELS } from '../../constants/roles'
import PriorityBadge from './PriorityBadge'
import { useFilterStore } from '../../store/filterStore'

export default function JobDetail({ job, onClose }) {
  const { savedJobIds, toggleSaved } = useFilterStore()
  const isSaved = savedJobIds.includes(job.id)

  return (
    <>
      {/* Mobile/tablet backdrop */}
      <div
        className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          'fixed z-50 flex flex-col bg-white dark:bg-gray-900 shadow-2xl',
          'border-l border-gray-100 dark:border-gray-800',
          // Mobile: bottom sheet
          'inset-x-0 bottom-0 top-20 rounded-t-2xl',
          // Desktop: right side panel
          'lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[440px] lg:top-[57px] lg:rounded-none'
        )}
      >
        {/* Sticky header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <PriorityBadge tier={job.tier} />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 dark:hover:text-gray-200 transition-colors"
            aria-label="Cerrar detalle"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Title block */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
              {job.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5 flex-wrap">
              <Building2 size={13} className="shrink-0" />
              <span className="font-medium text-gray-700 dark:text-gray-300">{job.company}</span>
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <MapPin size={12} className="shrink-0" />
              {job.district}
            </p>
          </div>

          {/* Quick stats grid */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                icon: Wifi,
                label: MODALITY_LABELS[job.modality]?.label ?? job.modality,
                sub: 'Modalidad',
              },
              { icon: Calendar, label: daysAgo(job.posted), sub: 'Publicado' },
              {
                icon: Users,
                label: `${job.openPositions} ${job.openPositions === 1 ? 'vacante' : 'vacantes'}`,
                sub: 'Plazas',
              },
            ].map(({ icon: Icon, label, sub }) => (
              <div
                key={sub}
                className="flex flex-col items-center justify-center text-center p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800"
              >
                <Icon size={14} className="mb-1 text-gray-400 dark:text-gray-500" />
                <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">
                  {label}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          {/* Salary card */}
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide mb-1">
              Rango salarial estimado
            </p>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-1 flex items-center gap-1">
              <Tag size={10} />
              {job.sector}
            </p>
          </div>

          {/* Description */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
              Descripción
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {job.description}
            </p>
          </section>

          {/* Requirements */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
              Requisitos
            </h3>
            <ul className="space-y-2">
              {job.requirements.map((req, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  {req}
                </li>
              ))}
            </ul>
          </section>

          {/* Technologies */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
              Tecnologías requeridas
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.technologies.map((tech) => (
                <span
                  key={tech}
                  className="text-sm px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-mono font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          {/* Benefits */}
          {job.benefits?.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                Beneficios
              </h3>
              <ul className="space-y-1.5">
                {job.benefits.map((b, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="text-emerald-500 shrink-0 font-bold">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Footer meta */}
          <div className="space-y-1.5 pt-1 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
              <Briefcase size={11} />
              Experiencia requerida:{' '}
              <span className="font-medium text-gray-600 dark:text-gray-400">
                {job.yearsExperience === '0'
                  ? 'Sin experiencia requerida'
                  : `${job.yearsExperience} años`}
              </span>
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Fuente: {job.source} · {daysAgo(job.posted)}
            </p>
          </div>
        </div>

        {/* Sticky action bar */}
        <div className="shrink-0 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-3 flex gap-2.5">
          <button
            onClick={() => toggleSaved(job.id)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all',
              isSaved
                ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700'
                : 'border-gray-200 text-gray-600 hover:border-emerald-400 hover:text-emerald-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-emerald-600 dark:hover:text-emerald-400'
            )}
          >
            <Bookmark size={15} className={isSaved ? 'fill-current' : ''} />
            {isSaved ? 'Guardado' : 'Guardar'}
          </button>
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-600 active:bg-emerald-700 transition-colors"
          >
            Postular ahora
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </>
  )
}

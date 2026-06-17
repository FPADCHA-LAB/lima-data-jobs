import { MapPin, Building2, Wifi, Bookmark, ExternalLink, Users } from 'lucide-react'
import { cn, formatSalary, daysAgo } from '../../lib/utils'
import { MODALITY_LABELS } from '../../constants/roles'
import PriorityBadge from './PriorityBadge'
import HighlightText from './HighlightText'
import { useFilterStore } from '../../store/filterStore'

const MODALITY_ICONS = { remote: Wifi, hybrid: Building2, onsite: MapPin }

const MODALITY_COLORS = {
  remote: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
  hybrid: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  onsite: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
}

const TIER_ACCENT = { 1: 'bg-emerald-500', 2: 'bg-sky-500', 3: 'bg-violet-500' }

export default function JobCard({ job, onSelect, isSelected }) {
  const { savedJobIds, toggleSaved, filters } = useFilterStore()
  const isSaved = savedJobIds.includes(job.id)
  const ModalityIcon = MODALITY_ICONS[job.modality] || MapPin
  const modality = MODALITY_LABELS[job.modality]
  const query = filters.searchQuery

  function handleSave(e) {
    e.stopPropagation()
    toggleSaved(job.id)
  }

  function handleApply(e) {
    e.stopPropagation()
  }

  return (
    <div
      onClick={() => onSelect(job)}
      className={cn(
        'relative flex flex-col rounded-xl border overflow-hidden cursor-pointer',
        'bg-white dark:bg-gray-900',
        'shadow-sm hover:shadow-md transition-all duration-200 group',
        isSelected
          ? 'border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-400/30'
          : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
      )}
    >
      {/* Tier accent bar */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-1', TIER_ACCENT[job.tier])} />

      <div className="pl-4 pr-4 pt-4 pb-3 flex flex-col gap-3 ml-0.5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <PriorityBadge tier={job.tier} />
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <span
              className={cn(
                'flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium',
                MODALITY_COLORS[job.modality]
              )}
            >
              <ModalityIcon size={10} />
              {modality?.label}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">{daysAgo(job.posted)}</span>
          </div>
        </div>

        {/* Title + company */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
            <HighlightText text={job.title} query={query} />
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1 flex-wrap">
            <Building2 size={11} className="shrink-0" />
            <span className="font-medium text-gray-600 dark:text-gray-300">
              <HighlightText text={job.company} query={query} />
            </span>
            <span className="text-gray-300 dark:text-gray-600">·</span>
            <MapPin size={10} className="shrink-0" />
            {job.district}
          </p>
        </div>

        {/* Tech pills */}
        <div className="flex flex-wrap gap-1">
          {job.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className={cn(
                'text-xs px-1.5 py-0.5 rounded font-mono transition-colors',
                filters.technologies.includes(tech)
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
              )}
            >
              <HighlightText text={tech} query={query} />
            </span>
          ))}
          {job.technologies.length > 5 && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500">
              +{job.technologies.length - 5}
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-100 dark:bg-gray-800" />

        {/* Bottom: salary + actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
              {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
            </p>
            {job.openPositions > 1 && (
              <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 mt-0.5">
                <Users size={10} />
                {job.openPositions} vacantes
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleSave}
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                isSaved
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
                  : 'text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400'
              )}
              aria-label={isSaved ? 'Quitar de guardados' : 'Guardar oferta'}
            >
              <Bookmark size={15} className={isSaved ? 'fill-current' : ''} />
            </button>
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleApply}
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Postular
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

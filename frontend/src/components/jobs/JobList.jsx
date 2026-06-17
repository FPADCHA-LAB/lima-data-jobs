import { Briefcase, SearchX } from 'lucide-react'
import JobCard from './JobCard'
import { useFilterStore } from '../../store/filterStore'

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 animate-pulse overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200 dark:bg-gray-700 rounded-l-xl" />
      <div className="ml-1 space-y-3">
        <div className="flex justify-between">
          <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-28" />
          <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
        </div>
        <div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-12" />
          ))}
        </div>
        <div className="h-px bg-gray-100 dark:bg-gray-800" />
        <div className="flex justify-between items-center">
          <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-32" />
          <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded-lg w-20" />
        </div>
      </div>
    </div>
  )
}

export default function JobList({ jobs, isLoading, selectedJobId, onSelectJob }) {
  const { filters, setFilter } = useFilterStore()

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <SearchX size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">
          {filters.showSaved ? 'No tienes ofertas guardadas' : 'Sin resultados'}
        </h3>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-4 max-w-sm">
          {filters.showSaved
            ? 'Guarda ofertas desde las tarjetas o el panel de detalle para verlas aquí.'
            : 'No hay ofertas con los filtros aplicados. Prueba ajustando la búsqueda o los filtros.'}
        </p>
        {!filters.showSaved && (
          <button
            onClick={() => setFilter('searchQuery', '')}
            className="text-sm text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors"
          >
            Limpiar búsqueda
          </button>
        )}
      </div>
    )
  }

  const featured = jobs.filter((j) => j.featured)
  const regular = jobs.filter((j) => !j.featured)
  const showSections = !filters.searchQuery && !filters.showSaved && featured.length > 0

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Count + sort */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
          <Briefcase size={14} />
          <span>
            <strong className="text-gray-900 dark:text-white">{jobs.length}</strong>
            {' '}{jobs.length === 1 ? 'oferta encontrada' : 'ofertas encontradas'}
          </span>
        </p>
        <select
          value={filters.sortBy}
          onChange={(e) => setFilter('sortBy', e.target.value)}
          className="text-xs border rounded-lg px-2.5 py-1.5 outline-none cursor-pointer transition-colors
            bg-white border-gray-200 text-gray-600
            dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300
            focus:border-emerald-400 dark:focus:border-emerald-600"
        >
          <option value="recent">Más reciente</option>
          <option value="salary">Mayor salario</option>
        </select>
      </div>

      {/* Featured section */}
      {showSections && (
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Destacadas esta semana
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {featured.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelect={onSelectJob}
                isSelected={selectedJobId === job.id}
              />
            ))}
          </div>
        </section>
      )}

      {/* All / remaining jobs */}
      {(regular.length > 0 || !showSections) && (
        <section>
          {showSections && (
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
              Todas las ofertas
            </h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(showSections ? regular : jobs).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelect={onSelectJob}
                isSelected={selectedJobId === job.id}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

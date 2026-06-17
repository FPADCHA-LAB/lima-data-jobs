import { useState } from 'react'
import { SlidersHorizontal, X, RotateCcw, ChevronDown, ChevronUp, Bookmark } from 'lucide-react'
import { cn } from '../../lib/utils'
import { TIERS, MODALITY_LABELS, TOP_TECHNOLOGIES, DISTRICTS } from '../../constants/roles'
import { useFilterStore } from '../../store/filterStore'

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 dark:border-gray-800 py-3 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        {title}
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {open && <div className="space-y-1">{children}</div>}
    </div>
  )
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group py-0.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-3.5 h-3.5 rounded accent-emerald-500 cursor-pointer"
      />
      <span className="text-sm text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
        {label}
      </span>
    </label>
  )
}

function SidebarContent({ filterState }) {
  const { filters, setFilter, resetFilters, activeFilterCount } = filterState
  const { savedJobIds } = useFilterStore()

  const toggleArray = (key, value) => {
    const arr = filters[key]
    setFilter(key, arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value])
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-gray-500 dark:text-gray-400" />
          <span className="font-semibold text-sm text-gray-900 dark:text-white">Filtros</span>
          {activeFilterCount > 0 && (
            <span className="text-xs bg-emerald-500 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-emerald-500 transition-colors"
          >
            <RotateCcw size={11} />
            Limpiar
          </button>
        )}
      </div>

      {/* Scroll area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-0">

        {/* Saved jobs quick filter */}
        <button
          onClick={() => setFilter('showSaved', !filters.showSaved)}
          className={cn(
            'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium mb-3 transition-all border',
            filters.showSaved
              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-700'
              : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100 dark:bg-gray-800/50 dark:text-gray-400 dark:hover:bg-gray-800'
          )}
        >
          <span className="flex items-center gap-2">
            <Bookmark size={14} className={filters.showSaved ? 'fill-current' : ''} />
            Ofertas guardadas
          </span>
          {savedJobIds.length > 0 && (
            <span
              className={cn(
                'text-xs rounded-full px-1.5 py-0.5 font-bold',
                filters.showSaved
                  ? 'bg-amber-200 text-amber-800 dark:bg-amber-800 dark:text-amber-200'
                  : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
              )}
            >
              {savedJobIds.length}
            </span>
          )}
        </button>

        {/* Entry Only Toggle */}
        <div className="mb-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 leading-none">
                🎯 Solo DS Entry-Level
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-1 leading-tight">
                Prioridad máxima
              </p>
            </div>
            <button
              onClick={() => setFilter('entryOnly', !filters.entryOnly)}
              className={cn(
                'relative w-10 h-5 shrink-0 rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                filters.entryOnly ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
              )}
              role="switch"
              aria-checked={filters.entryOnly}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                  filters.entryOnly ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>
          </div>
        </div>

        {/* Tier */}
        <FilterSection title="Categoría">
          {Object.values(TIERS).map((tier) => (
            <Checkbox
              key={tier.id}
              checked={filters.tiers.includes(tier.id)}
              onChange={() => toggleArray('tiers', tier.id)}
              label={`${tier.emoji} ${tier.label}`}
            />
          ))}
        </FilterSection>

        {/* Modality */}
        <FilterSection title="Modalidad">
          {Object.entries(MODALITY_LABELS).map(([key, val]) => (
            <Checkbox
              key={key}
              checked={filters.modalities.includes(key)}
              onChange={() => toggleArray('modalities', key)}
              label={val.label}
            />
          ))}
        </FilterSection>

        {/* District */}
        <FilterSection title="Distrito de Lima" defaultOpen={false}>
          {DISTRICTS.map((d) => (
            <Checkbox
              key={d}
              checked={filters.districts.includes(d)}
              onChange={() => toggleArray('districts', d)}
              label={d}
            />
          ))}
        </FilterSection>

        {/* Technologies */}
        <FilterSection title="Tecnología" defaultOpen={false}>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {TOP_TECHNOLOGIES.map((tech) => (
              <button
                key={tech}
                onClick={() => toggleArray('technologies', tech)}
                className={cn(
                  'text-xs px-2 py-1 rounded-md border font-mono transition-all',
                  filters.technologies.includes(tech)
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                    : 'border-gray-200 text-gray-600 hover:border-emerald-400 hover:text-emerald-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-emerald-600 dark:hover:text-emerald-400'
                )}
              >
                {tech}
              </button>
            ))}
          </div>
        </FilterSection>

        {/* Sort */}
        <FilterSection title="Ordenar por">
          {[
            { value: 'recent', label: 'Más reciente' },
            { value: 'salary', label: 'Mayor salario' },
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={filters.sortBy === opt.value}
                onChange={() => setFilter('sortBy', opt.value)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-300">{opt.label}</span>
            </label>
          ))}
        </FilterSection>
      </div>
    </div>
  )
}

export default function Sidebar({ filterState }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { activeFilterCount } = filterState

  return (
    <>
      {/* Mobile FAB */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500 text-white shadow-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
      >
        <SlidersHorizontal size={15} />
        Filtros
        {activeFilterCount > 0 && (
          <span className="bg-white text-emerald-600 rounded-full w-4 h-4 flex items-center justify-center text-xs font-bold">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={cn(
          'lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-900 shadow-2xl transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={16} />
        </button>
        <SidebarContent filterState={filterState} />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 border-r border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 h-[calc(100vh-57px)] sticky top-[57px] overflow-hidden">
        <SidebarContent filterState={filterState} />
      </aside>
    </>
  )
}

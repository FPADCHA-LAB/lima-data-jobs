import { Search, X } from 'lucide-react'
import { useFilterStore } from '../../store/filterStore'

export default function SearchBar() {
  const { filters, setFilter } = useFilterStore()

  return (
    <div className="relative">
      <Search
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <input
        type="text"
        value={filters.searchQuery}
        onChange={(e) => setFilter('searchQuery', e.target.value)}
        placeholder="Buscar por rol, empresa, tecnología..."
        className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border outline-none transition-all
          bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400
          focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 focus:bg-white
          dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 dark:placeholder-gray-500
          dark:focus:border-emerald-500 dark:focus:bg-gray-800"
      />
      {filters.searchQuery && (
        <button
          onClick={() => setFilter('searchQuery', '')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

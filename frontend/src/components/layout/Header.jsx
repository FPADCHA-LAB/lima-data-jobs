import { Database, RefreshCw, Wifi, WifiOff } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import SearchBar from '../filters/SearchBar'
import { formatDate, cn } from '../../lib/utils'

export default function Header({ dark, onToggleDark, lastUpdated, dataSource }) {
  const isLive = dataSource === 'api'
  const isFallback = dataSource === 'mock-fallback'

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b backdrop-blur-md',
        'bg-white/90 border-gray-200',
        'dark:bg-gray-950/90 dark:border-gray-800'
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3 max-w-screen-2xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500 text-white shadow-sm">
            <Database size={16} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold leading-none text-gray-900 dark:text-white">
              Lima Data Jobs
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Perú · Datos</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-lg mx-2 lg:mx-6">
          <SearchBar />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {lastUpdated && (
            <div
              className={cn(
                'hidden md:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border',
                isLive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800'
                  : isFallback
                  ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800'
                  : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
              )}
            >
              {isLive ? (
                <Wifi size={11} />
              ) : isFallback ? (
                <WifiOff size={11} />
              ) : (
                <RefreshCw size={11} />
              )}
              <span>
                {isLive ? 'En vivo · ' : isFallback ? 'Fallback · ' : 'Demo · '}
                {formatDate(lastUpdated)}
              </span>
            </div>
          )}
          <ThemeToggle dark={dark} onToggle={onToggleDark} />
        </div>
      </div>
    </header>
  )
}

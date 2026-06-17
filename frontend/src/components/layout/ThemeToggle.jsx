import { Sun, Moon } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all',
        'bg-gray-100 text-gray-600 hover:bg-gray-200',
        'dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
      )}
      aria-label="Cambiar tema"
    >
      {dark ? <Sun size={14} /> : <Moon size={14} />}
      <span className="hidden sm:inline">{dark ? 'Claro' : 'Oscuro'}</span>
    </button>
  )
}

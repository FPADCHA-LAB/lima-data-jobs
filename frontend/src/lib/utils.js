import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatSalary(min, max, currency) {
  const symbol = currency === 'USD' ? '$' : 'S/.'
  const fmt = (n) => n.toLocaleString('es-PE')
  return `${symbol} ${fmt(min)} – ${fmt(max)}`
}

export function daysAgo(dateStr) {
  const posted = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now - posted) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'Hoy'
  if (diff === 1) return 'Ayer'
  if (diff < 7) return `Hace ${diff} días`
  if (diff < 14) return 'Hace 1 semana'
  return `Hace ${Math.floor(diff / 7)} semanas`
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

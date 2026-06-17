import { useMemo } from 'react'
import { useFilterStore } from '../store/filterStore'

export function useFilters(jobs) {
  const { filters, setFilter, resetFilters, savedJobIds } = useFilterStore()

  const filteredJobs = useMemo(() => {
    let result = [...jobs]

    if (filters.showSaved) {
      result = result.filter((j) => savedJobIds.includes(j.id))
    }

    if (filters.entryOnly) {
      result = result.filter((j) => j.tier === 1)
    } else if (filters.tiers.length > 0) {
      result = result.filter((j) => filters.tiers.includes(j.tier))
    }

    if (filters.modalities.length > 0) {
      result = result.filter((j) => filters.modalities.includes(j.modality))
    }

    if (filters.districts.length > 0) {
      result = result.filter((j) => filters.districts.includes(j.district))
    }

    if (filters.technologies.length > 0) {
      result = result.filter((j) =>
        filters.technologies.some((t) => j.technologies.includes(t))
      )
    }

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase()
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.sector.toLowerCase().includes(q) ||
          j.technologies.some((t) => t.toLowerCase().includes(q)) ||
          j.description.toLowerCase().includes(q)
      )
    }

    if (filters.sortBy === 'recent') {
      result.sort((a, b) => new Date(b.posted) - new Date(a.posted))
    } else if (filters.sortBy === 'salary') {
      const toPEN = (j) => ((j.salaryMin + j.salaryMax) / 2) * (j.currency === 'USD' ? 3.8 : 1)
      result.sort((a, b) => toPEN(b) - toPEN(a))
    }

    return result
  }, [jobs, filters, savedJobIds])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.entryOnly) count++
    if (filters.showSaved) count++
    if (filters.tiers.length) count++
    if (filters.modalities.length) count++
    if (filters.districts.length) count++
    if (filters.technologies.length) count++
    if (filters.searchQuery) count++
    return count
  }, [filters])

  return { filteredJobs, filters, setFilter, resetFilters, activeFilterCount }
}

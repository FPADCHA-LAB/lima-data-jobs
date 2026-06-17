import { create } from 'zustand'

const defaultFilters = {
  entryOnly: false,
  tiers: [],
  modalities: [],
  districts: [],
  technologies: [],
  searchQuery: '',
  sortBy: 'recent',
  showSaved: false,
}

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem('savedJobs') || '[]')
  } catch {
    return []
  }
}

export const useFilterStore = create((set) => ({
  filters: { ...defaultFilters },
  savedJobIds: loadSaved(),

  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),

  resetFilters: () => set({ filters: { ...defaultFilters } }),

  toggleSaved: (jobId) =>
    set((state) => {
      const isSaved = state.savedJobIds.includes(jobId)
      const next = isSaved
        ? state.savedJobIds.filter((id) => id !== jobId)
        : [...state.savedJobIds, jobId]
      localStorage.setItem('savedJobs', JSON.stringify(next))
      return { savedJobIds: next }
    }),
}))

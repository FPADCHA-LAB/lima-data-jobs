import { useState, useEffect } from 'react'
import mockData from '../data/jobsMock.json'

// Cuando el backend de scraping esté listo, define VITE_API_URL en .env.local
// y el frontend cambia automáticamente sin tocar este archivo.
const API_URL = import.meta.env.VITE_API_URL

export function useJobs() {
  const [jobs, setJobs] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dataSource, setDataSource] = useState('mock')

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        if (API_URL) {
          const res = await fetch(`${API_URL}/api/jobs`)
          if (!res.ok) throw new Error(`API respondió con ${res.status}`)
          const data = await res.json()
          setJobs(data.jobs)
          setLastUpdated(data.lastUpdated)
          setDataSource('api')
        } else {
          await new Promise((r) => setTimeout(r, 400))
          setJobs(mockData.jobs)
          setLastUpdated(mockData.lastUpdated)
          setDataSource('mock')
        }
      } catch (err) {
        setError(err.message)
        setJobs(mockData.jobs)
        setLastUpdated(mockData.lastUpdated)
        setDataSource('mock-fallback')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  return { jobs, lastUpdated, isLoading, error, dataSource }
}

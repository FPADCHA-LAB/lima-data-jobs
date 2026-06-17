import { useState, useEffect } from 'react'
import Header from '../components/layout/Header'
import Sidebar from '../components/layout/Sidebar'
import MetricsBar from '../components/metrics/MetricsBar'
import JobList from '../components/jobs/JobList'
import JobDetail from '../components/jobs/JobDetail'
import { useJobs } from '../hooks/useJobs'
import { useFilters } from '../hooks/useFilters'
import { cn } from '../lib/utils'

export default function Dashboard({ dark, onToggleDark }) {
  const { jobs, lastUpdated, isLoading, error, dataSource } = useJobs()
  const filterState = useFilters(jobs)
  const [selectedJob, setSelectedJob] = useState(null)

  // Close detail panel on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') setSelectedJob(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleSelectJob(job) {
    setSelectedJob((prev) => (prev?.id === job.id ? null : job))
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
      <Header
        dark={dark}
        onToggleDark={onToggleDark}
        lastUpdated={lastUpdated}
        dataSource={dataSource}
      />

      <div className="flex">
        <Sidebar filterState={filterState} />

        {/* Main content — shifts left on desktop when detail panel is open */}
        <main
          className={cn(
            'flex-1 min-w-0 transition-all duration-300',
            selectedJob ? 'lg:mr-[440px]' : ''
          )}
        >
          {error && dataSource === 'mock-fallback' && (
            <div className="mx-4 lg:mx-6 mt-4 px-4 py-2.5 text-sm rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300">
              ⚠️ API no disponible — mostrando datos de demostración.{' '}
              <span className="opacity-70">{error}</span>
            </div>
          )}
          <MetricsBar jobs={jobs} />
          <JobList
            jobs={filterState.filteredJobs}
            isLoading={isLoading}
            selectedJobId={selectedJob?.id}
            onSelectJob={handleSelectJob}
          />
        </main>
      </div>

      {/* Detail panel */}
      {selectedJob && (
        <JobDetail job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  )
}

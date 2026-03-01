'use client'

import { useEffect, useState } from 'react'
import PageHeader from '@/components/layout/PageHeader'
import { StatCard } from '@/components/shared'
import {
  MaintenanceHistoryChart,
  FailureTypesChart,
  PriorityQueue,
  CorrelationChart,
  DegradationChart,
  MachineStatsChart,
  ModelPerformance,
} from '@/components/dashboard'

import {
  fetchOverview,
  fetchFailureDistribution,
  fetchStatisticsByType,
  fetchPriorityQueue,
  fetchCorrelation,
  fetchDegradationTrend,
  fetchMaintenanceHistory,
} from '@/services/dashboard.service'

import {
  Overview,
  FailureDistribution,
  StatisticsByType,
  PriorityQueue as PriorityQueueType,
  Correlation,
  DegradationTrend,
  MaintenanceHistory,
} from '@/interfaces/dashboard.interfaces'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview')

  const [overview, setOverview] = useState<Overview | null>(null)
  const [failure, setFailure] = useState<FailureDistribution | null>(null)
  const [stats, setStats] = useState<StatisticsByType[]>([])
  const [priority, setPriority] = useState<PriorityQueueType[]>([])
  const [correlation, setCorrelation] = useState<Correlation[]>([])
  const [degradation, setDegradation] = useState<DegradationTrend[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceHistory[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError(null)

        const [
          overviewData,
          failureData,
          statsData,
          priorityData,
          correlationData,
          degradationData,
          maintenanceData,
        ] = await Promise.all([
          fetchOverview(),
          fetchFailureDistribution(),
          fetchStatisticsByType(),
          fetchPriorityQueue(),
          fetchCorrelation(),
          fetchDegradationTrend(),
          fetchMaintenanceHistory(),
        ])

        if (!isMounted) return

        setOverview(overviewData)
        setFailure(failureData)
        setStats(statsData)
        setPriority(priorityData)
        setCorrelation(correlationData)
        setDegradation(degradationData)
        setMaintenance(maintenanceData)
      } catch (err: any) {
        console.error('Dashboard load error:', err)
        if (isMounted) {
          setError('Failed to load dashboard data')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return <div className="p-8">Loading dashboard...</div>
  }

  if (error) {
    return <div className="p-8 text-red-500">{error}</div>
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Dashboard"
        tabs={[
          { label: 'Overview', value: 'overview' },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'overview' && (
        <>
          {/* Top Statistics Row */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            <StatCard
              icon="🏭"
              value={overview?.total ?? 0}
              label="Total Machines"
              gradient="yellow"
            />
            <StatCard
              icon="✅"
              value={overview?.healthy ?? 0}
              label="Healthy"
              gradient="mint"
            />
            <StatCard
              icon="⚠️"
              value={overview?.at_risk ?? 0}
              label="At Risk"
              gradient="peach"
            />
            <StatCard
              icon="🔧"
              value={overview?.critical ?? 0}
              label="Critical"
              gradient="pink"
            />
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-3 gap-6">
            {/* Row 1 */}
            <MaintenanceHistoryChart data={maintenance} />
            <FailureTypesChart data={failure} />
            <PriorityQueue data={priority} />

            {/* Row 2 */}
            <div className="col-span-2">
              <CorrelationChart data={correlation} />
            </div>
            <div className="col-span-1">
              <DegradationChart data={degradation} />
            </div>

            {/* Row 3 */}
            <div className="col-span-2">
              <MachineStatsChart data={stats} />
            </div>
            <div className="col-span-1">
              <ModelPerformance />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
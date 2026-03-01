'use client'

import { useEffect, useState } from 'react'
import PageHeader from '@/components/layout/PageHeader'
import { fetchModelReport, fetchFailureHistory, fetchConfusionMatrix } from '@/services/report.service'
import type { ModelReport, FailureHistoryItem, ConfusionMatrix } from '@/interfaces/report.interfaces'
import {
  ModelMetricsGrid,
  FeatureImportanceChart,
  FailureHistoryChart,
  ConfusionMatrixChart,
} from '@/components/report'

export default function ReportsPage() {
  const [modelReport, setModelReport] = useState<ModelReport | null>(null)
  const [failureHistory, setFailureHistory] = useState<FailureHistoryItem[]>([])
  const [confusionMatrix, setConfusionMatrix] = useState<ConfusionMatrix | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const [reportData, historyData, matrixData] = await Promise.all([
          fetchModelReport(),
          fetchFailureHistory(),
          fetchConfusionMatrix()
        ])
        setModelReport(reportData)
        setFailureHistory(historyData)
        setConfusionMatrix(matrixData)
      } catch (error) {
        console.error("Failed to fetch report data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-pastel-yellow border-t-pastel-peach rounded-full animate-spin"></div>
      </div>
    )
  }

  const accuracy = modelReport?.metrics.accuracy ? (modelReport.metrics.accuracy).toFixed(1) : '0'
  const topFeatures = modelReport?.featureImportance.slice(0, 2) || []
  const fnCount = confusionMatrix?.fn || 0
  const totalCount = confusionMatrix?.total || 1
  const fnPercent = ((fnCount / totalCount) * 100).toFixed(1)

  return (
    <div className="p-8">
      {/* Page Header */}
      <PageHeader title="Analysis & Reports" />

      {/* Model Performance Metrics */}
      <div className="mb-8">
        <ModelMetricsGrid data={modelReport?.metrics} />
      </div>

      {/* Feature Importance - Full Width */}
      <div className="mb-8">
        <FeatureImportanceChart data={modelReport?.featureImportance} />
      </div>

      {/* Analysis Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <FailureHistoryChart data={failureHistory} />
        <ConfusionMatrixChart data={confusionMatrix} />
      </div>

      {/* Additional Insights Section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Insight Card 1 */}
        <div className="p-6 bg-gradient-to-br from-pastel-yellow to-pastel-peach rounded-2xl shadow-soft">
          <div className="text-3xl mb-3">🎯</div>
          <h3 className="font-fredoka text-lg font-semibold text-text-primary mb-2">
            High Accuracy
          </h3>
          <p className="text-sm text-text-secondary mb-3">
            โมเดลมีความแม่นยำ {accuracy}% ในการทำนายความเสียหาย
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/50 rounded-full overflow-hidden">
              <div className="h-full bg-bright-yellow rounded-full" style={{ width: `${accuracy}%` }} />
            </div>
            <span className="text-xs font-bold text-text-primary">{accuracy}%</span>
          </div>
        </div>

        {/* Insight Card 2 */}
        <div className="p-6 bg-gradient-to-br from-pastel-mint to-pastel-blue rounded-2xl shadow-soft">
          <div className="text-3xl mb-3">🔧</div>
          <h3 className="font-fredoka text-lg font-semibold text-text-primary mb-2">
            Key Features
          </h3>
          <p className="text-sm text-text-secondary mb-3">
            {topFeatures.map(f => f.feature.replace(/_/g, ' ')).join(' และ ')} เป็นตัวแปรสำคัญที่สุด
          </p>
          <div className="space-y-1">
            {topFeatures.map((feature, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span className="text-text-secondary capitalize">{feature.feature.replace(/_/g, ' ')}</span>
                <span className="font-bold text-text-primary">{feature.importance.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Insight Card 3 */}
        <div className="p-6 bg-gradient-to-br from-pastel-pink to-pastel-lavender rounded-2xl shadow-soft">
          <div className="text-3xl mb-3">📊</div>
          <h3 className="font-fredoka text-lg font-semibold text-text-primary mb-2">
            Low False Negatives
          </h3>
          <p className="text-sm text-text-secondary mb-3">
            โมเดลพลาดการตรวจจับเพียง {fnCount} ครั้งจาก {totalCount} ครั้ง
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/50 rounded-full overflow-hidden">
              <div className="h-full bg-red-400 rounded-full" style={{ width: `${fnPercent}%` }} />
            </div>
            <span className="text-xs font-bold text-text-primary">{fnPercent}%</span>
          </div>
        </div>
      </div>

      {/* Model Information */}
      <div className="mt-8 p-6 bg-white rounded-2xl shadow-soft border-t-4 border-bright-yellow">
        <h3 className="font-fredoka text-xl font-semibold text-text-primary mb-4">
          📋 Model Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-sm text-text-secondary mb-1">Model Name</div>
            <div className="font-semibold text-text-primary capitalize">{modelReport?.modelName || 'RandomForest'}</div>
          </div>
          <div>
            <div className="text-sm text-text-secondary mb-1">Version</div>
            <div className="font-semibold text-text-primary">{modelReport?.version || 'v1.0'}</div>
          </div>
          <div>
            <div className="text-sm text-text-secondary mb-1">Parameters</div>
            <div className="font-semibold text-text-primary truncate" title={JSON.stringify(modelReport?.params || {})}>
              {modelReport?.params ? Object.keys(modelReport.params).length + ' params' : 'Default'}
            </div>
          </div>
          <div>
            <div className="text-sm text-text-secondary mb-1">Run ID</div>
            <div className="font-semibold text-text-primary truncate" title={modelReport?.runId || ''}>
              {modelReport?.runId ? modelReport.runId.substring(0, 8) + '...' : '-'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

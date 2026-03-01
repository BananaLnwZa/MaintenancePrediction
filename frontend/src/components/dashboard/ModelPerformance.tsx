'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/shared'
import { fetchModelPerformance } from '@/services/dashboard.service'
import type { ModelMetrics } from '@/interfaces/dashboard.interfaces'

const METRIC_CONFIG = [
  { key: 'accuracy' as keyof ModelMetrics, name: 'Accuracy', color: 'from-pastel-yellow to-pastel-peach' },
  { key: 'precision' as keyof ModelMetrics, name: 'Precision', color: 'from-pastel-mint to-pastel-blue' },
  { key: 'recall' as keyof ModelMetrics, name: 'Recall', color: 'from-pastel-pink to-pastel-lavender' },
  { key: 'f1' as keyof ModelMetrics, name: 'F1-Score', color: 'from-pastel-lavender to-pastel-mint' },
]

export default function ModelPerformance() {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null)
  const [meta, setMeta] = useState<{ modelName: string; version: string } | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchModelPerformance()
      .then((data) => {
        setMetrics(data.metrics)
        setMeta({ modelName: data.modelName, version: data.version })
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  const formatValue = (val: number | null) =>
    val !== null ? `${val.toFixed(1)}%` : 'N/A'

  return (
    <Card title="🎯 Model Performance">
      {/* Model meta */}
      {meta && (
        <div className="mb-4 text-xs text-text-secondary flex items-center justify-between">
          <span className="font-semibold">{meta.modelName}</span>
          <span className="bg-pastel-yellow px-2 py-0.5 rounded-full font-bold">
            v{meta.version}
          </span>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 gap-3">
          {METRIC_CONFIG.map((m) => (
            <div
              key={m.key}
              className={`bg-gradient-to-br ${m.color} rounded-xl p-4 text-center animate-pulse`}
            >
              <div className="h-7 bg-white/50 rounded mb-2 mx-4" />
              <div className="h-3 bg-white/30 rounded mx-6" />
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl text-center text-sm text-red-600">
          ⚠️ ไม่สามารถดึง metrics จาก MLflow ได้
          <br />
          <span className="text-xs text-red-400">ตรวจสอบว่า inference server กำลังทำงานอยู่</span>
        </div>
      )}

      {metrics && !loading && (
        <div className="grid grid-cols-2 gap-3">
          {METRIC_CONFIG.map((m) => (
            <div
              key={m.key}
              className={`
                bg-gradient-to-br ${m.color}
                rounded-xl p-4 text-center
                transition-all duration-300 hover:scale-105
              `}
            >
              <div className="font-fredoka text-2xl font-semibold text-text-primary mb-1">
                {formatValue(metrics[m.key])}
              </div>
              <div className="text-xs text-text-secondary font-semibold">
                {m.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Source label */}
      {!loading && !error && (
        <div className="mt-3 text-center text-xs text-text-secondary">
          📊 ข้อมูลจาก MLflow Tracking Server
        </div>
      )}
    </Card>
  )
}

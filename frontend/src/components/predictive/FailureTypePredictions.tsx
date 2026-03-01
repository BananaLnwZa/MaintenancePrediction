'use client'

import { Card } from '@/components/shared'
import type { FailureProbabilities } from '@/interfaces/predictive.interfaces'

interface FailureTypePredictionsProps {
  failureProbabilities: FailureProbabilities
  predictedFailureType: number // class id 0-5
}

const FAILURE_META: Record<string, { name: string; icon: string; color: string }> = {
  TWF: { name: 'Tool Wear Failure', icon: '🔧', color: 'from-yellow-100 to-yellow-50 border-yellow-300' },
  HDF: { name: 'Heat Dissipation', icon: '🌡️', color: 'from-orange-100 to-orange-50 border-orange-300' },
  PWF: { name: 'Power Failure', icon: '⚡', color: 'from-red-100 to-red-50 border-red-300' },
  OSF: { name: 'Overstrain', icon: '💪', color: 'from-purple-100 to-purple-50 border-purple-300' },
  RNF: { name: 'Random Failure', icon: '🎲', color: 'from-gray-100 to-gray-50 border-gray-300' },
}

export default function FailureTypePredictions({ failureProbabilities, predictedFailureType }: FailureTypePredictionsProps) {
  // สร้าง array เฉพาะ failure types (ไม่รวม No Failure) แล้ว sort by probability
  const failures = Object.entries(FAILURE_META)
    .map(([key, meta]) => ({
      type: key,
      ...meta,
      probability: failureProbabilities[key as keyof FailureProbabilities] ?? 0,
    }))
    .sort((a, b) => b.probability - a.probability)

  const topFailure = failures[0]

  return (
    <Card title="🔍 Predicted Failure Types">
      <p className="text-text-secondary mb-6">
        ความน่าจะเป็นของแต่ละประเภทความเสียหาย
      </p>

      {/* No Failure probability */}
      <div className="mb-4 p-3 bg-green-50 border-2 border-green-300 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">✅</span>
          <span className="font-semibold text-green-700">No Failure</span>
        </div>
        <span className="font-fredoka text-2xl font-bold text-green-600">
          {failureProbabilities['No Failure'].toFixed(1)}%
        </span>
      </div>

      <div className="space-y-3">
        {failures.map((failure, index) => (
          <div
            key={failure.type}
            className={`
              p-4 rounded-xl
              bg-gradient-to-r ${failure.color}
              border-2
              transition-all duration-300
              hover:scale-105 hover:shadow-medium
              cursor-pointer
            `}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{failure.icon}</span>
                <div>
                  <div className="font-semibold text-text-primary">{failure.name}</div>
                  <div className="text-xs text-text-secondary">Type: {failure.type}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-fredoka text-3xl font-bold text-text-primary">
                  {failure.probability.toFixed(1)}%
                </div>
              </div>
            </div>
            <div className="w-full h-2 bg-white/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-bright-yellow to-soft-orange rounded-full transition-all duration-1000"
                style={{ width: `${failure.probability}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-pastel-yellow to-pastel-peach rounded-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-text-secondary mb-1">Most Likely Failure</div>
            <div className="font-fredoka text-xl font-bold text-text-primary">
              {topFailure.icon} {topFailure.name}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-text-secondary mb-1">Probability</div>
            <div className="font-fredoka text-2xl font-bold text-text-primary">
              {topFailure.probability.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

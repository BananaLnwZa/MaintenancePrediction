'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/shared'
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react'
import type { RiskLevel } from '@/interfaces/predictive.interfaces'

interface RiskMeterProps {
  riskScore: number          // 0-100 จาก prediction.riskScore
  riskLevel: RiskLevel       // "Low" | "Medium" | "High"
  recommendation: string     // จาก prediction.recommendation
  machineId?: string
}

export default function RiskMeter({ riskScore, riskLevel, recommendation, machineId }: RiskMeterProps) {
  const [animatedRisk, setAnimatedRisk] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedRisk(riskScore), 100)
    return () => clearTimeout(timer)
  }, [riskScore])

  const getCategoryStyle = () => {
    if (riskLevel === 'High') return { color: 'text-red-600', icon: AlertCircle, bg: 'from-red-100 to-red-50', border: 'border-red-300' }
    if (riskLevel === 'Medium') return { color: 'text-yellow-600', icon: AlertTriangle, bg: 'from-yellow-100 to-yellow-50', border: 'border-yellow-300' }
    return { color: 'text-green-600', icon: CheckCircle, bg: 'from-green-100 to-green-50', border: 'border-green-300' }
  }

  const category = getCategoryStyle()
  const Icon = category.icon
  const rotation = (animatedRisk / 100) * 180 - 90
  const scoreColor = riskLevel === 'High' ? '#DC2626' : riskLevel === 'Medium' ? '#F59E0B' : '#10B981'

  return (
    <Card title="🎯 Risk Assessment">
      {machineId && (
        <div className="text-center mb-4 pb-4 border-b-2 border-pastel-yellow">
          <div className="text-sm text-text-secondary">Prediction for</div>
          <div className="font-semibold text-text-primary">Machine {machineId}</div>
        </div>
      )}

      {/* Circular Risk Meter */}
      <div className="flex justify-center mb-6">
        <div className="relative w-64 h-64">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pastel-yellow via-soft-orange to-red-400 opacity-30" />
          <div
            className="absolute inset-0 rounded-full animate-pulse-slow"
            style={{
              background: `conic-gradient(
                from 0deg,
                #51CF66 0deg ${(1 - riskScore / 100) * 120}deg,
                #FFB84D ${(1 - riskScore / 100) * 120}deg ${60 + (riskScore / 100) * 60}deg,
                #FF6B6B ${60 + (riskScore / 100) * 60}deg 360deg
              )`
            }}
          />
          <div className="absolute inset-4 bg-white rounded-full shadow-inner flex flex-col items-center justify-center">
            <div className="font-fredoka text-5xl font-bold transition-all duration-1000" style={{ color: scoreColor }}>
              {animatedRisk}%
            </div>
            <div className="text-sm text-text-secondary font-semibold mt-1">Risk Score</div>
            <div className={`text-xs font-bold mt-1 ${category.color}`}>{riskLevel} Risk</div>
          </div>
          <div
            className="absolute top-1/2 left-1/2 w-1 h-20 origin-bottom transition-transform duration-1000"
            style={{
              transform: `translate(-50%, -100%) rotate(${rotation}deg)`,
              background: 'linear-gradient(to top, #5A4A3A, transparent)'
            }}
          />
        </div>
      </div>

      {/* Risk Category */}
      <div className={`p-6 rounded-2xl bg-gradient-to-r ${category.bg} border-2 ${category.border}`}>
        <div className="flex items-center gap-4">
          <Icon className={`w-12 h-12 ${category.color}`} />
          <div>
            <div className={`font-fredoka text-2xl font-bold ${category.color}`}>
              {riskLevel} Risk
            </div>
            <div className="text-sm text-text-secondary mt-1">{recommendation}</div>
          </div>
        </div>
      </div>

      {/* Risk Scale */}
      <div className="mt-6">
        <div className="text-xs text-text-secondary text-center mb-2">Risk Scale</div>
        <div className="flex gap-2">
          <div className="flex-1 h-3 bg-green-400 rounded-l-full" title="0-39% Low" />
          <div className="flex-1 h-3 bg-yellow-400" title="40-69% Medium" />
          <div className="flex-1 h-3 bg-red-400 rounded-r-full" title="70-100% High" />
        </div>
        <div className="flex justify-between text-xs text-text-secondary mt-1">
          <span>0% Low</span>
          <span>40% Medium</span>
          <span>70% High</span>
        </div>
      </div>
    </Card>
  )
}

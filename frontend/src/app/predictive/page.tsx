'use client'

import { useState } from 'react'
import PageHeader from '@/components/layout/PageHeader'
import { Loading } from '@/components/shared'
import {
  PredictionControls,
  RiskMeter,
  FailureTypePredictions,
  MachineParametersChart,
  RiskTrendChart,
} from '@/components/predictive'
import { predictMachine } from '@/services/predictive.service'
import type { PredictResponse } from '@/interfaces/predictive.interfaces'

export default function ModelsPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<PredictResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handlePredict = async (machine: string, days: number) => {
    setIsLoading(true)
    setResult(null)
    setError(null)

    try {
      const data = await predictMachine({ machineId: machine, daysAhead: days })
      setResult(data)
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8">
      {/* Page Header */}
      <PageHeader title="Predictive Models" />

      {/* Prediction Controls */}
      <div className="mb-8">
        <PredictionControls onPredict={handlePredict} isLoading={isLoading} />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <Loading size="lg" text="กำลังประมวลผล..." />
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="p-6 bg-red-50 border-2 border-red-300 rounded-2xl text-center text-red-600 font-semibold">
          ⚠️ {error}
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <div className="space-y-8 animate-fade-in">
          {/* Risk Meter - Full Width */}
          <div>
            <RiskMeter
              riskScore={result.prediction.riskScore}
              riskLevel={result.prediction.riskLevel}
              recommendation={result.prediction.recommendation}
              machineId={result.prediction.machineId}
            />
          </div>

          {/* Failure Type Predictions - Full Width */}
          <div>
            <FailureTypePredictions
              failureProbabilities={result.prediction.failureProbabilities}
              predictedFailureType={result.prediction.predictedFailureType}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <MachineParametersChart
              percentages={result.percentages}
              alert={result.alert}
            />
            <RiskTrendChart
              trend={result.prediction.trend}
            />
          </div>

          {/* Recommendation Card */}
          <div className="p-6 bg-gradient-to-br from-pastel-yellow via-pastel-peach to-pastel-pink rounded-2xl shadow-medium border-t-4 border-bright-yellow">
            <h3 className="font-fredoka text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
              <span className="text-2xl">💡</span>
              Recommended Actions
            </h3>

            <div className="space-y-3">
              {/* AI recommendation from model */}
              <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                <span className="text-xl">🤖</span>
                <div>
                  <div className="font-semibold text-text-primary">AI Recommendation</div>
                  <div className="text-sm text-text-secondary">{result.prediction.recommendation}</div>
                </div>
              </div>

              {result.prediction.riskScore >= 75 && (
                <>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">🔴</span>
                    <div>
                      <div className="font-semibold text-text-primary">Immediate Action Required</div>
                      <div className="text-sm text-text-secondary">Schedule emergency maintenance within 24 hours</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">📋</span>
                    <div>
                      <div className="font-semibold text-text-primary">Document Findings</div>
                      <div className="text-sm text-text-secondary">Record maintenance actions in system log</div>
                    </div>
                  </div>
                </>
              )}

              {result.prediction.riskScore >= 40 && result.prediction.riskScore < 75 && (
                <>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">🟡</span>
                    <div>
                      <div className="font-semibold text-text-primary">Schedule Maintenance</div>
                      <div className="text-sm text-text-secondary">Plan maintenance within next 3-5 days</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">📊</span>
                    <div>
                      <div className="font-semibold text-text-primary">Monitor Parameters</div>
                      <div className="text-sm text-text-secondary">Watch torque and temperature levels closely</div>
                    </div>
                  </div>
                </>
              )}

              {result.prediction.riskScore < 40 && (
                <>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">✅</span>
                    <div>
                      <div className="font-semibold text-text-primary">Continue Normal Operation</div>
                      <div className="text-sm text-text-secondary">Machine is operating within normal parameters</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white/70 rounded-xl">
                    <span className="text-xl">📅</span>
                    <div>
                      <div className="font-semibold text-text-primary">Routine Maintenance</div>
                      <div className="text-sm text-text-secondary">Follow regular maintenance schedule</div>
                    </div>
                  </div>
                </>
              )}

              {/* Triggered parameters alert */}
              {result.alert.status === 'ALERT' && (
                <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <span className="text-xl">⚠️</span>
                  <div>
                    <div className="font-semibold text-red-700">Parameters Exceeding 80% Threshold</div>
                    <div className="text-sm text-red-600">{result.alert.triggeredParameters.join(', ')}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!result && !isLoading && !error && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔮</div>
          <h2 className="font-fredoka text-2xl text-text-primary mb-2">
            Ready to Predict
          </h2>
          <p className="text-text-secondary">
            เลือกเครื่องจักรและช่วงเวลา แล้วกด &quot;Run Prediction&quot; เพื่อเริ่มการทำนาย
          </p>
        </div>
      )}
    </div>
  )
}

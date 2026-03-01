'use client'

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '@/components/shared'
import type { MachinePercentages, AlertStatus } from '@/interfaces/predictive.interfaces'

interface MachineParametersChartProps {
  percentages: MachinePercentages
  alert: AlertStatus
}

const PARAM_LABELS: Record<keyof MachinePercentages, string> = {
  airTemp: 'Air Temp',
  processTemp: 'Process Temp',
  rpm: 'RPM',
  torque: 'Torque',
  toolWear: 'Tool Wear',
}

const THRESHOLD_PCT = 80 // alert threshold ที่ backend ใช้

export default function MachineParametersChart({ percentages, alert }: MachineParametersChartProps) {
  const data = (Object.keys(PARAM_LABELS) as (keyof MachinePercentages)[]).map((key) => ({
    parameter: PARAM_LABELS[key],
    current: percentages[key],
    threshold: THRESHOLD_PCT,
  }))

  return (
    <Card title="📊 Current Machine Parameters">
      <p className="text-text-secondary mb-4">
        พารามิเตอร์ปัจจุบันเทียบกับค่า threshold 80%
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="#FFF4B3" />
          <PolarAngleAxis
            dataKey="parameter"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)', fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            style={{ fontSize: '10px', fontFamily: 'var(--font-quicksand)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '2px solid #FFE66D',
              borderRadius: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, '']}
          />
          <Radar
            name="Threshold (80%)"
            dataKey="threshold"
            stroke="#51CF66"
            fill="#51CF66"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Radar
            name="Current"
            dataKey="current"
            stroke="#FFE66D"
            fill="#FFE66D"
            fillOpacity={0.4}
            strokeWidth={3}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* Parameter Status Grid */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {data.map((param) => (
          <div
            key={param.parameter}
            className={`
              p-2 rounded-lg text-sm
              ${param.current >= THRESHOLD_PCT
                ? 'bg-red-100 border-2 border-red-300'
                : 'bg-green-100 border-2 border-green-300'
              }
            `}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-text-primary">{param.parameter}</span>
              <span className={`font-bold ${param.current >= THRESHOLD_PCT ? 'text-red-600' : 'text-green-600'}`}>
                {param.current}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Alert Banner */}
      {alert.status === 'ALERT' && (
        <div className="mt-4 p-3 bg-gradient-to-r from-red-100 to-red-50 border-2 border-red-300 rounded-xl">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            <div className="text-sm">
              <span className="font-semibold text-red-700">Alert: </span>
              <span className="text-red-600">
                {alert.triggeredParameters.map((p) => PARAM_LABELS[p as keyof MachinePercentages] ?? p).join(', ')} เกินค่า threshold 80%
              </span>
            </div>
          </div>
        </div>
      )}

      {alert.status === 'NORMAL' && (
        <div className="mt-4 p-3 bg-green-50 border-2 border-green-300 rounded-xl">
          <div className="flex items-center gap-2">
            <span className="text-xl">✅</span>
            <span className="text-sm text-green-700 font-semibold">ทุกพารามิเตอร์อยู่ในระดับปกติ</span>
          </div>
        </div>
      )}
    </Card>
  )
}

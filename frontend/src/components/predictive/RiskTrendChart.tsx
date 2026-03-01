'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Card } from '@/components/shared'

interface RiskTrendChartProps {
  trend: number[] // risk score per week จาก prediction.trend
}

export default function RiskTrendChart({ trend }: RiskTrendChartProps) {
  const data = trend.map((risk, i) => ({
    week: `Week ${i + 1}`,
    risk,
  }))

  const startRisk = trend[0] ?? 0
  const endRisk = trend[trend.length - 1] ?? 0
  const increase = endRisk - startRisk
  const increaseColor = increase > 0 ? 'text-red-600' : 'text-green-600'

  return (
    <Card title="📈 Risk Trend Over Time">
      <p className="text-text-secondary mb-4">
        แนวโน้มความเสี่ยงในแต่ละสัปดาห์
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />
          <XAxis
            dataKey="week"
            stroke="#8B7A6A"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#8B7A6A"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
            label={{
              value: 'Risk %',
              angle: -90,
              position: 'insideLeft',
              style: { fontFamily: 'var(--font-quicksand)', fontWeight: 600 }
            }}
          />

          {/* Reference Lines */}
          <ReferenceLine
            y={40}
            stroke="#FFB84D"
            strokeDasharray="5 5"
            label={{ value: 'Medium', position: 'right', style: { fontSize: '10px', fill: '#F59E0B' } }}
          />
          <ReferenceLine
            y={70}
            stroke="#FF6B6B"
            strokeDasharray="5 5"
            label={{ value: 'High', position: 'right', style: { fontSize: '10px', fill: '#DC2626' } }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '2px solid #FFE66D',
              borderRadius: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Risk']}
          />

          <defs>
            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0} />
            </linearGradient>
          </defs>

          <Line
            type="monotone"
            dataKey="risk"
            stroke="#FF6B6B"
            strokeWidth={3}
            dot={{ fill: '#FF6B6B', r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Trend Summary */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="p-3 bg-gradient-to-br from-pastel-blue to-pastel-lavender rounded-xl text-center">
          <div className="text-xs text-text-secondary mb-1">Start Risk</div>
          <div className="font-fredoka text-2xl font-bold text-text-primary">{startRisk.toFixed(1)}%</div>
        </div>
        <div className="p-3 bg-gradient-to-br from-pastel-peach to-pastel-pink rounded-xl text-center">
          <div className="text-xs text-text-secondary mb-1">End Risk</div>
          <div className="font-fredoka text-2xl font-bold text-text-primary">{endRisk.toFixed(1)}%</div>
        </div>
        <div className={`p-3 rounded-xl text-center ${increase > 0 ? 'bg-gradient-to-br from-red-100 to-red-50' : 'bg-gradient-to-br from-green-100 to-green-50'}`}>
          <div className="text-xs text-text-secondary mb-1">Change</div>
          <div className={`font-fredoka text-2xl font-bold ${increaseColor}`}>
            {increase > 0 ? '+' : ''}{increase.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Warning/OK banner */}
      {endRisk >= 70 && (
        <div className="mt-4 p-4 bg-gradient-to-r from-red-100 to-red-50 border-2 border-red-300 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="font-semibold text-red-700 mb-1">Critical Trend Detected</div>
              <div className="text-sm text-red-600">
                Risk level สูงถึง {endRisk.toFixed(1)}% — แนะนำให้ดำเนินการบำรุงรักษาทันที
              </div>
            </div>
          </div>
        </div>
      )}

      {endRisk < 40 && (
        <div className="mt-4 p-4 bg-green-50 border-2 border-green-300 rounded-xl">
          <div className="flex items-center gap-3">
            <span className="text-2xl">✅</span>
            <div className="text-sm text-green-700 font-semibold">ความเสี่ยงอยู่ในระดับต่ำ ไม่จำเป็นต้องดำเนินการเร่งด่วน</div>
          </div>
        </div>
      )}
    </Card>
  )
}

'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/shared'

import { FailureHistoryItem } from '@/interfaces/report.interfaces'

interface Props {
  data?: FailureHistoryItem[];
}

export default function FailureHistoryChart({ data = [] }: Props) {
  // Format data for Recharts, optionally map type if needed
  const chartData = data.map(item => ({
    type: `Type ${item.machineType}`,
    TWF: item.TWF,
    HDF: item.HDF,
    PWF: item.PWF,
    OSF: item.OSF,
    RNF: item.RNF,
  }))
  return (
    <Card title="📊 Failure History by Machine Type">
      <p className="text-text-secondary mb-4">
        จำนวนความเสียหายแต่ละประเภทตามชนิดเครื่องจักร (6 เดือนที่ผ่านมา)
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />
          <XAxis
            dataKey="type"
            stroke="#8B7A6A"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
          />
          <YAxis
            stroke="#8B7A6A"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '2px solid #FFE66D',
              borderRadius: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
          />
          <Legend
            wrapperStyle={{
              fontFamily: 'var(--font-quicksand)',
              fontSize: '12px',
            }}
          />
          <Bar
            dataKey="TWF"
            fill="#FFE66D"
            name="Tool Wear"
            radius={[8, 8, 0, 0]}
          />
          <Bar
            dataKey="HDF"
            fill="#FFB347"
            name="Heat Dissipation"
            radius={[8, 8, 0, 0]}
          />
          <Bar
            dataKey="PWF"
            fill="#FFD6E8"
            name="Power Failure"
            radius={[8, 8, 0, 0]}
          />
          <Bar
            dataKey="OSF"
            fill="#E5DBFF"
            name="Overstrain"
            radius={[8, 8, 0, 0]}
          />
          <Bar
            dataKey="RNF"
            fill="#FFADC2"
            name="Random Failure"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Insights */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="p-3 bg-pastel-yellow rounded-xl text-center">
          <div className="text-sm text-text-secondary mb-1">Total Failures</div>
          <div className="font-fredoka font-semibold text-text-primary">
            {data.reduce((sum, item) => sum + item.total, 0)} Total
          </div>
        </div>
        <div className="p-3 bg-pastel-peach rounded-xl text-center">
          <div className="text-sm text-text-secondary mb-1">Type L Issues</div>
          <div className="font-fredoka font-semibold text-text-primary">
            {data.find(d => d.machineType === 'L')?.total || 0} Total
          </div>
        </div>
        <div className="p-3 bg-pastel-mint rounded-xl text-center">
          <div className="text-sm text-text-secondary mb-1">Type H Issues</div>
          <div className="font-fredoka font-semibold text-text-primary">
            {data.find(d => d.machineType === 'H')?.total || 0} Total
          </div>
        </div>
      </div>
    </Card>
  )
}

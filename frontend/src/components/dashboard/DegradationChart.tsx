'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '@/components/shared'
import { DegradationTrend } from '@/interfaces/dashboard.interfaces'

interface DegradationChartProps {
  data: DegradationTrend[]
}

export default function DegradationChart({ data }: DegradationChartProps) {
  return (
    <Card title="🌼 Tool Wear by Machine Type">
      {data && data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} barGap={14}>
            <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />

            <XAxis
              dataKey="Type"
              stroke="#8B7A6A"
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-quicksand)',
              }}
            />

            <YAxis
              stroke="#8B7A6A"
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-quicksand)',
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFDF5',
                border: '2px solid #FFE66D',
                borderRadius: '12px',
                fontFamily: 'var(--font-quicksand)',
              }}
            />

            <Legend />

            <Bar
              dataKey="avg_wear"
              name="Avg Tool Wear"
              fill="#FFE66D"
              radius={[12, 12, 0, 0]}
            />

            <Bar
              dataKey="avg_torque"
              name="Avg Torque"
              fill="#FFB347"
              radius={[12, 12, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
          No data available
        </div>
      )}
    </Card>
  )
}
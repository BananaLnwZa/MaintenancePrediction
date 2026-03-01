'use client'

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '@/components/shared'
import { MaintenanceHistory } from '@/interfaces/dashboard.interfaces'

interface MaintenanceHistoryChartProps {
  data: MaintenanceHistory[]
}

export default function MaintenanceHistoryChart({
  data,
}: MaintenanceHistoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card title="📅 Maintenance History">
        <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
          No maintenance data
        </div>
      </Card>
    )
  }

  // sort ตามช่วง wear
  const sortedData = [...data]
    .sort((a, b) => {
      const getStart = (range: string) => parseInt(range.split('-')[0])
      return getStart(a.wear_range) - getStart(b.wear_range)
    })
    .map((item) => ({
      ...item,
      failureRate:
        item.total > 0
          ? Number(((item.failures / item.total) * 100).toFixed(2))
          : 0,
    }))

  return (
    <Card title="🛠 Maintenance History">
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={sortedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />

          <XAxis
            dataKey="wear_range"
            interval={0}
            stroke="#8B7A6A"
            style={{
              fontSize: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
          />

          {/* Left Axis → Total Machines */}
          <YAxis
            yAxisId="left"
            stroke="#8B7A6A"
            style={{
              fontSize: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
          />

          {/* Right Axis → Failure Rate (%) */}
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#FF6B6B"
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            labelFormatter={(value) => `Tool Wear Min: ${value}`}
            formatter={(value: any, name: any) => [
              name === 'Failure Rate (%)' ? `${value}%` : value,
              name,
            ]}
            contentStyle={{
              backgroundColor: '#FFFDF5',
              border: '2px solid #FFE66D',
              borderRadius: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
          />

          <Legend />

          {/* Bar → Total Machines */}
          <Bar
            yAxisId="left"
            dataKey="total"
            name="Total Machines"
            fill="#FFE66D"
            radius={[12, 12, 0, 0]}
          />

          {/* Line → Failure Rate */}
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="failureRate"
            name="Failure Rate (%)"
            stroke="#FF6B6B"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  )
}
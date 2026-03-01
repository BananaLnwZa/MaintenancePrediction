'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card } from '@/components/shared'
import { FailureDistribution } from '@/interfaces/dashboard.interfaces'

interface FailureTypesChartProps {
  data: FailureDistribution | null
}

export default function FailureTypesChart({ data }: FailureTypesChartProps) {
  const chartData = data
    ? [
      { name: 'Tool Wear', value: Number(data.tool_wear ?? 0), color: '#FFE66D' },
      { name: 'Heat Dissipation', value: Number(data.heat ?? 0), color: '#FFB347' },
      { name: 'Power Failure', value: Number(data.power ?? 0), color: '#FFD6E8' },
      { name: 'Overstrain', value: Number(data.overstrain ?? 0), color: '#E5DBFF' },
      { name: 'Random', value: Number(data.random ?? 0), color: '#C8F4DE' },
    ]
    : []

  const hasData = chartData.some((item) => item.value > 0)

  return (
    <Card title="🎯 Failure Types Distribution">
      {hasData ? (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent = 0 }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={80}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>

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
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[300px] flex items-center justify-center text-sm text-text-secondary italic">
          No failure data recorded
        </div>
      )}
    </Card>
  )
}
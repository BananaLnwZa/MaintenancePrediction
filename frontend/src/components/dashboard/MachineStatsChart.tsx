'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/shared'
import { StatisticsByType } from '@/interfaces/dashboard.interfaces'

interface MachineStatsChartProps {
  data: StatisticsByType[]
}

export default function MachineStatsChart({ data }: MachineStatsChartProps) {
  return (
    <Card title="📊 Machine Statistics by Type">
      {data && data.length > 0 ? (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />
            <XAxis
              dataKey="Type"
              stroke="#8B7A6A"
              style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
            />

            {/* Left Axis → RPM */}
            <YAxis
              yAxisId="left"
              stroke="#FFD6E8"
            />

            {/* Right Axis → Temp & Torque */}
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#8B7A6A"
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '2px solid #FFE66D',
                borderRadius: '12px',
                fontFamily: 'var(--font-quicksand)',
              }}
            />

            <Legend />

            <Bar
              yAxisId="right"
              dataKey="avg_temp"
              fill="#FFE66D"
              name="Avg Temperature (K)"
              radius={[8, 8, 0, 0]}
            />

            <Bar
              yAxisId="right"
              dataKey="avg_torque"
              fill="#FFB347"
              name="Avg Torque (Nm)"
              radius={[8, 8, 0, 0]}
            />

            <Bar
              yAxisId="left"
              dataKey="avg_rpm"
              fill="#FFD6E8"
              name="Avg RPM"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[250px] flex items-center justify-center text-sm text-gray-400">
          No data available
        </div>
      )}
    </Card>
  )
}

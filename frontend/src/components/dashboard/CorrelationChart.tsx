'use client'

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/shared'
import { Correlation } from '@/interfaces/dashboard.interfaces'

interface CorrelationChartProps {
  data: Correlation[]
}

export default function CorrelationChart({ data }: CorrelationChartProps) {
  return (
    <Card title="🌡️ Temperature vs Torque Correlation">
      {data && data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />
            <XAxis
              type="number"
              dataKey="Air_temperature_K"
              name="Temperature"
              unit="K"
              stroke="#8B7A6A"
              style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
              domain={['auto', 'auto']}
            />
            <YAxis
              type="number"
              dataKey="Torque_Nm"
              name="Torque"
              unit="Nm"
              stroke="#8B7A6A"
              style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
              domain={['auto', 'auto']}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: 'white',
                border: '2px solid #FFE66D',
                borderRadius: '12px',
                fontFamily: 'var(--font-quicksand)',
              }}
            />
            <Scatter
              name="Temperature vs Torque"
              data={data}
              fill="#FFE66D"
              fillOpacity={0.8}
            />
          </ScatterChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
          No data available
        </div>
      )}
    </Card>
  )
}

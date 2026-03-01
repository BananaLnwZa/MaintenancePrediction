'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'
import { Card } from '@/components/shared'

import { ConfusionMatrix } from '@/interfaces/report.interfaces'

interface Props {
  data?: ConfusionMatrix | null;
}

export default function ConfusionMatrixChart({ data }: Props) {
  const chartData = [
    {
      name: 'True Positive',
      count: data?.tp || 0,
      color: '#51CF66',
      description: 'Correctly predicted failures'
    },
    {
      name: 'True Negative',
      count: data?.tn || 0,
      color: '#51CF66',
      description: 'Correctly predicted normal'
    },
    {
      name: 'False Positive',
      count: data?.fp || 0,
      color: '#FFB84D',
      description: 'False alarms'
    },
    {
      name: 'False Negative',
      count: data?.fn || 0,
      color: '#FF6B6B',
      description: 'Missed failures'
    },
  ]

  const totalPredictions = data?.total || 0;
  const accuracy = data?.accuracy != null ? data.accuracy.toFixed(1) : '0.0';
  return (
    <Card title="📉 Confusion Matrix Analysis">
      <p className="text-text-secondary mb-4">
        การวิเคราะห์ความแม่นยำของโมเดลในการทำนาย
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#FFF4B3" />
          <XAxis
            type="number"
            stroke="#8B7A6A"
            style={{ fontSize: '12px', fontFamily: 'var(--font-quicksand)' }}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#8B7A6A"
            width={120}
            style={{ fontSize: '11px', fontFamily: 'var(--font-quicksand)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '2px solid #FFE66D',
              borderRadius: '12px',
              fontFamily: 'var(--font-quicksand)',
            }}
            formatter={(value: any, name: any, props: any) => {
              const numValue = Number(value) || 0;
              const percentage = totalPredictions > 0 ? (numValue / totalPredictions * 100).toFixed(1) : '0.0';
              return [
                `${numValue} cases (${percentage}%)`,
                props.payload?.description || ''
              ];
            }}
          />
          <Bar
            dataKey="count"
            radius={[0, 8, 8, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Matrix Grid Visualization */}
      <div className="mt-6">
        <div className="text-sm font-semibold text-text-primary mb-3">
          Confusion Matrix (2x2)
        </div>
        <div className="grid grid-cols-2 gap-3">
          {/* True Positive */}
          <div className="p-4 bg-green-100 border-2 border-green-500 rounded-xl">
            <div className="text-xs text-green-700 mb-1">True Positive</div>
            <div className="font-fredoka text-2xl font-bold text-green-700">{data?.tp || 0}</div>
            <div className="text-xs text-green-600 mt-1">Correct failures</div>
          </div>

          {/* False Positive */}
          <div className="p-4 bg-yellow-100 border-2 border-yellow-500 rounded-xl">
            <div className="text-xs text-yellow-700 mb-1">False Positive</div>
            <div className="font-fredoka text-2xl font-bold text-yellow-700">{data?.fp || 0}</div>
            <div className="text-xs text-yellow-600 mt-1">False alarms</div>
          </div>

          {/* False Negative */}
          <div className="p-4 bg-red-100 border-2 border-red-500 rounded-xl">
            <div className="text-xs text-red-700 mb-1">False Negative</div>
            <div className="font-fredoka text-2xl font-bold text-red-700">{data?.fn || 0}</div>
            <div className="text-xs text-red-600 mt-1">Missed failures</div>
          </div>

          {/* True Negative */}
          <div className="p-4 bg-green-100 border-2 border-green-500 rounded-xl">
            <div className="text-xs text-green-700 mb-1">True Negative</div>
            <div className="font-fredoka text-2xl font-bold text-green-700">{data?.tn || 0}</div>
            <div className="text-xs text-green-600 mt-1">Correct normal</div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4 p-4 bg-gradient-to-r from-pastel-mint to-pastel-blue rounded-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-text-secondary">Overall Accuracy</div>
            <div className="font-fredoka text-3xl font-bold text-text-primary">
              {accuracy}%
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-text-secondary">Total Predictions</div>
            <div className="font-fredoka text-2xl font-bold text-text-primary">
              {totalPredictions}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

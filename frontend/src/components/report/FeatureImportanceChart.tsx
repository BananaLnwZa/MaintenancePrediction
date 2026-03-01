'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/shared'

import { FeatureImportanceItem } from '@/interfaces/report.interfaces'

const getColor = (index: number) => {
  const colors = [
    'from-bright-yellow to-soft-orange',
    'from-soft-orange to-pastel-peach',
    'from-pastel-peach to-pastel-pink',
    'from-pastel-pink to-pastel-lavender',
    'from-pastel-lavender to-pastel-blue',
  ]
  return colors[index % colors.length]
}

interface Props {
  data?: FeatureImportanceItem[];
}

export default function FeatureImportanceChart({ data = [] }: Props) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    // Trigger animation after component mounts
    const timer = setTimeout(() => setAnimated(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Card title="🔍 Feature Importance Analysis">
      <p className="text-text-secondary mb-6">
        ปัจจัยที่มีผลต่อการทำนายการเสื่อมสภาพมากที่สุด
      </p>

      <div className="space-y-4">
        {data.map((feature, index) => (
          <div key={index} className="space-y-2">
            {/* Label and Value */}
            <div className="flex justify-between items-center">
              <span className="font-semibold text-text-primary capitalize">
                {feature.feature.replace(/_/g, ' ')}
              </span>
              <span className="font-fredoka text-lg font-bold text-text-primary">
                {feature.importance.toFixed(1)}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-6 bg-pastel-yellow rounded-full overflow-hidden shadow-inner">
              <div
                className={`
                  h-full bg-gradient-to-r ${getColor(index)}
                  rounded-full
                  flex items-center justify-end px-3
                  transition-all duration-1000 ease-out
                  ${animated ? 'opacity-100' : 'opacity-0'}
                `}
                style={{
                  width: animated ? `${feature.importance}%` : '0%',
                  transitionDelay: `${index * 100}ms`,
                }}
              >
                <span className="text-white text-xs font-bold drop-shadow">
                  {feature.importance.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-pastel-yellow to-pastel-peach rounded-xl">
        <p className="text-sm text-text-primary">
          <strong>💡 Key Insight:</strong> Tool Wear และ Torque มีผลต่อการทำนายมากที่สุด
          รวมกันคิดเป็น <strong>63.9%</strong> ของความสำคัญทั้งหมด
        </p>
      </div>
    </Card>
  )
}

'use client'

import { Card } from '@/components/shared'
import { TrendingUp, Target, CheckCircle, Award } from 'lucide-react'

import { ReportModelMetrics } from '@/interfaces/report.interfaces'

interface Props {
  data?: ReportModelMetrics | null;
}

export default function ModelMetricsGrid({ data }: Props) {
  const metrics = [
    {
      name: 'Accuracy',
      value: data?.accuracy != null ? `${data.accuracy.toFixed(1)}%` : '-',
      icon: Target,
      gradient: 'from-pastel-mint to-pastel-blue',
      description: 'Overall correctness'
    },
    {
      name: 'Precision',
      value: data?.precision != null ? `${data.precision.toFixed(1)}%` : '-',
      icon: Award,
      gradient: 'from-pastel-yellow to-pastel-peach',
      description: 'Positive prediction accuracy'
    },
    {
      name: 'Recall',
      value: data?.recall != null ? `${data.recall.toFixed(1)}%` : '-',
      icon: CheckCircle,
      gradient: 'from-pastel-pink to-pastel-lavender',
      description: 'True positive rate'
    },
    {
      name: 'F1-Score',
      value: data?.f1 != null ? `${data.f1.toFixed(1)}%` : '-',
      icon: TrendingUp,
      gradient: 'from-pastel-lavender to-pastel-mint',
      description: 'Harmonic mean of precision & recall'
    },
  ]

  return (
    <Card title="🎯 Model Performance Metrics">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon

          return (
            <div
              key={index}
              className={`
                bg-gradient-to-br ${metric.gradient}
                rounded-2xl p-6 text-center
                transition-all duration-300
                hover:-translate-y-2 hover:rotate-1 hover:shadow-medium
                cursor-pointer
              `}
            >
              {/* Icon */}
              <div className="flex justify-center mb-3">
                <Icon className="w-8 h-8 text-text-primary" />
              </div>

              {/* Metric Name */}
              <div className="font-semibold text-text-primary mb-1 text-sm">
                {metric.name}
              </div>

              {/* Value */}
              <div className="font-fredoka text-3xl font-bold text-text-primary mb-2">
                {metric.value}
              </div>

              {/* Description */}
              <div className="text-xs text-text-secondary">
                {metric.description}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

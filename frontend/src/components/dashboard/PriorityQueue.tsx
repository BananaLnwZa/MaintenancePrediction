'use client'

import { Card, AlertCard } from '@/components/shared'
import { PriorityQueue as PriorityQueueType } from '@/interfaces/dashboard.interfaces'

interface PriorityQueueProps {
  data: PriorityQueueType[]
}

export default function PriorityQueue({ data }: PriorityQueueProps) {
  if (!data || data.length === 0) {
    return (
      <Card title="🚨 Priority Queue">
        <div className="h-[280px] flex items-center justify-center text-sm text-gray-400">
          No priority alerts
        </div>
      </Card>
    )
  }

  return (
    <Card title="🚨 Priority Queue">
      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
        {data.map((item, index) => {
          const backendPriority = item.priority?.toUpperCase()

          let severity: 'critical' | 'warning' | 'normal' = 'normal'
          let priority: 'high' | 'medium' | 'low' = 'low'

          if (backendPriority === 'CRITICAL') {
            severity = 'critical'
            priority = 'high'
          } else if (backendPriority === 'HIGH') {
            severity = 'warning'
            priority = 'high'
          } else if (backendPriority === 'MEDIUM') {
            severity = 'warning'
            priority = 'medium'
          }

          return (
            <AlertCard
              key={`${item.Product_ID}-${item.priority}-${index}`}
              severity={severity}
              machine={`${item.Product_ID} (Type ${item.Type})`}
              message={`Tool Wear: ${item.Tool_wear_min} min`}
              priority={priority}
              compact
            />
          )
        })}
      </div>
    </Card>
  )
}
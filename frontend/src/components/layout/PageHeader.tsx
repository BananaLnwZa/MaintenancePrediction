'use client'

import { useState } from 'react'

interface Tab {
  label: string
  value: string
}

interface PageHeaderProps {
  title: string
  tabs?: Tab[]
  activeTab?: string
  onTabChange?: (value: string) => void
}

export default function PageHeader({
  title,
  tabs,
  activeTab,
  onTabChange
}: PageHeaderProps) {
  const [currentTab, setCurrentTab] = useState(activeTab || tabs?.[0]?.value || '')

  const handleTabClick = (value: string) => {
    setCurrentTab(value)
    onTabChange?.(value)
  }

  return (
    <div className="mb-8 pb-4 border-b-2 border-pastel-yellow">
      <h1 className="font-fredoka text-3xl font-semibold text-text-primary mb-4">
        {title}
      </h1>

      {/* Tabs */}
      {tabs && tabs.length > 0 && (
        <div className="flex gap-4">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.value

            return (
              <button
                key={tab.value}
                onClick={() => handleTabClick(tab.value)}
                className={`
                  px-4 py-2 font-semibold transition-all duration-300
                  border-b-[3px] 
                  ${isActive
                    ? 'text-text-primary border-bright-yellow'
                    : 'text-text-secondary border-transparent hover:text-text-primary hover:border-pastel-yellow'
                  }
                `}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

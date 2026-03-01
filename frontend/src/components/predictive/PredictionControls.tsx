'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, Button } from '@/components/shared'
import { Sparkles, Search, ChevronDown, X } from 'lucide-react'
import { getMachineList } from '@/services/predictive.service'
import type { MachineListItem } from '@/interfaces/predictive.interfaces'

interface PredictionControlsProps {
  onPredict: (machine: string, days: number) => void
  isLoading?: boolean
}

const timeOptions = [
  { value: 7, label: '7 Days', emoji: '📆' },
  { value: 14, label: '14 Days', emoji: '🗓️' },
  { value: 30, label: '30 Days', emoji: '📅' },
]

export default function PredictionControls({ onPredict, isLoading = false }: PredictionControlsProps) {
  const [machines, setMachines] = useState<MachineListItem[]>([])
  const [selectedMachine, setSelectedMachine] = useState('')
  const [selectedDays, setSelectedDays] = useState(7)
  const [loadingMachines, setLoadingMachines] = useState(true)

  // searchable dropdown state
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getMachineList()
      .then((list) => {
        setMachines(list)
        if (list.length > 0) setSelectedMachine(list[0].machineId)
      })
      .catch(() => { })
      .finally(() => setLoadingMachines(false))
  }, [])

  // ปิด dropdown เมื่อ click นอก
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredMachines = machines.filter((m) =>
    m.machineId.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelect = (machineId: string) => {
    setSelectedMachine(machineId)
    setIsOpen(false)
    setSearchQuery('')
  }

  const handleOpen = () => {
    if (loadingMachines) return
    setIsOpen(true)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handlePredict = () => {
    if (!selectedMachine) return
    onPredict(selectedMachine, selectedDays)
  }

  return (
    <Card title="🎯 Prediction Settings">
      <div className="space-y-6">
        {/* Searchable Machine Dropdown */}
        <div>
          <label className="block font-semibold text-text-primary mb-2">
            🏭 Select Machine
          </label>

          <div ref={dropdownRef} className="relative">
            {/* Trigger button */}
            <button
              type="button"
              onClick={handleOpen}
              disabled={loadingMachines}
              className={`
                w-full flex items-center justify-between gap-2
                px-4 py-3 rounded-xl border-2
                text-left font-semibold transition-all duration-200
                ${loadingMachines
                  ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                  : isOpen
                    ? 'bg-white border-bright-yellow shadow-md'
                    : 'bg-white border-pastel-yellow hover:border-bright-yellow'
                }
              `}
            >
              <span className={selectedMachine ? 'text-text-primary' : 'text-text-secondary'}>
                {loadingMachines
                  ? 'กำลังโหลดรายการเครื่องจักร...'
                  : selectedMachine
                    ? `Machine ${selectedMachine}`
                    : 'เลือกเครื่องจักร'
                }
              </span>
              <ChevronDown
                className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Dropdown panel */}
            {isOpen && (
              <div className="
                absolute z-50 top-full mt-2 w-full
                bg-white border-2 border-bright-yellow rounded-xl shadow-lg
                overflow-hidden
              ">
                {/* Search input */}
                <div className="p-3 border-b border-pastel-yellow flex items-center gap-2">
                  <Search className="w-4 h-4 text-text-secondary flex-shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="ค้นหารหัสเครื่องจักร..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="
                      flex-1 text-sm text-text-primary bg-transparent
                      outline-none placeholder:text-text-secondary
                    "
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')}>
                      <X className="w-4 h-4 text-text-secondary hover:text-text-primary" />
                    </button>
                  )}
                </div>

                {/* Options list */}
                <ul className="max-h-56 overflow-y-auto">
                  {filteredMachines.length > 0 ? (
                    filteredMachines.map((m) => (
                      <li key={m.machineId}>
                        <button
                          type="button"
                          onClick={() => handleSelect(m.machineId)}
                          className={`
                            w-full text-left px-4 py-2.5 text-sm
                            transition-colors duration-150
                            ${m.machineId === selectedMachine
                              ? 'bg-pastel-yellow font-bold text-text-primary'
                              : 'hover:bg-pastel-yellow/50 text-text-primary'
                            }
                          `}
                        >
                          Machine {m.machineId}
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="px-4 py-6 text-center text-sm text-text-secondary">
                      ไม่พบรหัสที่ค้นหา
                    </li>
                  )}
                </ul>

                <div className="px-3 py-2 border-t border-pastel-yellow text-xs text-text-secondary">
                  {filteredMachines.length} / {machines.length} เครื่องจักร
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-text-secondary mt-1.5">
            {loadingMachines ? '' : 'กดเพื่อเลือก หรือพิมพ์ค้นหารหัสเครื่องจักร'}
          </p>
        </div>

        {/* Time Period Selection */}
        <div>
          <label className="block font-semibold text-text-primary mb-3">
            📅 Prediction Time Period
          </label>
          <div className="grid grid-cols-3 gap-3">
            {timeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedDays(option.value)}
                className={`
                  p-4 rounded-xl font-semibold
                  transition-all duration-300 border-2
                  ${selectedDays === option.value
                    ? 'bg-gradient-to-r from-bright-yellow to-soft-orange text-white border-soft-orange shadow-medium scale-105'
                    : 'bg-white text-text-primary border-pastel-yellow hover:border-bright-yellow hover:scale-102'
                  }
                `}
              >
                <div className="text-2xl mb-1">{option.emoji}</div>
                <div className="text-sm">{option.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Current Selection Summary */}
        <div className="p-4 bg-gradient-to-r from-pastel-yellow to-pastel-peach rounded-xl">
          <div className="text-sm text-text-secondary mb-1">Current Selection:</div>
          <div className="font-semibold text-text-primary">
            {selectedMachine ? `Machine ${selectedMachine}` : '—'} • {selectedDays} Days
          </div>
        </div>

        {/* Predict Button */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handlePredict}
          isLoading={isLoading}
          disabled={!selectedMachine || loadingMachines}
          className="font-fredoka text-lg"
        >
          <Sparkles className="w-5 h-5" />
          Run Prediction
        </Button>
      </div>
    </Card>
  )
}

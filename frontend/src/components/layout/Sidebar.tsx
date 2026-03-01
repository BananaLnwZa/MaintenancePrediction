'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Brain, FileText } from 'lucide-react'

const navItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
    emoji: '📊'
  },
  {
    name: 'Predictive',
    href: '/predictive',
    icon: Brain,
    emoji: '🔮'
  },
  {
    name: 'Reports',
    href: '/report',
    icon: FileText,
    emoji: '📈'
  }
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 bg-white/98 backdrop-blur-lg shadow-[4px_0_20px_rgba(255,230,109,0.15)] border-r-[3px] border-bright-yellow flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b-2 border-pastel-yellow">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-3xl animate-bounce-slow">⚙️</span>
          <div className="font-fredoka text-xl font-semibold text-text-primary leading-tight">
            Predictive
            <br />
            Maintenance
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-8">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-6 py-3 transition-all duration-300
                    font-semibold
                    ${isActive
                      ? 'bg-gradient-to-r from-bright-yellow to-soft-orange text-white border-l-4 border-soft-orange shadow-soft relative'
                      : 'text-text-secondary hover:bg-pastel-yellow hover:text-text-primary'
                    }
                  `}
                >
                  <span className="text-xl">{item.emoji}</span>
                  <span>{item.name}</span>

                  {/* Active indicator sparkle */}
                  {isActive && (
                    <span className="absolute right-4 text-sm">✨</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer - Optional info */}
      <div className="p-6 border-t-2 border-pastel-yellow text-center">
        <div className="text-xs text-text-secondary">
          <p className="font-semibold">AI4I Dataset</p>
          <p className="mt-1">156 Machines</p>
        </div>
      </div>
    </aside>
  )
}

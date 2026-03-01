import type { Metadata } from 'next'
import { Quicksand, Fredoka } from 'next/font/google'
import Sidebar from '@/components/layout/Sidebar'
import './globals.css'

const quicksand = Quicksand({
  subsets: ['latin'],
  variable: '--font-quicksand',
  display: 'swap',
})

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Predictive Maintenance Dashboard',
  description: 'AI-powered predictive maintenance system for industrial equipment',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th" className={`${quicksand.variable} ${fredoka.variable}`}>
      <body className="font-quicksand antialiased">
        {/* Background Decorations */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-radial from-pastel-mint/30 to-transparent rounded-full animate-float" />
          <div className="absolute bottom-24 -left-12 w-72 h-72 bg-gradient-radial from-pastel-pink/30 to-transparent rounded-full animate-float-delay-1" />
          <div className="absolute top-1/2 right-1/4 w-60 h-60 bg-gradient-radial from-pastel-blue/30 to-transparent rounded-full animate-float-delay-2" />
        </div>

        {/* Main App Container */}
        <div className="flex min-h-screen relative z-10">
          {/* Sidebar Navigation */}
          <Sidebar />

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-pastel-yellow via-pastel-peach to-pastel-lavender">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}

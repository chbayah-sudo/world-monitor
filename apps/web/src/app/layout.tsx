import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'World Simulator — Live Earth Intelligence',
  description: 'A cinematic map intelligence platform. Reality mode, agent simulation, scenario modeling.',
  keywords: ['world simulator', 'map intelligence', 'agent simulation', 'geopolitics', 'data visualization'],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05050f',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="w-full h-full overflow-hidden bg-void antialiased">
        {children}
      </body>
    </html>
  )
}

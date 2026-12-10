import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ThemeProvider, ThemeScript } from 'liquid-glass-elements'
import 'liquid-glass-elements/styles.css'
import './globals.css'

export const metadata: Metadata = { title: 'Liquid Glass UI + Next.js' }

// A Server Component: ThemeProvider is a client component, and that is fine to render here.
// ThemeScript sets the appearance and glass mode on <html> before the first paint (no light
// flash on a dark system); suppressHydrationWarning because those attributes are not in the
// server markup. The same storageKey keeps the visitor's choice (see interactive.tsx).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript theme="system" glass="auto" storageKey="lg-theme" />
      </head>
      <body>
        <ThemeProvider
          accent="purple"
          theme="system"
          glass="auto"
          storageKey="lg-theme"
          style={{ minHeight: '100vh' }}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

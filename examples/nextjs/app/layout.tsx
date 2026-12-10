import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ThemeProvider } from 'liquid-glass-ui'
import 'liquid-glass-ui/styles.css'
import './globals.css'

export const metadata: Metadata = { title: 'liquid-glass-ui + Next.js' }

// A Server Component: ThemeProvider is a client component, and that is fine to render here.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider accent="purple" theme="system" glass="auto" style={{ minHeight: '100vh' }}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Suspense } from 'react'

import SiteHeader from '../components/SiteHeader'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const logoApp =
  (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '') +
  '/storage/v1/object/public/home_page/Logo/logo%20app.png'

export const metadata: Metadata = {
  title: {
    default: 'Krid',
    template: '%s · Krid',
  },
  description: 'L’app de coaching pour coachs sportifs indépendants.',
  icons: process.env.NEXT_PUBLIC_SUPABASE_URL
    ? { icon: [{ url: logoApp, type: 'image/png' }], apple: [{ url: logoApp }] }
    : undefined,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        <Suspense fallback={<div className="h-20" />}>
          <SiteHeader />
        </Suspense>
        <div className="pt-24">{children}</div>
      </body>
    </html>
  )
}

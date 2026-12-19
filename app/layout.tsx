import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import RadioProvider from './components/RadioProvider'
import GlobalRadioBar from './components/GlobalRadioBar'

const brandFont = localFont({
  src: './fonts/cinzel-latin.woff2',
  variable: '--font-brand',
  weight: '400 900',
  display: 'swap',
})

const headingFont = localFont({
  src: [
    { path: './fonts/cormorant-garamond-latin.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/cormorant-garamond-italic-latin.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-heading',
  display: 'swap',
})

const bodyFont = localFont({
  src: './fonts/plus-jakarta-sans-latin.woff2',
  variable: '--font-body',
  weight: '400 700',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:4000'),
  title: {
    default: 'Bottle — Catch a Story, Set It Free',
    template: '%s | Bottle',
  },
  description:
    'An atmospheric global ocean of anonymous stories, poems, confessions, and free indie music & short films. Cast across live waters, tune into Bottle Radio, and vote in the Top 10 Weekly Indie Creative Fest.',
  keywords: ['message in a bottle', 'anonymous stories', 'indie music radio', 'short film fest', 'creative community'],
  icons: {
    icon: '/images/bottle-logo.png',
    apple: '/images/bottle-logo.png',
  },
  openGraph: {
    title: 'Bottle — Catch a Story, Set It Free',
    description:
      'Cast a bottle across open waters, listen to 100% free Indie Radio, and vote for independent artists in the Top 10 Weekly Billboard.',
    type: 'website',
    siteName: 'Bottle',
    images: [{ url: '/images/bottle-logo.png', width: 512, height: 512, alt: 'Bottle — Anonymous Ocean Letters' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bottle — Catch a Story, Set It Free',
    description:
      'Anonymous ocean letters + 100% free global Weekly Indie Music & Short Film Fest.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${brandFont.variable} ${headingFont.variable} ${bodyFont.variable}`}>
      <body>
        <RadioProvider>
          <div style={{ position: 'relative', zIndex: 1, minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
            <GlobalRadioBar />
            {children}
          </div>
        </RadioProvider>
      </body>
    </html>
  )
}
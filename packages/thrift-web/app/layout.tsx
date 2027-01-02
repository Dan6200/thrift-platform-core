// cspell:ignore Resizer
'use strict'
import { Analytics } from '@vercel/analytics/react'
import { Resizer } from '@/components/handle-resize'
import { Nav } from '@/components/nav'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'
import Providers from './providers'
import localFont from 'next/font/local'

export const metadata = {
  title: 'Thrift e-commerce Platform',
  description:
    'Thrift is a modern e-commerce platform designed for seamless buying and selling of products. Discover a wide range of items or easily list your own for sale.',
}

const font = localFont({ src: '../public/fonts/lato.woff2' })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${font.className} bg-background text-foreground`}>
        <Providers>
          <Resizer>
            <a
              href="#storefront-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:font-semibold"
            >
              Skip to content
            </a>
            <Nav />
            <div id="storefront-content" tabIndex={-1}>
              {children}
            </div>
          </Resizer>
          <Toaster />
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}

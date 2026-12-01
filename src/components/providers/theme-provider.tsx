'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

// React 19 / Next.js 16 emite una advertencia de consola en desarrollo para el script inline de next-themes
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const originalError = console.error
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('Encountered a script tag')) {
      return
    }
    originalError.apply(console, args)
  }
}

export function ThemeProvider({children, ...props}: ThemeProviderProps & { children: React.ReactNode }) {
  return (
     <NextThemesProvider {...props}>{children}</NextThemesProvider>
  )
}


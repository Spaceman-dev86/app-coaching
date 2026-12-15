'use client'

import { useLayoutEffect } from 'react'

import type { ClientThemeMode } from '../../lib/coach/clientBrandTheme'

/**
 * L’app client et le showroom suivent l’apparence « Mon app »,
 * pas le mode Black / White du coach (localStorage sur <html>).
 */
export function PortalDocumentTheme({ theme }: { theme: ClientThemeMode }) {
  useLayoutEffect(() => {
    const html = document.documentElement
    const previous = html.dataset.theme
    html.dataset.theme = theme
    return () => {
      html.dataset.theme = previous === 'light' || previous === 'dark' ? previous : 'dark'
    }
  }, [theme])

  return null
}

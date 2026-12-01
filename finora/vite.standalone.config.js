/**
 * Tek dosyalık sürüm: tüm JS ve CSS tek bir HTML içine gömülür.
 * Çıktı (standalone/FINORA.html) sunucu gerektirmeden çift tıklanarak açılabilir.
 */
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'

const favicon = 'data:image/svg+xml;base64,' + readFileSync('public/favicon.svg').toString('base64')

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      name: 'inline-favicon',
      transformIndexHtml: (html) => html.replace('href="/favicon.svg"', `href="${favicon}"`),
    },
  ],
  publicDir: false,
  build: { outDir: 'standalone', emptyOutDir: true },
})

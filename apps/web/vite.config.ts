import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: 'script-defer',
      manifest: {
        id: '/',
        name: 'Parcela',
        short_name: 'Parcela',
        description: 'Ahorro por metas con una parcela que crece.',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#101713',
        theme_color: '#101713',
        icons: [
          { src: '/icons/parcela-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/parcela-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,woff2,bin,json,jpg}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
})

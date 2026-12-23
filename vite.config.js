
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const base = '/stopwatch/'

export default defineConfig({
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['.ngrok-free.app'],
  },

  base,

  plugins: [
    vue(),
    tailwindcss(),

    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'Stopwatch',
        short_name: 'Stopwatch',
        description: 'Digital Stopwatch',

        theme_color: '#D7FF45',
        background_color: '#101820',

        display: 'standalone',
        orientation: 'portrait',

        start_url: base,
        scope: base,

        icons: [
          {
            src: `${base}pwa-192x192.png`,
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: `${base}pwa-512x512.png`,
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})

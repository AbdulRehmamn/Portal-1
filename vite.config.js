import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'SMS Admin Portal',
        short_name: 'SMS Portal',
        description: 'Business SMS & Text Messaging Administration Portal',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        theme_color: '#2563EB',
        background_color: '#FFFFFF',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
      },
      devOptions: {
        enabled: true
      }
    })
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/api-rapid-telnyx': {
        target: 'https://telnyxstefan-skliarovv1.p.rapidapi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-rapid-telnyx/, '')
      },
      '/api-virtual-number': {
        target: 'https://virtual-number.p.rapidapi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-virtual-number/, '')
      }
    }
  }
});

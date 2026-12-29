import tailwindcss from "@tailwindcss/vite";
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxtjs/supabase', '@vite-pwa/nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  vite: {
    plugins: [tailwindcss() as any],
  },
  css: ['~/assets/css/main.css'],
  imports: {
    dirs: ['services'],
  },
  app: {
    head: {
      link: [
        {
          rel: 'apple-touch-icon',
          href: 'icons/apple-touch-icon.png',
        },
      ],
      meta: [
        {
          name: 'theme-color',
          content: '#dc2626',
        },
      ],
    },
  },
  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/',
      include: undefined,
      exclude: [],
      saveRedirectToCookie: false,
      redirectOnSignOut: false,
    }
  },
  pwa: {
    client: {
      installPrompt: true,
    },
    registerType: 'autoUpdate',
    manifest: {
      name: 'Hitek Payment Manager',
      short_name: 'Hitek Payments',
      description: 'Manage service records, payments and reminders.',
      theme_color: '#dc2626',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      icons: [
        {
          src: 'icons/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: 'icons/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
      screenshots: [
        {
          src: '/screenshots/pwa-desktop.png',
          sizes: '1280x604',
          type: 'image/png',
          form_factor: 'wide',
          label: 'Hitek Payment Manager desktop dashboard',
        },
        {
          src: '/screenshots/pwa-mobile.png',
          sizes: '299x585',
          type: 'image/png',
          label: 'Hitek Payment Manager mobile dashboard',
        },
      ],
    },
    generateSW: {
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkOnly',
          options: {
            precacheFallback: {
              fallbackURL: '/offline.html',
            },
          },
        },
        {
          urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
          handler: 'NetworkOnly',
          options: {
            cacheName: 'supabase-api',
          },
        },
      ],
    },
  },
})

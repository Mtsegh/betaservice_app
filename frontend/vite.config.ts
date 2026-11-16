import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      // The browser only talks to this origin; Vite forwards /api to Django.
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        // No rewrite: your Django routes already start with /api
      },
    },
  },
})

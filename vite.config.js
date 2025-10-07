import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'       // handles React JSX + fast refresh
import tailwindcss from '@tailwindcss/vite'   // handles Tailwind + PostCSS + autoprefixer

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Build outputs to dist/ — upload dist/ contents to the Plesk httpdocs/ root.
// Relative base so the build works whether served from the domain root or a subfolder.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    target: 'es2020',
  },
})

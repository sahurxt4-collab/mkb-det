// Single self-contained HTML (scripts, styles and fonts inlined) that opens by double-click.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  base: './',
  build: { outDir: 'standalone', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 10_000 },
})

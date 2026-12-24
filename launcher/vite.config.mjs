import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Set VODKA_CLASSIC_ONLY=1 before pnpm build (or pnpm tauri build) to
// omit the optional video, music, font and artwork from the installer.
const classicOnly = process.env.VODKA_CLASSIC_ONLY === '1'

export default defineConfig({
  define: { 'import.meta.env.VODKA_CLASSIC_ONLY': classicOnly },
  build: { copyPublicDir: !classicOnly },
  plugins: classicOnly ? [{
    name: 'classic-public-assets',
    apply: 'build',
    writeBundle({ dir }) {
      const media = resolve('public/afterglow')
      cpSync(resolve('public'), dir, { recursive: true, filter: source => source !== media })
    },
  }] : [],
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const root = fileURLToPath(new URL('.', import.meta.url))
const heroVideoVersion = createHash('sha256')
  .update(readFileSync(resolve(root, 'public/videos/hero.mp4')))
  .digest('hex')
  .slice(0, 12)

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  define: {
    'import.meta.env.HERO_VIDEO_URL': JSON.stringify(`/videos/hero.mp4?v=${heroVideoVersion}`),
  },
  build: {
    manifest: !isSsrBuild,
    rolldownOptions: isSsrBuild ? {} : {
      input: {
        main: resolve(root, 'index.html'),
        solutions: resolve(root, 'solucoes.html'),
        privacy: resolve(root, 'politica-de-privacidade.html'),
        terms: resolve(root, 'termos-de-uso.html'),
        cookies: resolve(root, 'politica-de-cookies.html'),
      },
    },
  },
}))

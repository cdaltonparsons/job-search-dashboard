import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Vite copies everything in public/ into dist/, including the gitignored
 * public/private/ folder of real data. This deletes it from the build output
 * so a dist/ folder is always safe to deploy.
 */
function excludePrivateData(): Plugin {
  let outDir = 'dist'
  return {
    name: 'exclude-private-data',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      rmSync(resolve(outDir, 'private'), { recursive: true, force: true })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), excludePrivateData()],
})

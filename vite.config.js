import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  plugins: [react(), {
    name: 'static-404',
    enforce: 'post',
    writeBundle({ dir }) {
      copyFileSync(join(dir, 'index.html'), join(dir, '404.html'))
    },
  }],
  build: {
    rolldownOptions: {
      output: {
        // Keep the large, cacheable WebGL libraries behind the lazy hero.
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\/build\/three\.core\.js/ },
            { name: 'three-renderer', test: /three\/build\/three\.module\.js/ },
          ],
        },
      },
    },
  },
})

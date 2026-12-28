import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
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

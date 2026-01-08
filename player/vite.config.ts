import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@strudel/webaudio', 'superdough', 'supradough'],
  },
  server: {
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
    },
    fs: {
      // Allow serving files from node_modules for worklet files
      allow: ['..'],
    },
  },
  // Ensure worklet files are handled correctly in the build
  assetsInclude: ['**/*.worklet.js', '**/*.processor.js'],
  build: {
    rollupOptions: {
      output: {
        // Ensure worklet files are handled correctly
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.js') && assetInfo.name.includes('worklet')) {
            return 'assets/[name][extname]'
          }
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})

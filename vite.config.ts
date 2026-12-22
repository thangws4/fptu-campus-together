import { defineConfig } from 'vite'

export default defineConfig({
  build: { rollupOptions: { output: { manualChunks(id) {
    if (id.includes('/node_modules/three/')) return id.includes('/three.core.') ? 'three-core' : 'three-renderer'
  } } } },
  server: { proxy: { '/play': { target: 'ws://127.0.0.1:8787', ws: true } } },
  // Preview is reached only through a public tunnel whose hostname changes per run.
  preview: { allowedHosts: true, proxy: { '/play': { target: 'ws://127.0.0.1:8787', ws: true } } },
})

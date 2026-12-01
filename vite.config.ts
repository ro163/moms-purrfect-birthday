import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { templateCompilerOptions } from '@tresjs/core'

export default defineConfig({
  plugins: [vue({ ...templateCompilerOptions })],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // بنقسّم المكتبات التقيلة لملفات منفصلة (تحميل أسرع وكاش أحسن)
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('three')) return 'three'
          if (id.includes('@tresjs')) return 'tres'
          if (id.includes('gsap') || id.includes('howler')) return 'fx'
          return 'vendor'
        },
      },
    },
  },
})
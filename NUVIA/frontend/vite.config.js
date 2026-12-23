
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],

  server: {
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      }
    }
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return

          if (
            id.includes('/ant-design-vue/') ||
            id.includes('\\ant-design-vue\\') ||
            id.includes('/@ant-design/') ||
            id.includes('\\@ant-design\\')
          ) {
            return 'antd'
          }

          if (
            id.includes('/@vue/') ||
            id.includes('\\@vue\\') ||
            id.includes('/vue/') ||
            id.includes('\\vue\\') ||
            id.includes('/vue-router/') ||
            id.includes('\\vue-router\\')
          ) {
            return 'vue-vendor'
          }

          if (
            id.includes('/pinia/') ||
            id.includes('\\pinia\\')
          ) {
            return 'pinia'
          }

          if (
            id.includes('/axios/') ||
            id.includes('\\axios\\')
          ) {
            return 'axios'
          }
        }
      }
    }
  }
})

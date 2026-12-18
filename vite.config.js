import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: './', // 相對路徑，GitHub Pages 子目錄也能直接開
  plugins: [vue()],
})

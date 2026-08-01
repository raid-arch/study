import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './', // GitHub Pages のプロジェクトページ配下でも動くよう相対パスにする
  plugins: [react()],
})

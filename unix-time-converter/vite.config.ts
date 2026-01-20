import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/unix-time-converter/', // 重要: ここをリポジトリ名と一致させる
})

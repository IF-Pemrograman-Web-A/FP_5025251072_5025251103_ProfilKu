import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Nama folder repo di htdocs XAMPP. Ganti kalau nama foldermu berbeda.
const REPO_DI_HTDOCS = '/FP_5025251072_5025251103_ProfilKu'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Request React ke /api/... diteruskan ke PHP di XAMPP,
      // jadi browser menganggap satu alamat dan tidak kena CORS.
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => REPO_DI_HTDOCS + '/backend' + path,
      },
        '/uploads': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => REPO_DI_HTDOCS + '/backend' + path,
      },
    },
  },
})

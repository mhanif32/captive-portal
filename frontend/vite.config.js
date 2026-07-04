import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // FIXED: Correct official package name

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, 
    port: 5173,
    // HMR configuration for Cloudflare Tunnel
    hmr: {
      host: 'dash.24food.pk',
      protocol: 'wss',
      clientPort: 443
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000', 
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
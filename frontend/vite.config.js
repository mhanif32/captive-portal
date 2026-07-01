import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite service configuration for Huawei AC6508 Captive Portal Dashboard
export default defineConfig({
  plugins: [react()],
  server: {
    // Whitelisting the domain to bypass Host Header security verification
    allowedHosts: [
      'dash.24food.pk'
    ],
    // Binds the server to all network interfaces for external access
    host: true
  }
})
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { calendarApi } from './calendar-api.ts'

export default defineConfig({
  server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/*.sqlite*']}},
  plugins: [react(), {
    name:'salon-calendar',
    configureServer(server){server.middlewares.use(calendarApi())},
    configurePreviewServer(server){server.middlewares.use(calendarApi())},
  }],
})


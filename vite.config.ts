import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const PROGRESS_FILE = path.resolve(__dirname, 'data/progress.json')

function progressFilePlugin(): Plugin {
  return {
    name: 'aptitude-progress-file',
    configureServer(server) {
      server.middlewares.use('/api/progress', (req, res) => {
        res.setHeader('Content-Type', 'application/json')

        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(PROGRESS_FILE)) {
              res.statusCode = 200
              res.end('null')
              return
            }
            const raw = fs.readFileSync(PROGRESS_FILE, 'utf-8')
            res.statusCode = 200
            res.end(raw)
          } catch {
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'Failed to read progress file' }))
          }
          return
        }

        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk) => {
            body += String(chunk)
          })
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body)
              fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
              fs.writeFileSync(PROGRESS_FILE, JSON.stringify(parsed, null, 2) + '\n', 'utf-8')
              res.statusCode = 200
              res.end(JSON.stringify({ ok: true }))
            } catch {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid JSON payload' }))
            }
          })
          return
        }

        res.statusCode = 405
        res.end(JSON.stringify({ error: 'Method not allowed' }))
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), progressFilePlugin()],
})

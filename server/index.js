import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import passport from './middleware/auth.js'
import { initializePassport, createInitialAdmin } from './middleware/auth.js'
import dockerRoutes from './routes/docker.js'
import authRoutes from './routes/auth.js'
import serverRoutes from './routes/servers.js'
import './database/db.js' // Initialize database

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001
const isProduction = process.env.NODE_ENV === 'production'

// Session configuration
const sessionSecret = process.env.SESSION_SECRET || 'homelab-manager-secret-key-change-me'
const sessionConfig = {
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}

// If in production with HTTPS, set secure cookies
if (isProduction && process.env.HTTPS_ENABLED === 'true') {
  sessionConfig.cookie.secure = true
}

app.use(session(sessionConfig))

// Initialize Passport
initializePassport(app)

// CORS configuration - allow credentials for auth
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/servers', serverRoutes)
app.use('/api/docker', dockerRoutes)

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Serve static files in production
if (isProduction) {
  const distPath = path.join(__dirname, '..', 'dist')
  app.use(express.static(distPath))

  // Handle client-side routing - serve index.html for all non-API routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// Create initial admin user if configured
const initialAdminUser = process.env.INITIAL_ADMIN_USER
const initialAdminPass = process.env.INITIAL_ADMIN_PASSWORD

if (initialAdminUser && initialAdminPass) {
  createInitialAdmin(initialAdminUser, initialAdminPass)
} else if (!isProduction) {
  // For development, create a default admin if none exists
  createInitialAdmin('admin', 'admin123')
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  if (isProduction) {
    console.log('Running in PRODUCTION mode - serving static frontend')
  } else {
    console.log('Running in DEVELOPMENT mode - frontend at http://localhost:5173')
    console.log('Default admin credentials: admin/admin123')
  }
})

export default app

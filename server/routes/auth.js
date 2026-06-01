import express from 'express'
import passport from 'passport'
import bcrypt from 'bcryptjs'
import { createUser, getUserByUsername } from '../database/db.js'
import { ensureAuthenticated } from '../middleware/auth.js'

const router = express.Router()

// Login
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return res.status(500).json({ error: 'Authentication error' })
    }
    if (!user) {
      return res.status(401).json({ error: info.message || 'Login failed' })
    }
    
    req.logIn(user, (err) => {
      if (err) {
        return res.status(500).json({ error: 'Session error' })
      }
      return res.json({ 
        success: true, 
        user: { id: user.id, username: user.username } 
      })
    })
  })(req, res, next)
})

// Logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout error' })
    }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Session destruction error' })
      }
      res.clearCookie('connect.sid')
      res.json({ success: true })
    })
  })
})

// Check auth status
router.get('/status', (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ 
      authenticated: true, 
      user: { id: req.user.id, username: req.user.username } 
    })
  } else {
    res.json({ authenticated: false })
  }
})

// Register (admin only for now - can create initial user)
router.post('/register', ensureAuthenticated, async (req, res) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' })
    }
    
    const existing = getUserByUsername.get(username)
    if (existing) {
      return res.status(400).json({ error: 'Username already exists' })
    }
    
    const hashedPassword = await bcrypt.hash(password, 10)
    createUser.run(username, hashedPassword)
    
    res.json({ success: true, message: 'User created' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Change password
router.post('/change-password', ensureAuthenticated, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password required' })
    }
    
    const user = req.user
    const isMatch = await bcrypt.compare(currentPassword, user.password)
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    // Update password in database
    const updateUser = (await import('../database/db.js')).default.prepare(`
      UPDATE users SET password = ? WHERE id = ?
    `)
    updateUser.run(hashedPassword, user.id)
    
    res.json({ success: true, message: 'Password changed' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router

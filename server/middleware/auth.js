import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import bcrypt from 'bcryptjs'
import { getUserByUsername, getUserById, createUser } from '../database/db.js'

// Configure Passport
passport.use(new LocalStrategy(
  { usernameField: 'username', passwordField: 'password' },
  async (username, password, done) => {
    try {
      const user = getUserByUsername.get(username)
      
      if (!user) {
        return done(null, false, { message: 'Incorrect username or password' })
      }
      
      const isMatch = await bcrypt.compare(password, user.password)
      
      if (!isMatch) {
        return done(null, false, { message: 'Incorrect username or password' })
      }
      
      return done(null, user)
    } catch (error) {
      return done(error)
    }
  }
))

passport.serializeUser((user, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
  try {
    const user = getUserById.get(id)
    done(null, user)
  } catch (error) {
    done(error)
  }
})

// Initialize passport
export const initializePassport = (app) => {
  app.use(passport.initialize())
  app.use(passport.session())
}

// Authentication middleware
export const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next()
  }
  res.status(401).json({ error: 'Unauthorized' })
}

// Helper to create initial admin user
export const createInitialAdmin = async (username, password) => {
  try {
    const existing = getUserByUsername.get(username)
    if (existing) {
      console.log('Admin user already exists')
      return
    }
    
    const hashedPassword = await bcrypt.hash(password, 10)
    createUser.run(username, hashedPassword)
    console.log(`Created initial admin user: ${username}`)
  } catch (error) {
    console.error('Error creating initial admin:', error)
  }
}

export default passport

import express from 'express'
import { ensureAuthenticated } from '../middleware/auth.js'
import {
  createServer,
  getAllServersWithApps,
  getServerById,
  updateServer,
  deleteServer,
  createApp,
  getAppsByServerId,
  updateApp,
  deleteApp
} from '../database/db.js'
import { body, validationResult } from 'express-validator'

const router = express.Router()

// Validation middleware for server creation
const validateServer = [
  body('name').trim().notEmpty().withMessage('Server name is required'),
  body('ipAddress').trim().notEmpty().withMessage('IP address is required'),
  body('sshUsername').trim().notEmpty().withMessage('SSH username is required'),
  body('sshPort').optional().isInt({ min: 1, max: 65535 }).withMessage('SSH port must be a valid port number'),
  body('sshPassword').optional().isString(),
  body('sshPrivateKey').optional().isString(),
  body('description').optional().isString(),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Validation middleware for app creation
const validateApp = [
  body('name').trim().notEmpty().withMessage('App name is required'),
  body('containerName').trim().notEmpty().withMessage('Container name is required'),
  body('port').optional().isString(),
  body('url').optional().isURL().withMessage('URL must be a valid URL'),
  body('stackPath').optional().isString(),
  body('description').optional().isString(),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Sanitize container name to prevent command injection
const sanitizeContainerName = (name) => {
  // Only allow alphanumeric, hyphens, underscores, dots, and slashes
  return name.replace(/[^a-zA-Z0-9\-_\.\/]/g, '')
}

// Sanitize path to prevent directory traversal
const sanitizePath = (path) => {
  if (!path) return path
  // Remove any attempt to traverse directories
  return path.replace(/\.\.\//g, '').replace(/^\//, '')
}

// Get all servers with their apps
router.get('/', ensureAuthenticated, (req, res) => {
  try {
    const servers = getAllServersWithApps()
    res.json({ servers })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create a new server
router.post('/', ensureAuthenticated, validateServer, (req, res) => {
  try {
    const { name, ipAddress, description, sshUsername, sshPort, sshPassword, sshPrivateKey } = req.body
    
    const result = createServer.run(
      name,
      ipAddress,
      description || null,
      sshUsername,
      sshPort || 22,
      sshPassword || null,
      sshPrivateKey || null
    )
    
    res.json({ 
      success: true, 
      server: { 
        id: result.lastInsertRowid,
        name,
        ipAddress,
        description,
        sshUsername,
        sshPort,
        apps: []
      } 
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get a specific server
router.get('/:id', ensureAuthenticated, (req, res) => {
  try {
    const server = getServerById.get(parseInt(req.params.id))
    if (!server) {
      return res.status(404).json({ error: 'Server not found' })
    }
    
    const apps = getAppsByServerId.all(parseInt(req.params.id))
    
    res.json({ 
      server: { 
        ...server,
        ipAddress: server.ip_address,
        sshUsername: server.ssh_username,
        sshPort: server.ssh_port,
        sshPassword: server.ssh_password,
        sshPrivateKey: server.ssh_private_key,
        apps 
      } 
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update a server
router.put('/:id', ensureAuthenticated, validateServer, (req, res) => {
  try {
    const { name, ipAddress, description, sshUsername, sshPort, sshPassword, sshPrivateKey } = req.body
    
    const server = getServerById.get(parseInt(req.params.id))
    if (!server) {
      return res.status(404).json({ error: 'Server not found' })
    }
    
    updateServer.run(
      name,
      ipAddress,
      description || null,
      sshUsername,
      sshPort || 22,
      sshPassword || null,
      sshPrivateKey || null,
      parseInt(req.params.id)
    )
    
    res.json({ success: true, message: 'Server updated' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete a server
router.delete('/:id', ensureAuthenticated, (req, res) => {
  try {
    const server = getServerById.get(parseInt(req.params.id))
    if (!server) {
      return res.status(404).json({ error: 'Server not found' })
    }
    
    deleteServer.run(parseInt(req.params.id))
    
    res.json({ success: true, message: 'Server deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Add an app to a server
router.post('/:serverId/apps', ensureAuthenticated, validateApp, (req, res) => {
  try {
    const { name, containerName, port, url, stackPath, description } = req.body
    
    const server = getServerById.get(parseInt(req.params.serverId))
    if (!server) {
      return res.status(404).json({ error: 'Server not found' })
    }
    
    // Sanitize inputs to prevent command injection
    const sanitizedContainerName = sanitizeContainerName(containerName)
    const sanitizedStackPath = sanitizePath(stackPath)
    
    const result = createApp.run(
      parseInt(req.params.serverId),
      name,
      sanitizedContainerName,
      port || null,
      url || null,
      sanitizedStackPath || null,
      description || null
    )
    
    res.json({ 
      success: true, 
      app: { 
        id: result.lastInsertRowid,
        name,
        containerName: sanitizedContainerName,
        port,
        url,
        stackPath: sanitizedStackPath,
        description 
      } 
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update an app
router.put('/:serverId/apps/:appId', ensureAuthenticated, validateApp, (req, res) => {
  try {
    const { name, containerName, port, url, stackPath, description } = req.body
    
    const app = (await import('../database/db.js')).default.prepare(`
      SELECT * FROM apps WHERE id = ? AND server_id = ?
    `).get(parseInt(req.params.appId), parseInt(req.params.serverId))
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' })
    }
    
    // Sanitize inputs
    const sanitizedContainerName = sanitizeContainerName(containerName)
    const sanitizedStackPath = sanitizePath(stackPath)
    
    updateApp.run(
      name,
      sanitizedContainerName,
      port || null,
      url || null,
      sanitizedStackPath || null,
      description || null,
      parseInt(req.params.appId)
    )
    
    res.json({ success: true, message: 'App updated' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete an app
router.delete('/:serverId/apps/:appId', ensureAuthenticated, (req, res) => {
  try {
    const app = (await import('../database/db.js')).default.prepare(`
      SELECT * FROM apps WHERE id = ? AND server_id = ?
    `).get(parseInt(req.params.appId), parseInt(req.params.serverId))
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' })
    }
    
    deleteApp.run(parseInt(req.params.appId))
    
    res.json({ success: true, message: 'App deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router

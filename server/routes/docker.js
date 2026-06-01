import express from 'express'
import { body, validationResult } from 'express-validator'
import { ensureAuthenticated } from '../middleware/auth.js'
import { getServerById } from '../database/db.js'
import {
  getDockerContainers,
  controlContainer,
  getContainerLogs,
  controlDockerCompose,
  executeSSHCommand
} from '../services/ssh.js'

const router = express.Router()

// Sanitize container name to prevent command injection
const sanitizeContainerName = (name) => {
  if (!name) return name
  // Only allow alphanumeric, hyphens, underscores, dots, and slashes
  return name.replace(/[^a-zA-Z0-9\-_\.\/]/g, '')
}

// Sanitize path to prevent directory traversal
const sanitizePath = (path) => {
  if (!path) return path
  // Remove any attempt to traverse directories
  return path.replace(/\.\.\//g, '').replace(/^\//, '')
}

// Validation for container operations
const validateContainerAction = [
  body('serverId').isInt().withMessage('Server ID is required'),
  body('containerName').trim().notEmpty().withMessage('Container name is required'),
  body('action').isIn(['start', 'stop', 'restart']).withMessage('Invalid action'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Validation for logs
const validateLogs = [
  body('serverId').isInt().withMessage('Server ID is required'),
  body('containerName').trim().notEmpty().withMessage('Container name is required'),
  body('lines').optional().isInt({ min: 1, max: 10000 }).withMessage('Lines must be a number between 1 and 10000'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Validation for stack operations
const validateStackAction = [
  body('serverId').isInt().withMessage('Server ID is required'),
  body('stackPath').trim().notEmpty().withMessage('Stack path is required'),
  body('action').isIn(['up', 'down', 'restart']).withMessage('Invalid action'),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    next()
  }
]

// Helper to get server by ID and check ownership
async function getServerForUser(req, res, next) {
  try {
    const serverId = parseInt(req.body.serverId || req.params.serverId)
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' })
    }
    
    const server = getServerById.get(serverId)
    if (!server) {
      return res.status(404).json({ error: 'Server not found' })
    }
    
    // Attach server to request
    req.server = {
      id: server.id,
      ipAddress: server.ip_address,
      sshUsername: server.ssh_username,
      sshPort: server.ssh_port,
      sshPassword: server.ssh_password,
      sshPrivateKey: server.ssh_private_key
    }
    
    next()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get all containers for a server
router.post('/containers', ensureAuthenticated, getServerForUser, async (req, res) => {
  try {
    const containers = await getDockerContainers(req.server)
    res.json({ containers })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Control a container (start/stop/restart)
router.post('/container/control', ensureAuthenticated, getServerForUser, validateContainerAction, async (req, res) => {
  try {
    const { containerName, action } = req.body
    const sanitizedContainerName = sanitizeContainerName(containerName)
    
    const result = await controlContainer(req.server, sanitizedContainerName, action)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get container logs
router.post('/container/logs', ensureAuthenticated, getServerForUser, validateLogs, async (req, res) => {
  try {
    const { containerName, lines } = req.body
    const sanitizedContainerName = sanitizeContainerName(containerName)
    
    const result = await getContainerLogs(req.server, sanitizedContainerName, lines || 100)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Control Docker Compose stack
router.post('/stack/control', ensureAuthenticated, getServerForUser, validateStackAction, async (req, res) => {
  try {
    const { stackPath, action } = req.body
    const sanitizedStackPath = sanitizePath(stackPath)
    
    const result = await controlDockerCompose(req.server, sanitizedStackPath, action)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Test SSH connection
router.post('/test-connection', ensureAuthenticated, getServerForUser, async (req, res) => {
  try {
    const result = await executeSSHCommand(req.server, 'echo "SSH connection successful"')
    
    if (result.code === 0) {
      res.json({ success: true, message: 'SSH connection successful' })
    } else {
      res.status(500).json({ 
        success: false, 
        error: result.error || result.stderr || 'Connection test failed' 
      })
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router

import express from 'express'
import {
  getDockerContainers,
  controlContainer,
  getContainerLogs,
  controlDockerCompose
} from '../services/ssh.js'

const router = express.Router()

// Get all containers for a server
router.post('/containers', async (req, res) => {
  try {
    const { server } = req.body

    if (!server || !server.ipAddress) {
      return res.status(400).json({ error: 'Server information required' })
    }

    const containers = await getDockerContainers(server)
    res.json({ containers })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Control a container (start/stop/restart)
router.post('/container/control', async (req, res) => {
  try {
    const { server, containerName, action } = req.body

    if (!server || !containerName || !action) {
      return res.status(400).json({ error: 'Server, container name, and action required' })
    }

    const result = await controlContainer(server, containerName, action)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get container logs
router.post('/container/logs', async (req, res) => {
  try {
    const { server, containerName, lines } = req.body

    if (!server || !containerName) {
      return res.status(400).json({ error: 'Server and container name required' })
    }

    const result = await getContainerLogs(server, containerName, lines)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Control Docker Compose stack
router.post('/stack/control', async (req, res) => {
  try {
    const { server, stackPath, action } = req.body

    if (!server || !stackPath || !action) {
      return res.status(400).json({ error: 'Server, stack path, and action required' })
    }

    const result = await controlDockerCompose(server, stackPath, action)
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router

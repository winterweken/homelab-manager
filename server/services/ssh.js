import { Client } from 'ssh2'

// Enhanced error messages for common SSH/Docker issues
const SSH_ERROR_MESSAGES = {
  'ECONNREFUSED': 'Connection refused. Check if the server is running and the IP/port are correct.',
  'ETIMEDOUT': 'Connection timed out. The server may be offline or unreachable.',
  'ENOTFOUND': 'Host not found. Check the IP address or hostname.',
  'All configured authentication methods failed': 'Authentication failed. Check SSH username, password, or private key.',
  'Permission denied': 'Permission denied. Check SSH credentials or server permissions.',
  'No such file or directory': 'Docker may not be installed on the server.',
  'docker: command not found': 'Docker is not installed on the server.',
  'no such container': 'Container does not exist. Check the container name.',
  'no such image': 'Docker image not found.',
  'is not running': 'Container is not running.',
  'is already running': 'Container is already running.',
}

// Get user-friendly error message
function getFriendlyError(errorMessage) {
  for (const [key, message] of Object.entries(SSH_ERROR_MESSAGES)) {
    if (errorMessage.includes(key)) {
      return message
    }
  }
  return errorMessage || 'An unknown error occurred'
}

export async function executeSSHCommand(server, command) {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    let connectionError = null

    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) {
          conn.end()
          const friendlyError = getFriendlyError(err.message)
          return reject(new Error(friendlyError))
        }

        let stdout = ''
        let stderr = ''

        stream.on('close', (code, signal) => {
          conn.end()
          // If there was stderr but no stdout, use stderr as the result
          if (code !== 0 && stderr) {
            const friendlyError = getFriendlyError(stderr)
            resolve({ stdout, stderr, code, error: friendlyError })
          } else {
            resolve({ stdout, stderr, code })
          }
        })

        stream.on('data', (data) => {
          stdout += data.toString()
        })

        stream.stderr.on('data', (data) => {
          stderr += data.toString()
        })
      })
    })

    conn.on('error', (err) => {
      const friendlyError = getFriendlyError(err.message)
      reject(new Error(friendlyError))
    })

    conn.on('end', () => {
      // Connection closed
    })

    conn.on('timeout', () => {
      conn.end()
      reject(new Error('Connection timed out. The server may be offline or unreachable.'))
    })

    // Connect with the server credentials
    const connectOptions = {
      host: server.ipAddress,
      port: server.sshPort || 22,
      username: server.sshUsername,
      readyTimeout: 10000, // 10 second timeout
      keepaliveInterval: 5000,
    }

    // Support both password and private key authentication
    if (server.sshPrivateKey) {
      connectOptions.privateKey = Buffer.from(server.sshPrivateKey)
    } else if (server.sshPassword) {
      connectOptions.password = server.sshPassword
    }

    conn.connect(connectOptions)
  })
}

export async function getDockerContainers(server) {
  try {
    const result = await executeSSHCommand(
      server,
      'docker ps -a --format "{{.ID}}|{{.Names}}|{{.Status}}|{{.Ports}}"'
    )

    if (result.code !== 0) {
      throw new Error(result.stderr || 'Failed to get containers')
    }

    const containers = result.stdout
      .trim()
      .split('\n')
      .filter(line => line)
      .map(line => {
        const [id, name, status, ports] = line.split('|')
        return {
          id,
          name,
          status,
          ports,
          isRunning: status.toLowerCase().includes('up')
        }
      })

    return containers
  } catch (error) {
    console.error('Error getting Docker containers:', error)
    throw error
  }
}

export async function controlContainer(server, containerName, action) {
  const validActions = ['start', 'stop', 'restart']
  if (!validActions.includes(action)) {
    throw new Error(`Invalid action: ${action}`)
  }

  try {
    const result = await executeSSHCommand(
      server,
      `docker ${action} ${containerName}`
    )

    if (result.code !== 0) {
      throw new Error(result.stderr || `Failed to ${action} container`)
    }

    return { success: true, message: `Container ${action}ed successfully` }
  } catch (error) {
    console.error(`Error ${action}ing container:`, error)
    throw error
  }
}

export async function getContainerLogs(server, containerName, lines = 100) {
  try {
    const result = await executeSSHCommand(
      server,
      `docker logs --tail ${lines} ${containerName} 2>&1`
    )

    return {
      logs: result.stdout || result.stderr,
      success: result.code === 0
    }
  } catch (error) {
    console.error('Error getting container logs:', error)
    throw error
  }
}

export async function controlDockerCompose(server, stackPath, action) {
  const validActions = ['up', 'down', 'restart']
  if (!validActions.includes(action)) {
    throw new Error(`Invalid action: ${action}`)
  }

  try {
    const cmd = action === 'up'
      ? `cd ${stackPath} && docker compose up -d`
      : action === 'down'
      ? `cd ${stackPath} && docker compose down`
      : `cd ${stackPath} && docker compose restart`

    const result = await executeSSHCommand(server, cmd)

    if (result.code !== 0) {
      throw new Error(result.stderr || `Failed to ${action} stack`)
    }

    return { success: true, message: `Stack ${action} completed successfully` }
  } catch (error) {
    console.error(`Error ${action}ing stack:`, error)
    throw error
  }
}

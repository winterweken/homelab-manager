import { Client } from 'ssh2'

export async function executeSSHCommand(server, command) {
  return new Promise((resolve, reject) => {
    const conn = new Client()

    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) {
          conn.end()
          return reject(err)
        }

        let stdout = ''
        let stderr = ''

        stream.on('close', (code, signal) => {
          conn.end()
          resolve({ stdout, stderr, code })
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
      reject(err)
    })

    // Connect with the server credentials
    conn.connect({
      host: server.ipAddress,
      port: server.sshPort || 22,
      username: server.sshUsername,
      password: server.sshPassword,
      privateKey: server.sshPrivateKey ? Buffer.from(server.sshPrivateKey) : undefined,
    })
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

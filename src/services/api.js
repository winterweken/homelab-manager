const API_BASE_URL = 'http://localhost:3001/api'

export async function getContainerStatus(server) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/containers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server })
    })

    if (!response.ok) {
      throw new Error('Failed to fetch container status')
    }

    const data = await response.json()
    return data.containers
  } catch (error) {
    console.error('Error fetching container status:', error)
    return []
  }
}

export async function controlContainer(server, containerName, action) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/container/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server, containerName, action })
    })

    if (!response.ok) {
      throw new Error(`Failed to ${action} container`)
    }

    return await response.json()
  } catch (error) {
    console.error(`Error ${action}ing container:`, error)
    throw error
  }
}

export async function getContainerLogs(server, containerName, lines = 100) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/container/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server, containerName, lines })
    })

    if (!response.ok) {
      throw new Error('Failed to fetch logs')
    }

    const data = await response.json()
    return data.logs
  } catch (error) {
    console.error('Error fetching logs:', error)
    throw error
  }
}

export async function controlDockerStack(server, stackPath, action) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/stack/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server, stackPath, action })
    })

    if (!response.ok) {
      throw new Error(`Failed to ${action} stack`)
    }

    return await response.json()
  } catch (error) {
    console.error(`Error ${action}ing stack:`, error)
    throw error
  }
}

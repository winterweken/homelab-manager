const API_BASE_URL = 'http://localhost:3001/api'

// Helper to handle API errors
async function handleApiResponse(response) {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    const error = new Error(data.error || data.message || 'API request failed')
    error.status = response.status
    throw error
  }
  return response.json()
}

export async function getContainerStatus(serverId) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/containers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serverId }),
      credentials: 'include'
    })

    const data = await handleApiResponse(response)
    return data.containers || []
  } catch (error) {
    console.error('Error fetching container status:', error)
    if (error.status === 401) {
      // Re-throw auth errors
      throw error
    }
    return []
  }
}

export async function controlContainer(serverId, containerName, action) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/container/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serverId, containerName, action }),
      credentials: 'include'
    })

    return await handleApiResponse(response)
  } catch (error) {
    console.error(`Error ${action}ing container:`, error)
    throw error
  }
}

export async function getContainerLogs(serverId, containerName, lines = 100) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/container/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serverId, containerName, lines }),
      credentials: 'include'
    })

    const data = await handleApiResponse(response)
    return data.logs
  } catch (error) {
    console.error('Error fetching logs:', error)
    throw error
  }
}

export async function controlDockerStack(serverId, stackPath, action) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/stack/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serverId, stackPath, action }),
      credentials: 'include'
    })

    return await handleApiResponse(response)
  } catch (error) {
    console.error(`Error ${action}ing stack:`, error)
    throw error
  }
}

// Test SSH connection
export async function testSSHConnection(serverData) {
  try {
    const response = await fetch(`${API_BASE_URL}/docker/test-connection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server: serverData }),
      credentials: 'include'
    })

    return await handleApiResponse(response)
  } catch (error) {
    console.error('Error testing connection:', error)
    throw error
  }
}

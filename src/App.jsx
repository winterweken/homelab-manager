import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import ServerList from './components/ServerList'
import AddServerForm from './components/AddServerForm'
import Login from './components/Login'
import Navbar from './components/Navbar'
import './App.css'

// API base URL
const API_BASE_URL = 'http://localhost:3001/api'

// Custom hook for auth
function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check auth status on mount
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/status`, {
          credentials: 'include'
        })
        const data = await response.json()
        if (data.authenticated) {
          setUser(data.user)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  const login = (userData) => {
    setUser(userData)
  }

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      setUser(null)
    }
  }

  return { user, loading, login, logout }
}

// Main App component
function AppContent() {
  const { user, loading, login, logout } = useAuth()
  const [servers, setServers] = useState([])
  const [loadingServers, setLoadingServers] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  // Fetch servers from API
  const fetchServers = async () => {
    setLoadingServers(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/servers`, {
        credentials: 'include'
      })
      
      if (response.ok) {
        const data = await response.json()
        setServers(data.servers || [])
      } else if (response.status === 401) {
        // Unauthorized - redirect to login
        logout()
        navigate('/login')
      } else {
        setError('Failed to load servers')
      }
    } catch (error) {
      setError('Network error. Please check if the server is running.')
    } finally {
      setLoadingServers(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchServers()
    }
  }, [user])

  // Add a new server
  const addServer = async (serverData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serverData),
        credentials: 'include'
      })
      
      if (response.ok) {
        const data = await response.json()
        // Refresh servers list
        fetchServers()
        return data.server
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to add server')
      }
    } catch (error) {
      setError(error.message)
      throw error
    }
  }

  // Delete a server
  const deleteServer = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      })
      
      if (response.ok) {
        // Refresh servers list
        fetchServers()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete server')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  // Update a server
  const updateServer = async (serverId, updatedServer) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers/${serverId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedServer),
        credentials: 'include'
      })
      
      if (response.ok) {
        // Refresh servers list
        fetchServers()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update server')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  // Add an app to a server
  const addAppToServer = async (serverId, app) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers/${serverId}/apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app),
        credentials: 'include'
      })
      
      if (response.ok) {
        // Refresh servers list
        fetchServers()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to add app')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  // Update an app
  const updateApp = async (serverId, appId, updatedApp) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers/${serverId}/apps/${appId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedApp),
        credentials: 'include'
      })
      
      if (response.ok) {
        // Refresh servers list
        fetchServers()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update app')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  // Delete an app
  const deleteApp = async (serverId, appId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/servers/${serverId}/apps/${appId}`, {
        method: 'DELETE',
        credentials: 'include'
      })
      
      if (response.ok) {
        // Refresh servers list
        fetchServers()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete app')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  // Logout handler
  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={login} />
  }

  return (
    <div className="app">
      <Navbar user={user} onLogout={handleLogout} />
      
      <main className="app-main">
        {error && <div className="app-error">{error}</div>}
        
        {loadingServers ? (
          <div className="loading">Loading servers...</div>
        ) : (
          <>
            <AddServerForm onAddServer={addServer} />
            <ServerList
              servers={servers}
              onDeleteServer={deleteServer}
              onUpdateServer={updateServer}
              onAddApp={addAppToServer}
              onUpdateApp={updateApp}
              onDeleteApp={deleteApp}
            />
          </>
        )}
      </main>
    </div>
  )
}

// Main App with Router
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/*" element={<AppContent />} />
      </Routes>
    </Router>
  )
}

export default App

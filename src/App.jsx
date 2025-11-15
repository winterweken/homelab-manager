import { useState } from 'react'
import ServerList from './components/ServerList'
import AddServerForm from './components/AddServerForm'
import './App.css'

function App() {
  const [servers, setServers] = useState([])

  const addServer = (server) => {
    setServers([...servers, { ...server, id: Date.now(), apps: [] }])
  }

  const deleteServer = (id) => {
    setServers(servers.filter(server => server.id !== id))
  }

  const addAppToServer = (serverId, app) => {
    setServers(servers.map(server => {
      if (server.id === serverId) {
        return {
          ...server,
          apps: [...server.apps, { ...app, id: Date.now() }]
        }
      }
      return server
    }))
  }

  const deleteApp = (serverId, appId) => {
    setServers(servers.map(server => {
      if (server.id === serverId) {
        return {
          ...server,
          apps: server.apps.filter(app => app.id !== appId)
        }
      }
      return server
    }))
  }

  const updateApp = (serverId, appId, updatedApp) => {
    setServers(servers.map(server => {
      if (server.id === serverId) {
        return {
          ...server,
          apps: server.apps.map(app =>
            app.id === appId ? { ...app, ...updatedApp } : app
          )
        }
      }
      return server
    }))
  }

  const updateServer = (serverId, updatedServer) => {
    setServers(servers.map(server =>
      server.id === serverId ? { ...server, ...updatedServer } : server
    ))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Homelab Manager</h1>
        <p>Manage your homelab servers and applications</p>
      </header>

      <main className="app-main">
        <AddServerForm onAddServer={addServer} />
        <ServerList
          servers={servers}
          onDeleteServer={deleteServer}
          onUpdateServer={updateServer}
          onAddApp={addAppToServer}
          onUpdateApp={updateApp}
          onDeleteApp={deleteApp}
        />
      </main>
    </div>
  )
}

export default App

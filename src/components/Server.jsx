import { useState, useEffect } from 'react'
import AddAppForm from './AddAppForm'
import LogViewer from './LogViewer'
import DiscoverApps from './DiscoverApps'
import { getContainerStatus, controlContainer, controlDockerStack } from '../services/api'
import './Server.css'

function Server({ server, onDelete, onUpdate, onAddApp, onUpdateApp, onDeleteApp }) {
  const [showAddApp, setShowAddApp] = useState(false)
  const [showDiscover, setShowDiscover] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [containerStatuses, setContainerStatuses] = useState({})
  const [loading, setLoading] = useState(false)
  const [selectedLog, setSelectedLog] = useState(null)

  const handleAddApp = (app) => {
    onAddApp(server.id, app)
    setShowAddApp(false)
  }

  const handleAddApps = (apps) => {
    apps.forEach(app => {
      onAddApp(server.id, app)
    })
  }

  const handleUpdateApp = (updatedAppData) => {
    onUpdateApp(server.id, editingApp.id, updatedAppData)
    setEditingApp(null)
  }

  const handleCancelEdit = () => {
    setEditingApp(null)
    setShowAddApp(false)
  }

  const fetchContainerStatus = async () => {
    setLoading(true)
    try {
      // Use the new API with serverId
      const containers = await getContainerStatus(server.id)
      const statusMap = {}
      containers.forEach(container => {
        statusMap[container.name] = container
      })
      setContainerStatuses(statusMap)
    } catch (error) {
      console.error('Error fetching container status:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (server.apps && server.apps.length > 0) {
      fetchContainerStatus()
      const interval = setInterval(fetchContainerStatus, 10000)
      return () => clearInterval(interval)
    }
  }, [server.apps?.length, server.id])

  const handleContainerControl = async (containerName, action) => {
    try {
      await controlContainer(server.id, containerName, action)
      setTimeout(fetchContainerStatus, 1000)
    } catch (error) {
      alert(`Failed to ${action} container: ${error.message}`)
    }
  }

  const handleStackControl = async (stackPath, action) => {
    try {
      await controlDockerStack(server.id, stackPath, action)
      setTimeout(fetchContainerStatus, 2000)
    } catch (error) {
      alert(`Failed to ${action} stack: ${error.message}`)
    }
  }

  return (
    <>
      <div className="server-card">
        <div className="server-header">
          <div>
            <h3>{server.name}</h3>
            <p className="server-ip">{server.ipAddress}</p>
            {server.description && <p className="server-description">{server.description}</p>}
          </div>
          <button
            className="btn-delete"
            onClick={() => onDelete(server.id)}
            title="Delete server"
          >
            &times;
          </button>
        </div>

        <div className="server-apps">
          <div className="apps-header">
            <h4>Applications ({server.apps.length})</h4>
            <div className="apps-header-buttons">
              <button
                className="btn-discover"
                onClick={() => setShowDiscover(true)}
                title="Auto-discover containers from Docker"
              >
                🔍 Discover
              </button>
              <button
                className="btn-add-app"
                onClick={() => setShowAddApp(!showAddApp)}
              >
                {showAddApp ? 'Cancel' : '+ Add App'}
              </button>
            </div>
          </div>

          {showAddApp && !editingApp && (
            <AddAppForm
              onAddApp={handleAddApp}
              onCancel={() => setShowAddApp(false)}
            />
          )}

          {server.apps.length > 0 ? (
          <ul className="apps-list">
            {server.apps.map(app => {
              const containerStatus = containerStatuses[app.containerName]
              const isRunning = containerStatus?.isRunning

              // If this app is being edited, show the edit form
              if (editingApp && editingApp.id === app.id) {
                return (
                  <li key={app.id} className="app-item app-item-editing">
                    <AddAppForm
                      editApp={editingApp}
                      onUpdateApp={handleUpdateApp}
                      onCancel={handleCancelEdit}
                    />
                  </li>
                )
              }

              return (
                <li key={app.id} className="app-item">
                  <div className="app-main-info">
                    <div className="app-header-row">
                      <div className="app-title">
                        <strong>{app.name}</strong>
                        {app.port && <span className="app-port">:{app.port}</span>}
                        <span className={`status-badge ${isRunning ? 'running' : 'stopped'}`}>
                          {loading ? '...' : isRunning ? 'Running' : 'Stopped'}
                        </span>
                      </div>
                      <button
                        className="btn-delete-app"
                        onClick={() => onDeleteApp(server.id, app.id)}
                        title="Delete app"
                      >
                        &times;
                      </button>
                    </div>

                    <p className="app-container-name">Container: {app.containerName}</p>
                    {app.description && <p className="app-description">{app.description}</p>}

                    <div className="app-controls">
                      {app.url && (
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-control btn-link"
                        >
                          Open
                        </a>
                      )}
                      <button
                        className="btn-control btn-start"
                        onClick={() => handleContainerControl(app.containerName, 'start')}
                        disabled={loading || isRunning}
                      >
                        Start
                      </button>
                      <button
                        className="btn-control btn-stop"
                        onClick={() => handleContainerControl(app.containerName, 'stop')}
                        disabled={loading || !isRunning}
                      >
                        Stop
                      </button>
                      <button
                        className="btn-control btn-restart"
                        onClick={() => handleContainerControl(app.containerName, 'restart')}
                        disabled={loading}
                      >
                        Restart
                      </button>
                      <button
                        className="btn-control btn-logs"
                        onClick={() => setSelectedLog(app)}
                      >
                        Logs
                      </button>
                      <button
                        className="btn-control btn-edit"
                        onClick={() => {
                          setEditingApp(app)
                          setShowAddApp(false)
                        }}
                      >
                        Edit
                      </button>
                      {app.stackPath && (
                        <>
                          <button
                            className="btn-control btn-stack-up"
                            onClick={() => handleStackControl(app.stackPath, 'up')}
                            disabled={loading}
                          >
                            Stack Up
                          </button>
                          <button
                            className="btn-control btn-stack-down"
                            onClick={() => handleStackControl(app.stackPath, 'down')}
                            disabled={loading}
                          >
                            Stack Down
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
            <p className="no-apps">No applications yet</p>
          )}
        </div>
      </div>

      {selectedLog && (
        <LogViewer
          server={server}
          app={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}

      {showDiscover && (
        <DiscoverApps
          server={server}
          onAddApps={handleAddApps}
          onClose={() => setShowDiscover(false)}
        />
      )}
    </>
  )
}

export default Server

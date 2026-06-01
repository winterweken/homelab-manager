import { useState } from 'react'
import { getContainerStatus } from '../services/api'
import './DiscoverApps.css'

function DiscoverApps({ server, onAddApps, onClose }) {
  const [containers, setContainers] = useState([])
  const [loading, setLoading] = useState(false)
  const [discovered, setDiscovered] = useState(false)
  const [selectedContainers, setSelectedContainers] = useState(new Set())
  const [containerMetadata, setContainerMetadata] = useState({})

  const handleDiscover = async () => {
    setLoading(true)
    try {
      const discoveredContainers = await getContainerStatus(server.id)
      setContainers(discoveredContainers)
      setDiscovered(true)

      // Initialize metadata for each container
      const metadata = {}
      discoveredContainers.forEach(container => {
        metadata[container.name] = {
          url: '',
          description: '',
          stackPath: ''
        }
      })
      setContainerMetadata(metadata)
    } catch (error) {
      alert(`Failed to discover containers: ${error.message}`)
    }
    setLoading(false)
  }

  const toggleContainer = (containerName) => {
    const newSelected = new Set(selectedContainers)
    if (newSelected.has(containerName)) {
      newSelected.delete(containerName)
    } else {
      newSelected.add(containerName)
    }
    setSelectedContainers(newSelected)
  }

  const updateMetadata = (containerName, field, value) => {
    setContainerMetadata({
      ...containerMetadata,
      [containerName]: {
        ...containerMetadata[containerName],
        [field]: value
      }
    })
  }

  const handleAddSelected = () => {
    const appsToAdd = containers
      .filter(container => selectedContainers.has(container.name))
      .map(container => {
        const metadata = containerMetadata[container.name]
        const port = container.ports ? container.ports.split(':')[0] : ''

        return {
          name: container.name,
          containerName: container.name,
          port: port,
          url: metadata.url,
          description: metadata.description,
          stackPath: metadata.stackPath
        }
      })

    onAddApps(appsToAdd)
    onClose()
  }

  return (
    <div className="discover-apps-overlay" onClick={onClose}>
      <div className="discover-apps-modal" onClick={(e) => e.stopPropagation()}>
        <div className="discover-apps-header">
          <h3>Discover Docker Containers</h3>
          <button onClick={onClose} className="btn-close">&times;</button>
        </div>

        <div className="discover-apps-content">
          {!discovered ? (
            <div className="discover-prompt">
              <p>Connect to <strong>{server.name}</strong> ({server.ipAddress}) and automatically discover all Docker containers.</p>
              <button
                onClick={handleDiscover}
                className="btn-discover"
                disabled={loading}
              >
                {loading ? 'Discovering...' : 'Discover Containers'}
              </button>
            </div>
          ) : (
            <>
              <div className="discovered-summary">
                <p>Found <strong>{containers.length}</strong> containers. Select the ones you want to add:</p>
              </div>

              {containers.length === 0 ? (
                <p className="no-containers">No containers found on this server.</p>
              ) : (
                <div className="containers-list">
                  {containers.map(container => (
                    <div
                      key={container.name}
                      className={`container-item ${selectedContainers.has(container.name) ? 'selected' : ''}`}
                    >
                      <div className="container-header">
                        <label className="container-checkbox">
                          <input
                            type="checkbox"
                            checked={selectedContainers.has(container.name)}
                            onChange={() => toggleContainer(container.name)}
                          />
                          <div className="container-info">
                            <strong>{container.name}</strong>
                            <span className={`status-badge ${container.isRunning ? 'running' : 'stopped'}`}>
                              {container.isRunning ? 'Running' : 'Stopped'}
                            </span>
                          </div>
                        </label>
                      </div>

                      {selectedContainers.has(container.name) && (
                        <div className="container-metadata">
                          <input
                            type="text"
                            placeholder="URL (optional, e.g., http://192.168.1.100:8080)"
                            value={containerMetadata[container.name]?.url || ''}
                            onChange={(e) => updateMetadata(container.name, 'url', e.target.value)}
                          />
                          <input
                            type="text"
                            placeholder="Docker Compose path (optional)"
                            value={containerMetadata[container.name]?.stackPath || ''}
                            onChange={(e) => updateMetadata(container.name, 'stackPath', e.target.value)}
                          />
                          <input
                            type="text"
                            placeholder="Description (optional)"
                            value={containerMetadata[container.name]?.description || ''}
                            onChange={(e) => updateMetadata(container.name, 'description', e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {selectedContainers.size > 0 && (
                <div className="discover-actions">
                  <button onClick={handleAddSelected} className="btn-add-selected">
                    Add {selectedContainers.size} Selected Container{selectedContainers.size !== 1 ? 's' : ''}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default DiscoverApps

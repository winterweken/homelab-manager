import { useState, useEffect } from 'react'
import { getContainerLogs } from '../services/api'
import './LogViewer.css'

function LogViewer({ server, app, onClose }) {
  const [logs, setLogs] = useState('')
  const [loading, setLoading] = useState(true)
  const [lines, setLines] = useState(100)

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const logData = await getContainerLogs(server.id, app.containerName, lines)
      setLogs(logData)
    } catch (error) {
      setLogs(`Error fetching logs: ${error.message}`)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [lines])

  return (
    <div className="log-viewer-overlay" onClick={onClose}>
      <div className="log-viewer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="log-viewer-header">
          <h3>Logs: {app.name} ({app.containerName})</h3>
          <div className="log-controls">
            <select value={lines} onChange={(e) => setLines(parseInt(e.target.value))}>
              <option value={50}>Last 50 lines</option>
              <option value={100}>Last 100 lines</option>
              <option value={200}>Last 200 lines</option>
              <option value={500}>Last 500 lines</option>
            </select>
            <button onClick={fetchLogs} className="btn-refresh">Refresh</button>
            <button onClick={onClose} className="btn-close">&times;</button>
          </div>
        </div>
        <div className="log-viewer-content">
          {loading ? (
            <p className="loading">Loading logs...</p>
          ) : (
            <pre>{logs || 'No logs available'}</pre>
          )}
        </div>
      </div>
    </div>
  )
}

export default LogViewer

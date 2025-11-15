import Server from './Server'
import './ServerList.css'

function ServerList({ servers, onDeleteServer, onUpdateServer, onAddApp, onUpdateApp, onDeleteApp }) {
  if (servers.length === 0) {
    return (
      <div className="server-list-empty">
        <p>No servers added yet. Add your first server above!</p>
      </div>
    )
  }

  return (
    <div className="server-list">
      <h2>Your Servers ({servers.length})</h2>
      <div className="servers-grid">
        {servers.map(server => (
          <Server
            key={server.id}
            server={server}
            onDelete={onDeleteServer}
            onUpdate={onUpdateServer}
            onAddApp={onAddApp}
            onUpdateApp={onUpdateApp}
            onDeleteApp={onDeleteApp}
          />
        ))}
      </div>
    </div>
  )
}

export default ServerList

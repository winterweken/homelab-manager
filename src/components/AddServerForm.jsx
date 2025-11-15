import { useState } from 'react'
import './AddServerForm.css'

function AddServerForm({ onAddServer }) {
  const [name, setName] = useState('')
  const [ipAddress, setIpAddress] = useState('')
  const [description, setDescription] = useState('')
  const [sshUsername, setSshUsername] = useState('')
  const [sshPassword, setSshPassword] = useState('')
  const [sshPort, setSshPort] = useState('22')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name || !ipAddress || !sshUsername) return

    onAddServer({
      name,
      ipAddress,
      description,
      sshUsername,
      sshPassword,
      sshPort: parseInt(sshPort)
    })

    setName('')
    setIpAddress('')
    setDescription('')
    setSshUsername('')
    setSshPassword('')
    setSshPort('22')
  }

  return (
    <div className="add-server-form-container">
      <h2>Add New Server</h2>
      <form onSubmit={handleSubmit} className="add-server-form">
        <div className="form-group">
          <label htmlFor="name">Server Name *</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Main Server"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="ipAddress">IP Address *</label>
          <input
            type="text"
            id="ipAddress"
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            placeholder="e.g., 192.168.1.100"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input
            type="text"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Primary homelab server"
          />
        </div>

        <div className="form-divider">SSH Credentials</div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sshUsername">SSH Username *</label>
            <input
              type="text"
              id="sshUsername"
              value={sshUsername}
              onChange={(e) => setSshUsername(e.target.value)}
              placeholder="e.g., root"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="sshPort">SSH Port</label>
            <input
              type="number"
              id="sshPort"
              value={sshPort}
              onChange={(e) => setSshPort(e.target.value)}
              placeholder="22"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="sshPassword">SSH Password *</label>
          <input
            type="password"
            id="sshPassword"
            value={sshPassword}
            onChange={(e) => setSshPassword(e.target.value)}
            placeholder="Enter SSH password"
            required
          />
        </div>

        <button type="submit" className="btn-primary">Add Server</button>
      </form>
    </div>
  )
}

export default AddServerForm

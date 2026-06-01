import { useState } from 'react'
import './AddServerForm.css'

function AddServerForm({ onAddServer, onTestConnection }) {
  const [name, setName] = useState('')
  const [ipAddress, setIpAddress] = useState('')
  const [description, setDescription] = useState('')
  const [sshUsername, setSshUsername] = useState('')
  const [sshPassword, setSshPassword] = useState('')
  const [sshPrivateKey, setSshPrivateKey] = useState('')
  const [sshPort, setSshPort] = useState('22')
  const [authMethod, setAuthMethod] = useState('password') // 'password' or 'key'
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name || !ipAddress || !sshUsername) return

    onAddServer({
      name,
      ipAddress,
      description,
      sshUsername,
      sshPassword: authMethod === 'password' ? sshPassword : null,
      sshPrivateKey: authMethod === 'key' ? sshPrivateKey : null,
      sshPort: parseInt(sshPort)
    })

    setName('')
    setIpAddress('')
    setDescription('')
    setSshUsername('')
    setSshPassword('')
    setSshPrivateKey('')
    setSshPort('22')
    setAuthMethod('password')
    setTestResult(null)
  }

  const handleTestConnection = async () => {
    if (!name || !ipAddress || !sshUsername) return
    
    setIsTesting(true)
    setTestResult(null)
    
    try {
      const serverData = {
        name,
        ipAddress,
        sshUsername,
        sshPassword: authMethod === 'password' ? sshPassword : null,
        sshPrivateKey: authMethod === 'key' ? sshPrivateKey : null,
        sshPort: parseInt(sshPort)
      }
      
      const response = await fetch('http://localhost:3001/api/docker/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ server: serverData }),
        credentials: 'include'
      })
      
      const data = await response.json()
      setTestResult({ success: data.success, message: data.message || data.error })
    } catch (error) {
      setTestResult({ success: false, message: error.message })
    } finally {
      setIsTesting(false)
    }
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
          <label>Authentication Method</label>
          <div className="auth-method-selector">
            <label className="auth-option">
              <input
                type="radio"
                name="authMethod"
                value="password"
                checked={authMethod === 'password'}
                onChange={() => setAuthMethod('password')}
              />
              <span>Password</span>
            </label>
            <label className="auth-option">
              <input
                type="radio"
                name="authMethod"
                value="key"
                checked={authMethod === 'key'}
                onChange={() => setAuthMethod('key')}
              />
              <span>SSH Key</span>
            </label>
          </div>
        </div>

        {authMethod === 'password' && (
          <div className="form-group">
            <label htmlFor="sshPassword">SSH Password *</label>
            <input
              type="password"
              id="sshPassword"
              value={sshPassword}
              onChange={(e) => setSshPassword(e.target.value)}
              placeholder="Enter SSH password"
              required={authMethod === 'password'}
            />
          </div>
        )}

        {authMethod === 'key' && (
          <div className="form-group">
            <label htmlFor="sshPrivateKey">SSH Private Key *</label>
            <textarea
              id="sshPrivateKey"
              value={sshPrivateKey}
              onChange={(e) => setSshPrivateKey(e.target.value)}
              placeholder="Paste your SSH private key (e.g., id_rsa)..."
              rows={4}
              required={authMethod === 'key'}
            />
            <small className="form-hint">Include the entire key including -----BEGIN PRIVATE KEY----- and -----END PRIVATE KEY-----</small>
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleTestConnection}
            disabled={isTesting || !name || !ipAddress || !sshUsername || (authMethod === 'password' && !sshPassword) || (authMethod === 'key' && !sshPrivateKey)}
          >
            {isTesting ? 'Testing...' : 'Test Connection'}
          </button>
          {testResult && (
            <span className={`test-result ${testResult.success ? 'success' : 'error'}`}>
              {testResult.message}
            </span>
          )}
          <button type="submit" className="btn-primary">Add Server</button>
        </div>
      </form>
    </div>
  )
}

export default AddServerForm

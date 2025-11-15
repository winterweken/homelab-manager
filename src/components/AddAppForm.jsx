import { useState, useEffect } from 'react'
import './AddAppForm.css'

function AddAppForm({ onAddApp, onUpdateApp, editApp, onCancel }) {
  const [name, setName] = useState('')
  const [containerName, setContainerName] = useState('')
  const [port, setPort] = useState('')
  const [url, setUrl] = useState('')
  const [stackPath, setStackPath] = useState('')
  const [description, setDescription] = useState('')

  const isEditMode = !!editApp

  useEffect(() => {
    if (editApp) {
      setName(editApp.name || '')
      setContainerName(editApp.containerName || '')
      setPort(editApp.port || '')
      setUrl(editApp.url || '')
      setStackPath(editApp.stackPath || '')
      setDescription(editApp.description || '')
    }
  }, [editApp])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name || !containerName) return

    const appData = {
      name,
      containerName,
      port,
      url,
      stackPath,
      description
    }

    if (isEditMode) {
      onUpdateApp(appData)
    } else {
      onAddApp(appData)
    }

    setName('')
    setContainerName('')
    setPort('')
    setUrl('')
    setStackPath('')
    setDescription('')
  }

  return (
    <form onSubmit={handleSubmit} className="add-app-form">
      <div className="form-row">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="App name *"
          required
        />
        <input
          type="text"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          placeholder="Port"
        />
      </div>
      <input
        type="text"
        value={containerName}
        onChange={(e) => setContainerName(e.target.value)}
        placeholder="Container name *"
        required
      />
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="URL (e.g., http://192.168.1.100:8080)"
      />
      <input
        type="text"
        value={stackPath}
        onChange={(e) => setStackPath(e.target.value)}
        placeholder="Docker Compose path (e.g., /home/user/stacks/app)"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
      />
      <div className="form-actions">
        <button type="submit" className="btn-submit">
          {isEditMode ? 'Update Application' : 'Add Application'}
        </button>
        {isEditMode && (
          <button type="button" className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default AddAppForm

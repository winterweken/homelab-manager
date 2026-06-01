import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'homelab.db')

// Ensure data directory exists
import fs from 'fs'
const dataDir = path.dirname(dbPath)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const db = new Database(dbPath)

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS servers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ip_address TEXT NOT NULL,
    description TEXT,
    ssh_username TEXT NOT NULL,
    ssh_port INTEGER DEFAULT 22,
    ssh_password TEXT,
    ssh_private_key TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    server_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    container_name TEXT NOT NULL,
    port TEXT,
    url TEXT,
    stack_path TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_apps_server ON apps(server_id);
`)

// User operations
export const createUser = db.prepare(`
  INSERT INTO users (username, password) VALUES (?, ?)
`)

export const getUserByUsername = db.prepare(`
  SELECT * FROM users WHERE username = ?
`)

export const getUserById = db.prepare(`
  SELECT * FROM users WHERE id = ?
`)

// Server operations
export const createServer = db.prepare(`
  INSERT INTO servers (name, ip_address, description, ssh_username, ssh_port, ssh_password, ssh_private_key)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

export const getAllServers = db.prepare(`
  SELECT * FROM servers ORDER BY name ASC
`)

export const getServerById = db.prepare(`
  SELECT * FROM servers WHERE id = ?
`)

export const updateServer = db.prepare(`
  UPDATE servers SET name = ?, ip_address = ?, description = ?, ssh_username = ?, 
    ssh_port = ?, ssh_password = ?, ssh_private_key = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`)

export const deleteServer = db.prepare(`
  DELETE FROM servers WHERE id = ?
`)

// App operations
export const createApp = db.prepare(`
  INSERT INTO apps (server_id, name, container_name, port, url, stack_path, description)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

export const getAppsByServerId = db.prepare(`
  SELECT * FROM apps WHERE server_id = ? ORDER BY name ASC
`)

export const getAppById = db.prepare(`
  SELECT * FROM apps WHERE id = ?
`)

export const updateApp = db.prepare(`
  UPDATE apps SET name = ?, container_name = ?, port = ?, url = ?, 
    stack_path = ?, description = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`)

export const deleteApp = db.prepare(`
  DELETE FROM apps WHERE id = ?
`)

export const getServerWithApps = db.prepare(`
  SELECT s.*, a.id as app_id, a.name as app_name, a.container_name, a.port, a.url, 
    a.stack_path, a.description as app_description
  FROM servers s
  LEFT JOIN apps a ON s.id = a.server_id
  ORDER BY s.name ASC, a.name ASC
`)

// Get servers with their apps grouped
export const getAllServersWithApps = () => {
  const rows = getServerWithApps.all()
  const serversMap = new Map()
  
  rows.forEach(row => {
    if (!serversMap.has(row.id)) {
      serversMap.set(row.id, {
        id: row.id,
        name: row.name,
        ipAddress: row.ip_address,
        description: row.description,
        sshUsername: row.ssh_username,
        sshPort: row.ssh_port,
        sshPassword: row.ssh_password,
        sshPrivateKey: row.ssh_private_key,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        apps: []
      })
    }
    
    if (row.app_id) {
      serversMap.get(row.id).apps.push({
        id: row.app_id,
        name: row.app_name,
        containerName: row.container_name,
        port: row.port,
        url: row.url,
        stackPath: row.stack_path,
        description: row.app_description
      })
    }
  })
  
  return Array.from(serversMap.values())
}

export default db

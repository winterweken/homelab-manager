# Homelab Manager

A full-stack web application for managing homelab servers and their Docker applications via SSH.

## Features

- **Server Management**: Add and manage multiple homelab servers with SSH credentials
- **Container Status**: Real-time Docker container status monitoring
- **Container Controls**: Start, stop, and restart Docker containers remotely
- **Docker Compose Support**: Manage Docker Compose stacks (up/down/restart)
- **Quick Access Links**: Direct links to open application web interfaces
- **Log Viewer**: View container logs with adjustable line counts
- **Auto-refresh**: Container status automatically updates every 10 seconds
- **Authentication**: Secure login system with user management
- **Data Persistence**: SQLite database for storing servers and applications
- **SSH Key Support**: Use SSH keys instead of passwords for better security
- **Connection Testing**: Test SSH connections before saving server configurations
- **Input Validation**: Protection against command injection and invalid inputs
- **Enhanced Error Handling**: User-friendly error messages for common issues

## Tech Stack

**Frontend:**
- React 19
- React Router 6
- Vite
- CSS3

**Backend:**
- Node.js + Express
- SSH2 (for remote server access)
- SQLite (via better-sqlite3) for data persistence
- Passport.js for authentication
- Express Validator for input validation
- CORS enabled

## Prerequisites

- Node.js (v18 or higher) **OR** Docker
- SSH access to your homelab servers
- Docker installed on your homelab servers

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/winterweken/homelab-manager.git
cd homelab-manager

# Copy and configure environment file
cp .env.example .env
# Edit .env and set your admin credentials

# Start the application
docker-compose up -d

# View logs
docker-compose logs -f
```

**Access the application**: http://localhost:3001

**Default credentials (first run)**: `admin` / `your-admin-password` (set in .env)

## Deployment Options

### Option A: Docker (Recommended for Production)

The easiest way to run Homelab Manager is using Docker:

#### Using Docker Compose (Recommended)
```bash
# Copy and configure environment file
cp .env.example .env
# Edit .env with your settings

# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

Or use the npm scripts:
```bash
npm run docker:compose:up
npm run docker:compose:logs
npm run docker:compose:down
```

#### Using Docker CLI
```bash
# Build the image
docker build -t homelab-manager .

# Run the container with environment variables
docker run -d -p 3001:3001 \
  -e SESSION_SECRET=your-secret \
  -e INITIAL_ADMIN_USER=admin \
  -e INITIAL_ADMIN_PASSWORD=your-password \
  -v ./data:/app/data \
  --name homelab-manager homelab-manager

# View logs
docker logs -f homelab-manager

# Stop the container
docker stop homelab-manager
```

Or use the npm scripts:
```bash
npm run docker:build
npm run docker:run
```

### Option B: Local Development

For development with hot-reload:

#### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy and configure environment file:
```bash
cp .env.example .env
# Edit .env with your settings (optional for dev - defaults to admin/admin123)
```

#### Running the Application

**Option 1: Run Both Servers Together**
```bash
npm run dev:full
```
This will start both the frontend (port 5173) and backend (port 3001) servers.

**Option 2: Run Separately**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run dev
```

## Access the Application

- **Production (Docker)**: http://localhost:3001
- **Development**: 
  - Frontend: http://localhost:5173
  - Backend API: http://localhost:3001

## Usage

### Authentication

1. **First Run**: On first startup, an admin user is created using the credentials from your `.env` file:
   - Default (development): `admin` / `admin123`
   - Production: Set `INITIAL_ADMIN_USER` and `INITIAL_ADMIN_PASSWORD` in `.env`

2. **Login**: Navigate to http://localhost:3001 and sign in with your credentials

3. **Logout**: Click the logout button in the top-right corner

### Adding a Server

1. Click the "Add New Server" form at the top of the page
2. Fill in the form:
   - **Server Name** (required) - Display name for your server
   - **IP Address** (required) - Server IP or hostname
   - **Description** (optional) - Notes about this server
   - **SSH Username** (required) - SSH username
   - **SSH Port** (default: 22) - SSH port number
   - **Authentication Method**: Choose between Password or SSH Key
     - **Password**: Enter the SSH password
     - **SSH Key**: Paste your private key (including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`)
3. **Test Connection** (optional): Click "Test Connection" to verify SSH access before saving
4. Click "Add Server"

### Adding an Application

1. Click "+ Add App" on any server card
2. Fill in the application details:
   - **App Name** (required) - Display name
   - **Port** - The port number your app runs on
   - **Container Name** (required) - The exact Docker container name
   - **URL** - Full URL to access the app (e.g., http://192.168.1.100:8080)
   - **Docker Compose Path** - Path to your docker-compose.yml directory
   - **Description** - Optional notes about the app

3. Click "Add Application"

### Managing Containers

For each application, you can:

- **Open**: Click to open the app URL in a new tab (if URL was provided)
- **Start**: Start a stopped container
- **Stop**: Stop a running container
- **Restart**: Restart a container
- **Logs**: View container logs in a modal
- **Stack Up**: Run `docker compose up -d` (if stack path provided)
- **Stack Down**: Run `docker compose down` (if stack path provided)

### Status Indicators

- 🟢 **Running**: Container is currently running
- 🔴 **Stopped**: Container is stopped

Status updates automatically every 10 seconds.

## Security Notes

⚠️ **Important Security Considerations:**

### ✅ Implemented Security Features

1. **Authentication**: All API endpoints now require authentication via session cookies
2. **Data Persistence**: Server and app data is stored in SQLite database (not in browser memory)
3. **SSH Key Support**: Use SSH keys instead of passwords for better security
4. **Input Validation**: All inputs are validated and sanitized to prevent command injection
5. **Secure Sessions**: Session cookies are HTTP-only and can be configured for HTTPS
6. **Password Hashing**: User passwords are hashed with bcrypt

### ⚠️ Production Recommendations

1. **Change Default Credentials**: Always set `INITIAL_ADMIN_USER` and `INITIAL_ADMIN_PASSWORD` in your `.env` file

2. **Use SSH Keys**: Prefer SSH key authentication over passwords when adding servers

3. **HTTPS**: 
   - Set `HTTPS_ENABLED=true` in production
   - Use a reverse proxy (Nginx, Caddy, Traefik) with SSL certificates
   - Or provide SSL certificates via `SSL_CERT_PATH` and `SSL_KEY_PATH`

4. **Session Secret**: Generate a strong `SESSION_SECRET` for production:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. **Network Security**:
   - Run Homelab Manager on a trusted network
   - Use a firewall to restrict access to port 3001
   - Consider using a VPN for remote access

6. **Database**: The SQLite database is stored in `./data/homelab.db` by default. Ensure this directory has proper permissions.

7. **Environment Variables**: Never commit your `.env` file to version control. It contains sensitive information.

8. **Docker Volume**: When using Docker, the `./data` directory is mounted as a volume for persistence. Ensure proper backup of this directory.

### 🔒 For Maximum Security

- Use a reverse proxy with authentication (e.g., Nginx with Basic Auth or OAuth)
- Enable 2FA for the admin user (future enhancement)
- Regularly rotate SSH keys and passwords
- Monitor access logs
- Keep the application updated

## Project Structure

```
homelab-manager/
├── server/               # Backend Express server
│   ├── index.js          # Server entry point with auth middleware
│   ├── database/         # Database layer
│   │   └── db.js         # SQLite database setup and queries
│   ├── middleware/       # Authentication middleware
│   │   └── auth.js       # Passport.js configuration
│   ├── routes/           # API routes
│   │   ├── auth.js       # Authentication endpoints
│   │   ├── docker.js     # Docker operations endpoints
│   │   └── servers.js    # Server and app management endpoints
│   └── services/         # Business logic
│       └── ssh.js        # SSH and Docker commands with error handling
├── src/                 # Frontend React app
│   ├── components/      # React components
│   │   ├── AddServerForm.jsx  # Server form with SSH key support
│   │   ├── AddAppForm.jsx
│   │   ├── ServerList.jsx
│   │   ├── Server.jsx
│   │   ├── LogViewer.jsx
│   │   ├── Login.jsx      # Login page
│   │   └── Navbar.jsx     # Navigation bar
│   ├── services/        # API client
│   │   └── api.js       # Backend API calls
│   ├── App.jsx          # Main app component with auth
│   └── main.jsx         # React entry point
├── data/                # Database storage (created on first run)
│   └── homelab.db       # SQLite database file
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
├── Dockerfile           # Docker build configuration
├── docker-compose.yml   # Docker Compose configuration
├── .env.example         # Environment variables template
└── README.md            # This file

```

## API Endpoints

All API endpoints require authentication (session cookie).

### Authentication

#### POST /api/auth/login
Login with username and password
```json
{
  "username": "admin",
  "password": "admin123"
}
```

#### POST /api/auth/logout
Logout and clear session

#### GET /api/auth/status
Check current authentication status

### Servers

#### GET /api/servers
Get all servers with their applications

#### POST /api/servers
Create a new server
```json
{
  "name": "My Server",
  "ipAddress": "192.168.1.100",
  "description": "Primary homelab server",
  "sshUsername": "root",
  "sshPort": 22,
  "sshPassword": "password123",  // OR
  "sshPrivateKey": "-----BEGIN PRIVATE KEY-----..."
}
```

#### GET /api/servers/:id
Get a specific server with its apps

#### PUT /api/servers/:id
Update a server

#### DELETE /api/servers/:id
Delete a server

### Apps

#### POST /api/servers/:serverId/apps
Add an application to a server
```json
{
  "name": "My App",
  "containerName": "my-app-container",
  "port": "8080",
  "url": "http://192.168.1.100:8080",
  "stackPath": "/home/user/stacks/my-app",
  "description": "My application"
}
```

#### PUT /api/servers/:serverId/apps/:appId
Update an application

#### DELETE /api/servers/:serverId/apps/:appId
Delete an application

### Docker Operations

#### POST /api/docker/containers
Get all containers for a server
```json
{
  "serverId": 1
}
```

#### POST /api/docker/container/control
Control a container (start/stop/restart)
```json
{
  "serverId": 1,
  "containerName": "container-name",
  "action": "start|stop|restart"
}
```

#### POST /api/docker/container/logs
Get container logs
```json
{
  "serverId": 1,
  "containerName": "container-name",
  "lines": 100
}
```

#### POST /api/docker/stack/control
Control Docker Compose stack
```json
{
  "serverId": 1,
  "stackPath": "/path/to/docker-compose",
  "action": "up|down|restart"
}
```

#### POST /api/docker/test-connection
Test SSH connection to a server
```json
{
  "server": { "ipAddress": "...", "sshUsername": "...", "sshPassword": "..." }
}
```

## Troubleshooting

### Cannot connect to server
- Verify SSH credentials are correct
- Ensure the server is accessible from your network
- Check SSH port is correct (default: 22)
- Verify firewall allows SSH connections

### Container not found
- Ensure the container name exactly matches (case-sensitive)
- Run `docker ps -a` on your server to verify container names

### Stack controls not working
- Verify the Docker Compose path is correct
- Ensure docker-compose.yml exists in that path
- Check your SSH user has permission to run Docker commands

## Future Enhancements

The following features have been **implemented** ✅:
- ✅ Persistent storage (SQLite database)
- ✅ User authentication (Passport.js + express-session)
- ✅ SSH key support (in addition to password)
- ✅ Input validation and sanitization
- ✅ Enhanced error handling

**Upcoming features:**
- Multi-container management
- Resource usage monitoring (CPU/Memory)
- Container health checks
- Automated backups
- Webhook notifications
- User roles and permissions
- 2FA authentication
- HTTPS support with self-signed certificates
- API rate limiting
- Audit logging

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

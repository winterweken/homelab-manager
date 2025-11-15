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

## Tech Stack

**Frontend:**
- React 19
- Vite
- CSS3

**Backend:**
- Node.js + Express
- SSH2 (for remote server access)
- CORS enabled

## Prerequisites

- Node.js (v18 or higher) **OR** Docker
- SSH access to your homelab servers
- Docker installed on your homelab servers

## Deployment Options

### Option A: Docker (Recommended for Production)

The easiest way to run Homelab Manager is using Docker:

#### Using Docker Compose (Recommended)
```bash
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

# Run the container
docker run -d -p 3001:3001 --name homelab-manager homelab-manager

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

**Access the application**: http://localhost:3001

### Option B: Local Development

For development with hot-reload:

#### Installation

1. Install dependencies:
```bash
npm install
```

#### Running the Application

### Option 1: Run Both Servers Together
```bash
npm run dev:full
```
This will start both the frontend (port 5173) and backend (port 3001) servers.

### Option 2: Run Separately

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run dev
```

## Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Usage

### Adding a Server

1. Fill in the "Add New Server" form:
   - Server Name (required)
   - IP Address (required)
   - Description (optional)
   - SSH Username (required)
   - SSH Port (default: 22)
   - SSH Password (required)

2. Click "Add Server"

### Adding an Application

1. Click "+ Add App" on any server card
2. Fill in the application details:
   - App Name (required) - Display name
   - Port - The port number your app runs on
   - Container Name (required) - The exact Docker container name
   - URL - Full URL to access the app (e.g., http://192.168.1.100:8080)
   - Docker Compose Path - Path to your docker-compose.yml directory
   - Description - Optional notes about the app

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

1. **SSH Credentials**: This app stores SSH credentials in browser memory only. They are NOT persisted and will be lost on page refresh.

2. **Production Use**: For production:
   - Use SSH keys instead of passwords
   - Implement proper authentication for the web interface
   - Use HTTPS
   - Consider using a reverse proxy
   - Store server data in a database
   - Add environment variables for sensitive config

3. **Network**: Ensure your homelab servers are accessible from the machine running this app.

## Project Structure

```
homelab-manager/
├── server/               # Backend Express server
│   ├── index.js         # Server entry point
│   ├── routes/          # API routes
│   │   └── docker.js    # Docker operations endpoints
│   └── services/        # Business logic
│       └── ssh.js       # SSH and Docker commands
├── src/                 # Frontend React app
│   ├── components/      # React components
│   │   ├── AddServerForm.jsx
│   │   ├── AddAppForm.jsx
│   │   ├── ServerList.jsx
│   │   ├── Server.jsx
│   │   └── LogViewer.jsx
│   ├── services/        # API client
│   │   └── api.js       # Backend API calls
│   ├── App.jsx          # Main app component
│   └── main.jsx         # React entry point
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies and scripts

```

## API Endpoints

### POST /api/docker/containers
Get all containers for a server
```json
{
  "server": { "ipAddress": "...", "sshUsername": "...", "sshPassword": "..." }
}
```

### POST /api/docker/container/control
Control a container (start/stop/restart)
```json
{
  "server": { ... },
  "containerName": "container-name",
  "action": "start|stop|restart"
}
```

### POST /api/docker/container/logs
Get container logs
```json
{
  "server": { ... },
  "containerName": "container-name",
  "lines": 100
}
```

### POST /api/docker/stack/control
Control Docker Compose stack
```json
{
  "server": { ... },
  "stackPath": "/path/to/docker-compose",
  "action": "up|down|restart"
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

- Persistent storage (database)
- User authentication
- SSH key support
- Multi-container management
- Resource usage monitoring
- Container health checks
- Automated backups
- Webhook notifications

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

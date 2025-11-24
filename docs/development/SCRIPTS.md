# Development Scripts

This project includes scripts for managing the development environment, starting/stopping services, and cleanup.

## Quick Start

```bash
# Start both frontend and backend servers
npm start
# or
./scripts/start.sh

# Stop all services gracefully
npm stop
# or
./scripts/stop.sh

# Clean up ports and processes
npm run cleanup
# or
./scripts/cleanup.sh
```

## Scripts

### `start.sh` / `npm start`

Starts both the frontend (Vite) and backend (Express) servers.

**Features:**
- Advanced port conflict detection (IPv4 and IPv6)
- Multiple port conflict resolution strategies:
  - Kill process on port
  - Find next available port automatically
  - Manual selection
- Port reservation system to track port usage
- Health checks after startup
- Tracks process IDs in `.pids/` directory
- Logs output to `.pids/frontend.log` and `.pids/backend.log`
- Handles cleanup on exit (Ctrl+C)
- Automatic port release on shutdown

**Environment Variables:**
- `VITE_PORT` - Frontend port (default: 5173)
- `PORT` - Backend port (default: 3000)

**Example:**
```bash
VITE_PORT=3000 PORT=4000 npm start
```

### `stop.sh` / `npm stop`

Gracefully stops all running services.

**Features:**
- Sends SIGTERM for graceful shutdown
- Waits up to 10 seconds for processes to stop
- Falls back to SIGKILL if needed
- Cleans up PID files
- Can stop processes by port if PID files are missing

**Example:**
```bash
npm stop
```

### `cleanup.sh` / `npm run cleanup`

Cleans up ports, processes, and optionally build artifacts.

**Options:**
- `--no-pids` - Skip PID file cleanup
- `--build` - Also remove build artifacts (dist/, server/dist/, node_modules/.vite)
- `--ports=common` - Clean up common developer ports (default)
- `--ports=all` - Clean up all listening ports (with confirmation)
- `--ports=none` - Skip port cleanup

**Examples:**
```bash
# Clean up common ports and PID files
npm run cleanup

# Clean up everything including build artifacts
npm run cleanup:all

# Clean up all listening ports
npm run cleanup:ports

# Clean up only build artifacts
./cleanup.sh --build --ports=none
```

## Process Management

### PID Files

Process IDs are stored in `.pids/` directory:
- `.pids/frontend.pid` - Frontend server PID
- `.pids/backend.pid` - Backend server PID
- `.pids/frontend.log` - Frontend server logs
- `.pids/backend.log` - Backend server logs

### Graceful Shutdown

The backend server implements graceful shutdown:
- Listens for SIGTERM and SIGINT signals
- Stops accepting new connections
- Waits for existing requests to complete
- Closes server after cleanup
- Forces exit after 10 seconds if needed

## Port Management

### Port Manager Utility

The project includes an advanced port management utility (`scripts/port-manager.sh`) with comprehensive port management features.

#### Available Commands

```bash
# Check status of a specific port
npm run port:check 3000
./scripts/port-manager.sh check 3000

# Scan all common developer ports
npm run port:scan
./scripts/port-manager.sh scan

# Find next available port
npm run port:find 3000
./scripts/port-manager.sh find 3000

# Health check multiple ports
npm run port:health 3000 5173
./scripts/port-manager.sh health 3000 5173

# Kill process on port (graceful)
./scripts/port-manager.sh kill 3000

# Kill process on port (force)
./scripts/port-manager.sh kill 3000 force

# Reserve a port
./scripts/port-manager.sh reserve 3000 backend

# Release port reservation
./scripts/port-manager.sh release 3000

# Clean up orphaned reservations
./scripts/port-manager.sh cleanup-orphans
```

#### Port Manager Features

- **IPv4 and IPv6 Detection**: Checks both IPv4 and IPv6 listeners
- **Graceful Shutdown**: Attempts SIGTERM before SIGKILL
- **Port Reservation**: Tracks port usage to prevent conflicts
- **Orphaned Cleanup**: Automatically cleans up stale reservations
- **Health Checks**: Verifies processes are responsive
- **Detailed Reporting**: Shows PID, command, user, and protocol
- **Port Finding**: Automatically finds next available port

### Common Developer Ports

The cleanup script checks these common ports:
- 3000-3005 (Node.js/Express)
- 5173-5175 (Vite)
- 8000-8001, 8080-8081 (Python/Java)
- 5000-5001 (Flask)
- 4000-4001, 4200-4201 (Angular)
- 9000-9001 (PHP-FPM)
- 7000-7001, 8888-8889 (Various)

### Port Conflict Resolution

When starting services, if a port is in use, you'll be presented with options:

1. **Kill process** - Gracefully terminates the process using the port
2. **Find next available** - Automatically finds and uses the next free port
3. **Exit** - Cancel startup

### Manual Port Management

To manually check a port:
```bash
# Check if port is in use
./scripts/port-manager.sh check 3000

# See detailed port information
lsof -i:3000

# Kill process on port (manual)
lsof -ti:3000 | xargs kill -9
```

### Port Status Tracking

Port reservations are stored in `.pids/port-status.json`:
- Tracks which service is using which port
- Includes PID and timestamp
- Automatically cleaned up on shutdown
- Orphaned reservations can be cleaned manually

## Troubleshooting

### Port Already in Use

If a port is already in use:
1. Use `npm run cleanup` to free ports
2. Or manually kill the process: `lsof -ti:PORT | xargs kill -9`
3. Or use `npm start` which will prompt to kill the process

### Services Won't Stop

If services don't stop gracefully:
1. Use `npm stop` which will force kill after timeout
2. Or use `npm run cleanup:ports` to kill all listening processes
3. Or use port manager: `./scripts/port-manager.sh kill <port> force`
4. Or manually kill: `kill -9 $(cat .pids/*.pid)`

### Port Conflicts

If you encounter port conflicts:
1. Check port status: `npm run port:check <port>`
2. Scan all ports: `npm run port:scan`
3. Find available port: `npm run port:find <start_port>`
4. Clean up ports: `npm run cleanup:ports`

### PID Files Stale

If PID files exist but processes don't:
1. Use `npm run cleanup` to clean up stale PID files
2. Or manually remove: `rm -rf .pids/`

## Integration with CI/CD

For CI/CD pipelines, use non-interactive flags:

```bash
# Start services (will fail if ports in use)
npm start

# Stop services
npm stop

# Clean up without prompts
./cleanup.sh --ports=common --no-pids
```

## Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=3000
NODE_ENV=development

# Frontend
VITE_PORT=5173
VITE_API_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://...

# API Keys
GEMINI_API_KEY=...
```


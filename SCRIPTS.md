# Development Scripts

This project includes scripts for managing the development environment, starting/stopping services, and cleanup.

## Quick Start

```bash
# Start both frontend and backend servers
npm start
# or
./start.sh

# Stop all services gracefully
npm stop
# or
./stop.sh

# Clean up ports and processes
npm run cleanup
# or
./cleanup.sh
```

## Scripts

### `start.sh` / `npm start`

Starts both the frontend (Vite) and backend (Express) servers.

**Features:**
- Checks if ports are available before starting
- Prompts to kill processes if ports are in use
- Tracks process IDs in `.pids/` directory
- Logs output to `.pids/frontend.log` and `.pids/backend.log`
- Handles cleanup on exit (Ctrl+C)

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

### Common Developer Ports

The cleanup script checks these common ports:
- 3000, 3001, 3002, 3003 (Node.js/Express)
- 5173, 5174 (Vite)
- 8000, 8080 (Python/Java)
- 5000 (Flask)
- 4000, 4200 (Angular)
- 9000 (PHP-FPM)

### Manual Port Cleanup

To manually kill a process on a specific port:
```bash
lsof -ti:PORT | xargs kill -9
```

To see what's running on a port:
```bash
lsof -i:PORT
```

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
3. Or manually kill: `kill -9 $(cat .pids/*.pid)`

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


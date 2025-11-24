# Scripts Directory

This directory contains utility scripts for development, deployment, and maintenance.

## Available Scripts

### Development Scripts

- **`start.sh`** - Starts both frontend (Next.js) and backend servers
  - Usage: `./scripts/start.sh` or `npm start`
  - Features: Port conflict detection, health checks, process tracking

- **`stop.sh`** - Gracefully stops all running services
  - Usage: `./scripts/stop.sh` or `npm stop`
  - Features: Graceful shutdown with SIGTERM, fallback to SIGKILL

- **`cleanup.sh`** - Cleans up ports, processes, and temporary files
  - Usage: `./scripts/cleanup.sh` or `npm run cleanup`
  - Options:
    - `--ports=all` - Clean up all listening ports
    - `--build` - Also remove build artifacts
    - `--no-pids` - Skip PID file cleanup

### Port Management

- **`port-manager.sh`** - Advanced port management utility (if present)
  - Usage: `./scripts/port-manager.sh <command>`
  - Commands: `check`, `scan`, `find`, `kill`, `reserve`, `release`, `health`

## Usage

All scripts can be run directly or via npm scripts defined in `package.json`:

```bash
# Start services
npm start

# Stop services
npm stop

# Cleanup
npm run cleanup
npm run cleanup:all
npm run cleanup:ports

# Port management
npm run port:check
npm run port:scan
npm run port:find
npm run port:health
```

## Notes

- Scripts use relative paths from the project root
- PID files are stored in `.pids/` directory at project root
- All scripts support environment variable overrides for ports


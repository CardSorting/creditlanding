# Port Management Enhancements

This document describes the enhanced port management system implemented for robust cleanup and port conflict resolution.

## Overview

The port management system has been significantly enhanced with:
- Advanced port detection (IPv4 and IPv6)
- Graceful process termination
- Port reservation tracking
- Automatic conflict resolution
- Health checks and monitoring
- Comprehensive cleanup utilities

## Components

### 1. Port Manager Utility (`scripts/port-manager.sh`)

A comprehensive port management utility providing:

#### Core Functions

- **`check_port_in_use(port)`** - Checks if port is in use (IPv4 and IPv6)
- **`get_port_pids(port)`** - Gets all PIDs using a port
- **`kill_port_graceful(port, timeout, force)`** - Gracefully kills processes on a port
- **`kill_port_force(port)`** - Force kills processes on a port
- **`find_available_port(start_port)`** - Finds next available port
- **`get_port_status(port)`** - Gets detailed port status
- **`reserve_port(port, service, pid)`** - Reserves a port
- **`release_port(port)`** - Releases port reservation
- **`cleanup_orphaned_reservations()`** - Cleans up stale reservations

#### CLI Commands

```bash
# Check port status
./scripts/port-manager.sh check <port>

# Scan common ports
./scripts/port-manager.sh scan

# Find available port
./scripts/port-manager.sh find [start_port]

# Kill process (graceful)
./scripts/port-manager.sh kill <port>

# Kill process (force)
./scripts/port-manager.sh kill <port> force

# Reserve port
./scripts/port-manager.sh reserve <port> [service] [pid]

# Release port
./scripts/port-manager.sh release <port>

# Cleanup orphaned reservations
./scripts/port-manager.sh cleanup-orphans

# Health check
./scripts/port-manager.sh health <port1> [port2] ...
```

### 2. Enhanced Startup Script (`start.sh`)

**New Features:**
- Advanced port conflict detection
- Multiple conflict resolution strategies:
  1. Kill process on port
  2. Find next available port automatically
  3. Manual selection
- Port reservation before starting services
- Health checks after startup
- Automatic port release on shutdown
- Better error handling and reporting

**Port Conflict Resolution Flow:**
1. Check if port is in use (IPv4 and IPv6)
2. Display detailed information about the process
3. Present user with options:
   - Kill the process
   - Find next available port
   - Exit
4. Reserve port before starting service
5. Verify port is bound after startup
6. Release reservation on shutdown

### 3. Enhanced Stop Script (`stop.sh`)

**New Features:**
- Uses port manager for graceful shutdown
- Releases port reservations on stop
- Cleans up orphaned reservations
- Better process detection and termination

### 4. Enhanced Cleanup Script (`cleanup.sh`)

**New Features:**
- Uses port manager for all port operations
- Shows detailed port information before cleanup
- Graceful shutdown before force kill
- Automatic orphaned reservation cleanup
- Expanded port list (25+ common ports)
- Better reporting and feedback

## Port Detection

### IPv4 and IPv6 Support

The system checks both IPv4 and IPv6 listeners:

```bash
# Checks both IPv4 and IPv6
check_port_in_use() {
    local check_ipv4=$(lsof -i4TCP:$port -sTCP:LISTEN -t 2>/dev/null)
    local check_ipv6=$(lsof -i6TCP:$port -sTCP:LISTEN -t 2>/dev/null)
    [ -n "$check_ipv4" ] || [ -n "$check_ipv6" ]
}
```

### Detailed Port Information

When a port is in use, the system displays:
- Process ID (PID)
- Command name
- User running the process
- Protocol (TCP/UDP)
- Full address (IP:port)

## Port Reservation System

### How It Works

1. **Reservation**: When a service starts, it reserves the port in `.pids/port-status.json`
2. **Tracking**: The reservation includes:
   - Service name
   - Process ID
   - Timestamp
3. **Release**: Ports are automatically released on shutdown
4. **Cleanup**: Orphaned reservations (dead PIDs) are cleaned up automatically

### Benefits

- Prevents port conflicts during startup
- Tracks which service uses which port
- Enables automatic cleanup of stale reservations
- Provides audit trail of port usage

## Graceful Shutdown

### Process

1. **SIGTERM**: Sends termination signal for graceful shutdown
2. **Wait**: Waits up to 10 seconds (configurable) for process to stop
3. **SIGKILL**: Force kills if process doesn't stop gracefully
4. **Verification**: Verifies port is actually free after termination

### Benefits

- Allows processes to clean up resources
- Prevents data corruption
- More reliable than immediate force kill

## Health Checks

### Port Health Check

Verifies that:
- Port is bound and listening
- Process is still running
- Process is responsive

### Usage

```bash
# Check health of specific ports
npm run port:health 3000 5173

# Or directly
./scripts/port-manager.sh health 3000 5173
```

## Common Developer Ports

The system monitors these common ports:

- **Node.js/Express**: 3000-3005
- **Vite**: 5173-5175
- **Python/Java**: 8000-8001, 8080-8081
- **Flask**: 5000-5001
- **Angular**: 4000-4001, 4200-4201
- **PHP-FPM**: 9000-9001
- **Various**: 7000-7001, 8888-8889

## Error Handling

### Robust Error Handling

- Fallback functions if port manager unavailable
- Multiple retry strategies
- Detailed error messages
- Graceful degradation

### Error Scenarios Handled

1. Port manager script missing → Uses fallback functions
2. Port still in use after kill → Retries with force kill
3. Process dies immediately → Reports and exits
4. Port not bound after startup → Warns user
5. Stale PID files → Automatically cleaned up

## Integration

### NPM Scripts

```json
{
  "port:check": "./scripts/port-manager.sh check",
  "port:scan": "./scripts/port-manager.sh scan",
  "port:find": "./scripts/port-manager.sh find",
  "port:health": "./scripts/port-manager.sh health"
}
```

### Script Integration

All scripts (`start.sh`, `stop.sh`, `cleanup.sh`) automatically:
- Source the port manager if available
- Use fallback functions if not available
- Provide consistent behavior

## Best Practices

### For Developers

1. **Always use scripts**: Use `npm start` instead of manual commands
2. **Check ports first**: Use `npm run port:scan` before starting
3. **Clean up**: Use `npm run cleanup` when done
4. **Monitor health**: Use `npm run port:health` to verify services

### For CI/CD

1. **Non-interactive mode**: Scripts handle prompts automatically
2. **Force cleanup**: Use `--ports=all` for complete cleanup
3. **Health checks**: Verify ports before deploying
4. **Cleanup on exit**: Scripts automatically clean up

## Troubleshooting

### Port Still in Use After Kill

```bash
# Check what's using the port
./scripts/port-manager.sh check <port>

# Force kill
./scripts/port-manager.sh kill <port> force

# Or use cleanup
npm run cleanup:ports
```

### Stale Reservations

```bash
# Clean up orphaned reservations
./scripts/port-manager.sh cleanup-orphans

# Or use full cleanup
npm run cleanup
```

### Port Conflicts on Startup

The startup script will:
1. Detect the conflict
2. Show detailed information
3. Offer resolution options
4. Automatically resolve if possible

## Future Enhancements

Potential future improvements:
- Port range management
- Port usage statistics
- Automatic port assignment
- Port conflict prediction
- Integration with process managers (PM2, etc.)


#!/bin/bash

# Graceful termination script for the landing page project
# Stops both frontend and backend servers gracefully

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Script directory (now scripts are in scripts/ directory)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PORT_MANAGER="$SCRIPT_DIR/port-manager.sh"

# PID file location (relative to project root)
PID_DIR="$PROJECT_ROOT/.pids"
FRONTEND_PID_FILE="$PID_DIR/frontend.pid"
BACKEND_PID_FILE="$PID_DIR/backend.pid"

# Ports (can be overridden by environment variables)
FRONTEND_PORT=${VITE_PORT:-5173}
BACKEND_PORT=${PORT:-3000}

# Timeout for graceful shutdown (seconds)
SHUTDOWN_TIMEOUT=10

# Source port manager if available
if [ -f "$PORT_MANAGER" ]; then
    source "$PORT_MANAGER"
fi

# Function to gracefully stop a process
graceful_stop() {
    local pid_file=$1
    local service_name=$2
    
    if [ ! -f "$pid_file" ]; then
        echo -e "${YELLOW}$service_name PID file not found${NC}"
        return 0
    fi
    
    local pid=$(cat "$pid_file" 2>/dev/null || echo "")
    
    if [ -z "$pid" ]; then
        echo -e "${YELLOW}$service_name PID not found in file${NC}"
        rm -f "$pid_file"
        return 0
    fi
    
    if ! ps -p $pid > /dev/null 2>&1; then
        echo -e "${YELLOW}$service_name process (PID: $pid) is not running${NC}"
        rm -f "$pid_file"
        return 0
    fi
    
    echo -e "${BLUE}Stopping $service_name (PID: $pid) gracefully...${NC}"
    
    # Send SIGTERM for graceful shutdown
    kill -TERM $pid 2>/dev/null || true
    
    # Wait for process to terminate
    local count=0
    while ps -p $pid > /dev/null 2>&1 && [ $count -lt $SHUTDOWN_TIMEOUT ]; do
        sleep 1
        count=$((count + 1))
        echo -n "."
    done
    echo
    
    # Check if process is still running
    if ps -p $pid > /dev/null 2>&1; then
        echo -e "${YELLOW}$service_name did not stop gracefully, forcing shutdown...${NC}"
        kill -9 $pid 2>/dev/null || true
        sleep 1
    else
        echo -e "${GREEN}$service_name stopped gracefully${NC}"
    fi
    
    rm -f "$pid_file"
    
    # Release port reservation if using port manager
    if [ -f "$PORT_MANAGER" ] && [ -n "$pid" ]; then
        # Try to determine port from service name
        local port=""
        if [[ "$service_name" == *"Backend"* ]]; then
            port=$BACKEND_PORT
        elif [[ "$service_name" == *"Frontend"* ]]; then
            port=$FRONTEND_PORT
        fi
        if [ -n "$port" ]; then
            release_port "$port" 2>/dev/null || true
        fi
    fi
}

# Function to stop by port (fallback method)
stop_by_port() {
    local port=$1
    local service_name=$2
    
    if [ -f "$PORT_MANAGER" ] && check_port_in_use "$port"; then
        echo -e "${BLUE}Found $service_name on port $port, stopping...${NC}"
        kill_port_graceful "$port" "$SHUTDOWN_TIMEOUT" false
        release_port "$port" 2>/dev/null || true
    else
        local pid=$(lsof -ti:$port 2>/dev/null || echo "")
        if [ -n "$pid" ]; then
            echo -e "${BLUE}Found $service_name on port $port (PID: $pid), stopping...${NC}"
            kill -TERM $pid 2>/dev/null || true
            
            local count=0
            while ps -p $pid > /dev/null 2>&1 && [ $count -lt $SHUTDOWN_TIMEOUT ]; do
                sleep 1
                count=$((count + 1))
            done
            
            if ps -p $pid > /dev/null 2>&1; then
                echo -e "${YELLOW}Forcing shutdown of $service_name...${NC}"
                kill -9 $pid 2>/dev/null || true
            fi
        fi
    fi
}

echo -e "${BLUE}Stopping services gracefully...${NC}"

# Stop backend first (frontend may depend on it)
graceful_stop "$BACKEND_PID_FILE" "Backend"

# Stop frontend
graceful_stop "$FRONTEND_PID_FILE" "Frontend"

# Fallback: stop by port if PID files don't exist
FRONTEND_PORT=${VITE_PORT:-5173}
BACKEND_PORT=${PORT:-3000}

stop_by_port $BACKEND_PORT "Backend"
stop_by_port $FRONTEND_PORT "Frontend"

# Clean up orphaned port reservations
if [ -f "$PORT_MANAGER" ]; then
    cleanup_orphaned_reservations 2>/dev/null || true
fi

# Clean up PID directory if empty
if [ -d "$PID_DIR" ] && [ -z "$(ls -A $PID_DIR 2>/dev/null)" ]; then
    rmdir "$PID_DIR" 2>/dev/null || true
fi

echo -e "${GREEN}✓ All services stopped${NC}"


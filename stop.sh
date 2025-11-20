#!/bin/bash

# Graceful termination script for the landing page project
# Stops both frontend and backend servers gracefully

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# PID file location
PID_DIR=".pids"
FRONTEND_PID_FILE="$PID_DIR/frontend.pid"
BACKEND_PID_FILE="$PID_DIR/backend.pid"

# Timeout for graceful shutdown (seconds)
SHUTDOWN_TIMEOUT=10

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
}

# Function to stop by port (fallback method)
stop_by_port() {
    local port=$1
    local service_name=$2
    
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

# Clean up PID directory if empty
if [ -d "$PID_DIR" ] && [ -z "$(ls -A $PID_DIR 2>/dev/null)" ]; then
    rmdir "$PID_DIR" 2>/dev/null || true
fi

echo -e "${GREEN}✓ All services stopped${NC}"


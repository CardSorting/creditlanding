#!/bin/bash

# Startup script for the landing page project
# Starts both frontend (Vite) and backend (Express) servers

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

# Ports (can be overridden by environment variables)
FRONTEND_PORT=${VITE_PORT:-5173}
BACKEND_PORT=${PORT:-3000}

# Create PID directory
mkdir -p "$PID_DIR"

# Function to check if port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# Function to kill process on port
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port 2>/dev/null || echo "")
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}Killing process $pid on port $port${NC}"
        kill -9 $pid 2>/dev/null || true
        sleep 1
    fi
}

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}Cleaning up...${NC}"
    if [ -f "$FRONTEND_PID_FILE" ]; then
        FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
        if ps -p $FRONTEND_PID > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping frontend (PID: $FRONTEND_PID)${NC}"
            kill $FRONTEND_PID 2>/dev/null || true
        fi
        rm -f "$FRONTEND_PID_FILE"
    fi
    
    if [ -f "$BACKEND_PID_FILE" ]; then
        BACKEND_PID=$(cat "$BACKEND_PID_FILE")
        if ps -p $BACKEND_PID > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping backend (PID: $BACKEND_PID)${NC}"
            kill $BACKEND_PID 2>/dev/null || true
        fi
        rm -f "$BACKEND_PID_FILE"
    fi
}

# Trap signals for cleanup
trap cleanup EXIT INT TERM

# Check and clear ports if needed
echo -e "${BLUE}Checking ports...${NC}"
if check_port $FRONTEND_PORT; then
    echo -e "${YELLOW}Port $FRONTEND_PORT is in use${NC}"
    read -p "Kill process on port $FRONTEND_PORT? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        kill_port $FRONTEND_PORT
    else
        echo -e "${RED}Exiting. Please free port $FRONTEND_PORT${NC}"
        exit 1
    fi
fi

if check_port $BACKEND_PORT; then
    echo -e "${YELLOW}Port $BACKEND_PORT is in use${NC}"
    read -p "Kill process on port $BACKEND_PORT? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        kill_port $BACKEND_PORT
    else
        echo -e "${RED}Exiting. Please free port $BACKEND_PORT${NC}"
        exit 1
    fi
fi

# Start backend server
echo -e "${GREEN}Starting backend server on port $BACKEND_PORT...${NC}"
npm run server:dev > "$PID_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$BACKEND_PID_FILE"
echo -e "${GREEN}Backend started (PID: $BACKEND_PID)${NC}"

# Wait a bit for backend to initialize
sleep 2

# Start frontend server
echo -e "${GREEN}Starting frontend server on port $FRONTEND_PORT...${NC}"
npm run dev > "$PID_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$FRONTEND_PID_FILE"
echo -e "${GREEN}Frontend started (PID: $FRONTEND_PID)${NC}"

# Wait a bit for frontend to initialize
sleep 2

# Check if processes are still running
if ! ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo -e "${RED}Backend failed to start. Check $PID_DIR/backend.log${NC}"
    exit 1
fi

if ! ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo -e "${RED}Frontend failed to start. Check $PID_DIR/frontend.log${NC}"
    exit 1
fi

echo -e "\n${GREEN}✓ All services started successfully!${NC}"
echo -e "${BLUE}Frontend: http://localhost:$FRONTEND_PORT${NC}"
echo -e "${BLUE}Backend: http://localhost:$BACKEND_PORT${NC}"
echo -e "\n${YELLOW}Logs:${NC}"
echo -e "  Frontend: $PID_DIR/frontend.log"
echo -e "  Backend: $PID_DIR/backend.log"
echo -e "\n${YELLOW}Press Ctrl+C to stop all services${NC}"

# Wait for processes
wait


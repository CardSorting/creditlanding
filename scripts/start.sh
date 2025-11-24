#!/bin/bash

# Startup script for the landing page project
# Starts both frontend (Next.js) and backend (Express) servers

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
FRONTEND_PORT=${PORT:-3001}
BACKEND_PORT=${SERVER_PORT:-3000}

# Create PID directory
mkdir -p "$PID_DIR"

# Source port manager if available
if [ -f "$PORT_MANAGER" ]; then
    source "$PORT_MANAGER"
else
    # Fallback functions if port manager not available
    check_port_in_use() {
        local port=$1
        local check_ipv4=$(lsof -i4TCP:$port -sTCP:LISTEN -t 2>/dev/null || echo "")
        local check_ipv6=$(lsof -i6TCP:$port -sTCP:LISTEN -t 2>/dev/null || echo "")
        [ -n "$check_ipv4" ] || [ -n "$check_ipv6" ]
    }
    
    kill_port_graceful() {
        local port=$1
        local pids=$(lsof -ti:$port 2>/dev/null | sort -u || echo "")
        if [ -n "$pids" ]; then
            for pid in $pids; do
                kill -TERM $pid 2>/dev/null || kill -9 $pid 2>/dev/null || true
            done
            sleep 2
            # Force kill if still running
            pids=$(lsof -ti:$port 2>/dev/null || echo "")
            [ -n "$pids" ] && echo "$pids" | xargs kill -9 2>/dev/null || true
        fi
    }
    
    find_available_port() {
        local start_port=$1
        local current_port=$start_port
        local max_attempts=100
        local attempts=0
        
        while [ $attempts -lt $max_attempts ]; do
            if ! check_port_in_use "$current_port"; then
                echo "$current_port"
                return 0
            fi
            current_port=$((current_port + 1))
            attempts=$((attempts + 1))
        done
        return 1
    }
fi

# Function to check if port is in use (wrapper for compatibility)
check_port() {
    check_port_in_use "$1"
}

# Function to get detailed port info
get_port_details() {
    local port=$1
    local info=$(lsof -i:$port -sTCP:LISTEN -P -n 2>/dev/null | tail -n +2 | head -n 1 || echo "")
    if [ -n "$info" ]; then
        local pid=$(echo "$info" | awk '{print $2}')
        local command=$(echo "$info" | awk '{print $1}')
        local user=$(echo "$info" | awk '{print $3}')
        echo "$pid|$command|$user"
    fi
}

# Function to handle port conflict with multiple strategies
handle_port_conflict() {
    local port=$1
    local service_name=$2
    local auto_fix=${3:-false}
    
    if ! check_port_in_use "$port"; then
        return 0
    fi
    
    local details=$(get_port_details "$port")
    if [ -n "$details" ]; then
        IFS='|' read -r pid command user <<< "$details"
        echo -e "${YELLOW}Port $port is in use by:${NC}"
        echo -e "  PID: $pid"
        echo -e "  Command: $command"
        echo -e "  User: $user"
    else
        echo -e "${YELLOW}Port $port is in use${NC}"
    fi
    
    if [ "$auto_fix" = "true" ]; then
        echo -e "${BLUE}Auto-fixing: Killing process on port $port...${NC}"
        kill_port_graceful "$port"
        sleep 2
        if ! check_port_in_use "$port"; then
            echo -e "${GREEN}Port $port is now available${NC}"
            return 0
        fi
    else
        echo -e "${CYAN}Options:${NC}"
        echo -e "  1) Kill process on port $port"
        echo -e "  2) Find next available port"
        echo -e "  3) Exit"
        read -p "Choose option (1-3): " choice
        
        case $choice in
            1)
                kill_port_graceful "$port"
                sleep 2
                if ! check_port_in_use "$port"; then
                    echo -e "${GREEN}Port $port is now available${NC}"
                    return 0
                else
                    echo -e "${RED}Failed to free port $port${NC}"
                    return 1
                fi
                ;;
            2)
                local new_port=$(find_available_port "$port")
                if [ -n "$new_port" ]; then
                    echo -e "${GREEN}Found available port: $new_port${NC}"
                    echo "$new_port"
                    return 0
                else
                    echo -e "${RED}Could not find available port${NC}"
                    return 1
                fi
                ;;
            3|*)
                echo -e "${RED}Exiting${NC}"
                return 1
                ;;
        esac
    fi
}

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}Cleaning up...${NC}"
    
    # Release port reservations
    if [ -f "$PORT_MANAGER" ]; then
        source "$PORT_MANAGER"
        release_port "$FRONTEND_PORT" 2>/dev/null || true
        release_port "$BACKEND_PORT" 2>/dev/null || true
    fi
    
    # Stop frontend
    if [ -f "$FRONTEND_PID_FILE" ]; then
        FRONTEND_PID=$(cat "$FRONTEND_PID_FILE" 2>/dev/null || echo "")
        if [ -n "$FRONTEND_PID" ] && ps -p $FRONTEND_PID > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping frontend (PID: $FRONTEND_PID)${NC}"
            kill -TERM $FRONTEND_PID 2>/dev/null || true
            sleep 2
            if ps -p $FRONTEND_PID > /dev/null 2>&1; then
                kill -9 $FRONTEND_PID 2>/dev/null || true
            fi
        fi
        rm -f "$FRONTEND_PID_FILE"
    fi
    
    # Stop backend
    if [ -f "$BACKEND_PID_FILE" ]; then
        BACKEND_PID=$(cat "$BACKEND_PID_FILE" 2>/dev/null || echo "")
        if [ -n "$BACKEND_PID" ] && ps -p $BACKEND_PID > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping backend (PID: $BACKEND_PID)${NC}"
            kill -TERM $BACKEND_PID 2>/dev/null || true
            sleep 2
            if ps -p $BACKEND_PID > /dev/null 2>&1; then
                kill -9 $BACKEND_PID 2>/dev/null || true
            fi
        fi
        rm -f "$BACKEND_PID_FILE"
    fi
    
    # Clean up orphaned port reservations
    if [ -f "$PORT_MANAGER" ]; then
        cleanup_orphaned_reservations 2>/dev/null || true
    fi
}

# Trap signals for cleanup
trap cleanup EXIT INT TERM

# Check and clear ports if needed
echo -e "${BLUE}Checking ports...${NC}"

# Check frontend port
if check_port_in_use "$FRONTEND_PORT"; then
    result=$(handle_port_conflict "$FRONTEND_PORT" "Frontend" false)
    if [ $? -ne 0 ]; then
        exit 1
    fi
    # If result is a number, it's a new port
    if [[ "$result" =~ ^[0-9]+$ ]] && [ "$result" != "$FRONTEND_PORT" ]; then
        FRONTEND_PORT=$result
        echo -e "${CYAN}Using port $FRONTEND_PORT for frontend${NC}"
    fi
fi

# Check backend port
if check_port_in_use "$BACKEND_PORT"; then
    result=$(handle_port_conflict "$BACKEND_PORT" "Backend" false)
    if [ $? -ne 0 ]; then
        exit 1
    fi
    # If result is a number, it's a new port
    if [[ "$result" =~ ^[0-9]+$ ]] && [ "$result" != "$BACKEND_PORT" ]; then
        BACKEND_PORT=$result
        echo -e "${CYAN}Using port $BACKEND_PORT for backend${NC}"
    fi
fi

# Verify ports are available
if check_port_in_use "$FRONTEND_PORT"; then
    echo -e "${RED}Frontend port $FRONTEND_PORT is still in use${NC}"
    exit 1
fi

if check_port_in_use "$BACKEND_PORT"; then
    echo -e "${RED}Backend port $BACKEND_PORT is still in use${NC}"
    exit 1
fi

echo -e "${GREEN}✓ All ports available${NC}"

# Reserve ports (temporary reservation before processes start)
if [ -f "$PORT_MANAGER" ]; then
    source "$PORT_MANAGER"
    reserve_port "$BACKEND_PORT" "backend" "$$" 2>/dev/null || true
    reserve_port "$FRONTEND_PORT" "frontend" "$$" 2>/dev/null || true
fi

# Start backend server
echo -e "${GREEN}Starting backend server on port $BACKEND_PORT...${NC}"
PORT=$BACKEND_PORT npm run server:dev > "$PID_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$BACKEND_PID_FILE"

# Wait for backend to bind to port
backend_ready=false
for i in {1..10}; do
    sleep 1
    if check_port_in_use "$BACKEND_PORT"; then
        backend_ready=true
        break
    fi
done

if [ "$backend_ready" = true ]; then
    echo -e "${GREEN}Backend started (PID: $BACKEND_PID) on port $BACKEND_PORT${NC}"
    if [ -f "$PORT_MANAGER" ]; then
        source "$PORT_MANAGER"
        reserve_port "$BACKEND_PORT" "backend" "$BACKEND_PID" 2>/dev/null || true
    fi
else
    echo -e "${RED}Backend failed to start. Check $PID_DIR/backend.log${NC}"
    if ! ps -p $BACKEND_PID > /dev/null 2>&1; then
        echo -e "${RED}Backend process died immediately${NC}"
        exit 1
    fi
fi

# Start frontend server (Next.js)
echo -e "${GREEN}Starting frontend server (Next.js) on port $FRONTEND_PORT...${NC}"
PORT=$FRONTEND_PORT npm run dev > "$PID_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$FRONTEND_PID_FILE"

# Wait for frontend to bind to port
frontend_ready=false
for i in {1..10}; do
    sleep 1
    if check_port_in_use "$FRONTEND_PORT"; then
        frontend_ready=true
        break
    fi
done

if [ "$frontend_ready" = true ]; then
    echo -e "${GREEN}Frontend started (PID: $FRONTEND_PID) on port $FRONTEND_PORT${NC}"
    if [ -f "$PORT_MANAGER" ]; then
        source "$PORT_MANAGER"
        reserve_port "$FRONTEND_PORT" "frontend" "$FRONTEND_PID" 2>/dev/null || true
    fi
else
    echo -e "${RED}Frontend failed to start. Check $PID_DIR/frontend.log${NC}"
    if ! ps -p $FRONTEND_PID > /dev/null 2>&1; then
        echo -e "${RED}Frontend process died immediately${NC}"
        exit 1
    fi
fi

# Health check
echo -e "${BLUE}Performing health check...${NC}"
sleep 2

if ! ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo -e "${RED}Backend process died. Check $PID_DIR/backend.log${NC}"
    exit 1
fi

if ! ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo -e "${RED}Frontend process died. Check $PID_DIR/frontend.log${NC}"
    exit 1
fi

# Verify ports are actually in use
if ! check_port_in_use "$BACKEND_PORT"; then
    echo -e "${YELLOW}Warning: Backend port $BACKEND_PORT is not bound${NC}"
fi

if ! check_port_in_use "$FRONTEND_PORT"; then
    echo -e "${YELLOW}Warning: Frontend port $FRONTEND_PORT is not bound${NC}"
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


#!/bin/bash

# Cleanup script for the landing page project
# Cleans up ports, processes, and temporary files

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

# Common developer ports to check (expanded)
COMMON_PORTS=(3000 3001 3002 3003 3004 3005 5173 5174 5175 8000 8001 8080 8081 5000 5001 4000 4001 9000 9001 4200 4201 8888 8889 7000 7001)

# Source port manager if available
if [ -f "$PORT_MANAGER" ]; then
    source "$PORT_MANAGER"
else
    # Fallback functions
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
            pids=$(lsof -ti:$port 2>/dev/null || echo "")
            [ -n "$pids" ] && echo "$pids" | xargs kill -9 2>/dev/null || true
        fi
    }
    
    get_port_info() {
        local port=$1
        lsof -i:$port -sTCP:LISTEN -P -n 2>/dev/null | tail -n +2 | head -n 1 || echo ""
    }
fi

# Function to kill process on port (wrapper for compatibility)
kill_port() {
    kill_port_graceful "$1" 5 false
}

# Function to cleanup PID files
cleanup_pids() {
    if [ -d "$PID_DIR" ]; then
        echo -e "${BLUE}Cleaning up PID files...${NC}"
        for pid_file in "$PID_DIR"/*.pid; do
            if [ -f "$pid_file" ]; then
                local pid=$(cat "$pid_file" 2>/dev/null || echo "")
                if [ -n "$pid" ] && ps -p $pid > /dev/null 2>&1; then
                    echo -e "${YELLOW}Killing process $pid from $(basename $pid_file)${NC}"
                    kill -9 $pid 2>/dev/null || true
                fi
                rm -f "$pid_file"
            fi
        done
        
        # Remove log files
        rm -f "$PID_DIR"/*.log
        
        # Remove PID directory if empty
        if [ -z "$(ls -A $PID_DIR 2>/dev/null)" ]; then
            rmdir "$PID_DIR" 2>/dev/null || true
            echo -e "${GREEN}Removed PID directory${NC}"
        fi
    fi
}

# Function to cleanup build artifacts
cleanup_build() {
    echo -e "${BLUE}Cleaning up build artifacts...${NC}"
    
    # Remove dist directories
    if [ -d "dist" ]; then
        rm -rf dist
        echo -e "${GREEN}Removed dist/ directory${NC}"
    fi
    
    if [ -d "server/dist" ]; then
        rm -rf server/dist
        echo -e "${GREEN}Removed server/dist/ directory${NC}"
    fi
    
    # Remove node_modules/.vite cache
    if [ -d "node_modules/.vite" ]; then
        rm -rf node_modules/.vite
        echo -e "${GREEN}Removed Vite cache${NC}"
    fi
}

# Function to cleanup all listening ports
cleanup_all_ports() {
    echo -e "${BLUE}Cleaning up all listening ports...${NC}"
    
    # Get all listening ports with details
    local listening_info=$(lsof -iTCP -sTCP:LISTEN -P -n 2>/dev/null | grep LISTEN || echo "")
    
    if [ -z "$listening_info" ]; then
        echo -e "${GREEN}No processes listening on ports${NC}"
        return 0
    fi
    
    # Extract unique ports
    local ports=$(echo "$listening_info" | awk '{print $9}' | sed 's/.*://' | sort -u)
    local port_count=$(echo "$ports" | wc -l | tr -d ' ')
    
    echo -e "${YELLOW}Found $port_count port(s) in use:${NC}"
    echo "$listening_info" | while read -r line; do
        local port=$(echo "$line" | awk '{print $9}' | sed 's/.*://')
        local pid=$(echo "$line" | awk '{print $2}')
        local command=$(echo "$line" | awk '{print $1}')
        local user=$(echo "$line" | awk '{print $3}')
        echo -e "  Port $port: PID $pid ($command) - User: $user"
    done
    
    read -p "Kill all listening processes? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        local killed_count=0
        for port in $ports; do
            if kill_port_graceful "$port" 5 false; then
                killed_count=$((killed_count + 1))
                # Release port reservation if using port manager
                if [ -f "$PORT_MANAGER" ]; then
                    release_port "$port" 2>/dev/null || true
                fi
            fi
        done
        echo -e "${GREEN}Cleaned up $killed_count port(s)${NC}"
    else
        echo -e "${YELLOW}Skipping port cleanup${NC}"
    fi
}

# Function to cleanup common developer ports
cleanup_common_ports() {
    echo -e "${BLUE}Cleaning up common developer ports...${NC}"
    local killed_any=false
    local ports_in_use=()
    
    # First, identify ports in use
    for port in "${COMMON_PORTS[@]}"; do
        if check_port_in_use "$port"; then
            ports_in_use+=("$port")
        fi
    done
    
    if [ ${#ports_in_use[@]} -eq 0 ]; then
        echo -e "${GREEN}No processes found on common developer ports${NC}"
        return 0
    fi
    
    # Show what will be killed
    echo -e "${YELLOW}Found ${#ports_in_use[@]} port(s) in use:${NC}"
    for port in "${ports_in_use[@]}"; do
        local info=$(get_port_info "$port")
        if [ -n "$info" ]; then
            local pid=$(echo "$info" | awk '{print $2}')
            local command=$(echo "$info" | awk '{print $1}')
            local user=$(echo "$info" | awk '{print $3}')
            echo -e "  Port $port: PID $pid ($command) - User: $user"
        else
            echo -e "  Port $port: In use"
        fi
    done
    
    # Kill processes
    for port in "${ports_in_use[@]}"; do
        if kill_port_graceful "$port" 5 false; then
            killed_any=true
            # Release port reservation if using port manager
            if [ -f "$PORT_MANAGER" ]; then
                release_port "$port" 2>/dev/null || true
            fi
        fi
    done
    
    if [ "$killed_any" = true ]; then
        echo -e "${GREEN}Cleaned up ${#ports_in_use[@]} port(s)${NC}"
    fi
}

# Main cleanup function
main() {
    echo -e "${BLUE}=== Cleanup Script ===${NC}\n"
    
    # Parse arguments
    CLEANUP_PIDS=true
    CLEANUP_BUILD=false
    CLEANUP_PORTS="common"  # "common", "all", or "none"
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --no-pids)
                CLEANUP_PIDS=false
                shift
                ;;
            --build)
                CLEANUP_BUILD=true
                shift
                ;;
            --ports=all)
                CLEANUP_PORTS="all"
                shift
                ;;
            --ports=none)
                CLEANUP_PORTS="none"
                shift
                ;;
            --ports=common)
                CLEANUP_PORTS="common"
                shift
                ;;
            *)
                echo -e "${RED}Unknown option: $1${NC}"
                echo "Usage: $0 [--no-pids] [--build] [--ports=common|all|none]"
                exit 1
                ;;
        esac
    done
    
    # Cleanup PID files
    if [ "$CLEANUP_PIDS" = true ]; then
        cleanup_pids
    fi
    
    # Cleanup orphaned port reservations
    if [ -f "$PORT_MANAGER" ]; then
        cleanup_orphaned_reservations
    fi
    
    # Cleanup ports
    case $CLEANUP_PORTS in
        all)
            cleanup_all_ports
            ;;
        common)
            cleanup_common_ports
            ;;
        none)
            echo -e "${YELLOW}Skipping port cleanup${NC}"
            ;;
    esac
    
    # Cleanup build artifacts
    if [ "$CLEANUP_BUILD" = true ]; then
        cleanup_build
    fi
    
    echo -e "\n${GREEN}✓ Cleanup complete${NC}"
}

# Run main function
main "$@"


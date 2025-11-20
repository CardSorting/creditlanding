#!/bin/bash

# Cleanup script for the landing page project
# Cleans up ports, processes, and temporary files

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# PID file location
PID_DIR=".pids"

# Common developer ports to check
COMMON_PORTS=(3000 3001 3002 3003 5173 5174 8000 8080 5000 4000 9000 4200 8888)

# Function to kill process on port
kill_port() {
    local port=$1
    local pid=$(lsof -ti:$port 2>/dev/null || echo "")
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}Killing process $pid on port $port${NC}"
        kill -9 $pid 2>/dev/null || true
        return 0
    fi
    return 1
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
    
    # Get all listening ports
    local listening_pids=$(lsof -iTCP -sTCP:LISTEN -P -n 2>/dev/null | grep LISTEN | awk '{print $2}' | sort -u || echo "")
    
    if [ -n "$listening_pids" ]; then
        echo -e "${YELLOW}Found processes listening on ports:${NC}"
        lsof -iTCP -sTCP:LISTEN -P -n 2>/dev/null | grep LISTEN | awk '{print "  Port " $9 " - PID " $2 " (" $1 ")"}' || true
        
        read -p "Kill all listening processes? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "$listening_pids" | xargs kill -9 2>/dev/null || true
            echo -e "${GREEN}Killed all listening processes${NC}"
        else
            echo -e "${YELLOW}Skipping port cleanup${NC}"
        fi
    else
        echo -e "${GREEN}No processes listening on ports${NC}"
    fi
}

# Function to cleanup common developer ports
cleanup_common_ports() {
    echo -e "${BLUE}Cleaning up common developer ports...${NC}"
    local killed_any=false
    
    for port in "${COMMON_PORTS[@]}"; do
        if kill_port $port; then
            killed_any=true
        fi
    done
    
    if [ "$killed_any" = false ]; then
        echo -e "${GREEN}No processes found on common developer ports${NC}"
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


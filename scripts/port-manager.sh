#!/bin/bash

# Advanced Port Management Utility
# Provides robust port detection, cleanup, and management functions

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Port configuration
PORT_STATUS_FILE=".pids/port-status.json"
PID_DIR=".pids"

# Common developer ports (expanded list)
COMMON_PORTS=(3000 3001 3002 3003 3004 3005 5173 5174 5175 8000 8001 8080 8081 5000 5001 4000 4001 9000 9001 4200 4201 8888 8889 7000 7001)

# Initialize port status file
init_port_status() {
    mkdir -p "$PID_DIR"
    if [ ! -f "$PORT_STATUS_FILE" ]; then
        echo "{}" > "$PORT_STATUS_FILE"
    fi
}

# Get process info for a port
get_port_info() {
    local port=$1
    local info=$(lsof -i:$port -sTCP:LISTEN -P -n 2>/dev/null | tail -n +2 | head -n 1 || echo "")
    
    if [ -z "$info" ]; then
        return 1
    fi
    
    local pid=$(echo "$info" | awk '{print $2}')
    local command=$(echo "$info" | awk '{print $1}')
    local user=$(echo "$info" | awk '{print $3}')
    local protocol=$(echo "$info" | awk '{print $8}')
    local address=$(echo "$info" | awk '{print $9}')
    
    echo "$pid|$command|$user|$protocol|$address"
    return 0
}

# Check if port is in use (IPv4 and IPv6)
check_port_in_use() {
    local port=$1
    local check_ipv4=$(lsof -i4TCP:$port -sTCP:LISTEN -t 2>/dev/null || echo "")
    local check_ipv6=$(lsof -i6TCP:$port -sTCP:LISTEN -t 2>/dev/null || echo "")
    
    if [ -n "$check_ipv4" ] || [ -n "$check_ipv6" ]; then
        return 0
    fi
    return 1
}

# Get all PIDs using a port
get_port_pids() {
    local port=$1
    lsof -ti:$port 2>/dev/null | sort -u || echo ""
}

# Kill process on port with graceful shutdown
kill_port_graceful() {
    local port=$1
    local timeout=${2:-5}
    local force=${3:-false}
    
    local pids=$(get_port_pids "$port")
    
    if [ -z "$pids" ]; then
        return 1
    fi
    
    for pid in $pids; do
        if ! ps -p $pid > /dev/null 2>&1; then
            continue
        fi
        
        local command=$(ps -p $pid -o comm= 2>/dev/null || echo "unknown")
        echo -e "${YELLOW}Found process $pid ($command) on port $port${NC}"
        
        if [ "$force" = "true" ]; then
            echo -e "${YELLOW}Force killing process $pid${NC}"
            kill -9 $pid 2>/dev/null || true
        else
            echo -e "${BLUE}Attempting graceful shutdown...${NC}"
            kill -TERM $pid 2>/dev/null || true
            
            local count=0
            while ps -p $pid > /dev/null 2>&1 && [ $count -lt $timeout ]; do
                sleep 1
                count=$((count + 1))
            done
            
            if ps -p $pid > /dev/null 2>&1; then
                echo -e "${YELLOW}Process did not stop gracefully, forcing...${NC}"
                kill -9 $pid 2>/dev/null || true
            else
                echo -e "${GREEN}Process stopped gracefully${NC}"
            fi
        fi
    done
    
    # Verify port is free
    sleep 1
    if check_port_in_use "$port"; then
        echo -e "${RED}Warning: Port $port may still be in use${NC}"
        return 1
    fi
    
    return 0
}

# Kill process on port (force)
kill_port_force() {
    local port=$1
    kill_port_graceful "$port" 0 true
}

# Find next available port
find_available_port() {
    local start_port=$1
    local max_attempts=${2:-100}
    local current_port=$start_port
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

# Reserve port (mark as in use)
reserve_port() {
    local port=$1
    local service=$2
    local pid=$3
    
    init_port_status
    
    local timestamp=$(date +%s)
    local status=$(cat "$PORT_STATUS_FILE")
    
    # Use jq if available, otherwise use simple JSON manipulation
    if command -v jq &> /dev/null; then
        echo "$status" | jq ". + {\"$port\": {\"service\": \"$service\", \"pid\": $pid, \"reserved_at\": $timestamp}}" > "$PORT_STATUS_FILE"
    else
        # Simple JSON update (basic implementation)
        local new_entry="\"$port\": {\"service\": \"$service\", \"pid\": $pid, \"reserved_at\": $timestamp}"
        if [ "$status" = "{}" ]; then
            echo "{ $new_entry }" > "$PORT_STATUS_FILE"
        else
            # Remove last } and add new entry
            echo "$status" | sed 's/}$//' > "$PORT_STATUS_FILE"
            echo ", $new_entry }" >> "$PORT_STATUS_FILE"
        fi
    fi
}

# Release port reservation
release_port() {
    local port=$1
    
    if [ ! -f "$PORT_STATUS_FILE" ]; then
        return 0
    fi
    
    if command -v jq &> /dev/null; then
        local status=$(cat "$PORT_STATUS_FILE")
        echo "$status" | jq "del(.\"$port\")" > "$PORT_STATUS_FILE"
    else
        # Simple removal (basic implementation)
        sed -i.bak "/\"$port\":/d" "$PORT_STATUS_FILE" 2>/dev/null || true
    fi
}

# Get port status report
get_port_status() {
    local port=$1
    
    if check_port_in_use "$port"; then
        local info=$(get_port_info "$port")
        if [ -n "$info" ]; then
            IFS='|' read -r pid command user protocol address <<< "$info"
            echo -e "${CYAN}Port $port:${NC}"
            echo -e "  Status: ${RED}IN USE${NC}"
            echo -e "  PID: $pid"
            echo -e "  Command: $command"
            echo -e "  User: $user"
            echo -e "  Protocol: $protocol"
            echo -e "  Address: $address"
            return 0
        fi
    else
        echo -e "${CYAN}Port $port:${NC} ${GREEN}AVAILABLE${NC}"
        return 1
    fi
}

# Scan and report on common ports
scan_common_ports() {
    echo -e "${BLUE}Scanning common developer ports...${NC}\n"
    
    local in_use=()
    local available=()
    
    for port in "${COMMON_PORTS[@]}"; do
        if check_port_in_use "$port"; then
            in_use+=("$port")
            get_port_status "$port"
            echo
        else
            available+=("$port")
        fi
    done
    
    echo -e "${GREEN}Summary:${NC}"
    echo -e "  In use: ${#in_use[@]} ports"
    if [ ${#in_use[@]} -gt 0 ]; then
        echo -e "  Ports: ${in_use[*]}"
    fi
    echo -e "  Available: ${#available[@]} ports"
}

# Clean up orphaned port reservations
cleanup_orphaned_reservations() {
    if [ ! -f "$PORT_STATUS_FILE" ]; then
        return 0
    fi
    
    echo -e "${BLUE}Cleaning up orphaned port reservations...${NC}"
    
    if command -v jq &> /dev/null; then
        local ports=$(cat "$PORT_STATUS_FILE" | jq -r 'keys[]' 2>/dev/null || echo "")
        local cleaned=0
        
        for port in $ports; do
            local pid=$(cat "$PORT_STATUS_FILE" | jq -r ".\"$port\".pid" 2>/dev/null || echo "")
            if [ -n "$pid" ] && ! ps -p $pid > /dev/null 2>&1; then
                release_port "$port"
                cleaned=$((cleaned + 1))
            fi
        done
        
        if [ $cleaned -gt 0 ]; then
            echo -e "${GREEN}Cleaned up $cleaned orphaned reservation(s)${NC}"
        else
            echo -e "${GREEN}No orphaned reservations found${NC}"
        fi
    fi
}

# Clean up ports by pattern
cleanup_ports_by_pattern() {
    local pattern=$1
    local ports=()
    
    # Find ports matching pattern (service name, command, etc.)
    for port in "${COMMON_PORTS[@]}"; do
        if check_port_in_use "$port"; then
            local info=$(get_port_info "$port")
            if [ -n "$info" ]; then
                IFS='|' read -r pid command user protocol address <<< "$info"
                if echo "$command" | grep -qi "$pattern" || echo "$user" | grep -qi "$pattern"; then
                    ports+=("$port")
                fi
            fi
        fi
    done
    
    if [ ${#ports[@]} -eq 0 ]; then
        echo -e "${YELLOW}No ports found matching pattern: $pattern${NC}"
        return 1
    fi
    
    echo -e "${YELLOW}Found ${#ports[@]} port(s) matching pattern '$pattern':${NC}"
    for port in "${ports[@]}"; do
        get_port_status "$port"
    done
    
    read -p "Kill processes on these ports? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        for port in "${ports[@]}"; do
            kill_port_graceful "$port" 5 false
        done
    fi
}

# Health check for ports
health_check_ports() {
    local ports=("$@")
    local all_healthy=true
    
    echo -e "${BLUE}Health check for ports: ${ports[*]}${NC}\n"
    
    for port in "${ports[@]}"; do
        if check_port_in_use "$port"; then
            local info=$(get_port_info "$port")
            if [ -n "$info" ]; then
                IFS='|' read -r pid command user protocol address <<< "$info"
                # Check if process is responsive
                if ps -p $pid > /dev/null 2>&1; then
                    echo -e "${GREEN}✓ Port $port: Healthy (PID: $pid, $command)${NC}"
                else
                    echo -e "${RED}✗ Port $port: Process dead (PID: $pid)${NC}"
                    all_healthy=false
                fi
            fi
        else
            echo -e "${YELLOW}⚠ Port $port: Not in use${NC}"
        fi
    done
    
    return $([ "$all_healthy" = true ] && echo 0 || echo 1)
}

# Main function for CLI usage
main() {
    local command=${1:-help}
    
    case "$command" in
        check)
            local port=${2:-}
            if [ -z "$port" ]; then
                echo -e "${RED}Usage: $0 check <port>${NC}"
                exit 1
            fi
            get_port_status "$port"
            ;;
        kill)
            local port=${2:-}
            local graceful=${3:-true}
            if [ -z "$port" ]; then
                echo -e "${RED}Usage: $0 kill <port> [graceful|force]${NC}"
                exit 1
            fi
            if [ "$graceful" = "force" ]; then
                kill_port_force "$port"
            else
                kill_port_graceful "$port"
            fi
            ;;
        scan)
            scan_common_ports
            ;;
        find)
            local start_port=${2:-3000}
            local port=$(find_available_port "$start_port")
            if [ -n "$port" ]; then
                echo "$port"
            else
                echo -e "${RED}No available port found starting from $start_port${NC}"
                exit 1
            fi
            ;;
        reserve)
            local port=${2:-}
            local service=${3:-unknown}
            local pid=${4:-$$}
            if [ -z "$port" ]; then
                echo -e "${RED}Usage: $0 reserve <port> [service] [pid]${NC}"
                exit 1
            fi
            reserve_port "$port" "$service" "$pid"
            ;;
        release)
            local port=${2:-}
            if [ -z "$port" ]; then
                echo -e "${RED}Usage: $0 release <port>${NC}"
                exit 1
            fi
            release_port "$port"
            ;;
        cleanup-orphans)
            cleanup_orphaned_reservations
            ;;
        health)
            shift
            if [ $# -eq 0 ]; then
                echo -e "${RED}Usage: $0 health <port1> [port2] ...${NC}"
                exit 1
            fi
            health_check_ports "$@"
            ;;
        help|--help|-h)
            echo -e "${BLUE}Port Manager Utility${NC}\n"
            echo "Usage: $0 <command> [args...]"
            echo ""
            echo "Commands:"
            echo "  check <port>              - Check status of a port"
            echo "  kill <port> [graceful|force] - Kill process on port"
            echo "  scan                     - Scan common developer ports"
            echo "  find [start_port]         - Find next available port"
            echo "  reserve <port> [service] [pid] - Reserve a port"
            echo "  release <port>            - Release port reservation"
            echo "  cleanup-orphans          - Clean up orphaned reservations"
            echo "  health <port1> [port2]... - Health check ports"
            echo "  help                     - Show this help"
            ;;
        *)
            echo -e "${RED}Unknown command: $command${NC}"
            echo "Run '$0 help' for usage information"
            exit 1
            ;;
    esac
}

# Export functions for use in other scripts
export -f check_port_in_use
export -f get_port_pids
export -f kill_port_graceful
export -f kill_port_force
export -f find_available_port
export -f get_port_status

# Run main if script is executed directly
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main "$@"
fi


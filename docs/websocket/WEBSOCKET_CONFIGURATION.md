# WebSocket Configuration Guide

This document explains the websocket configuration improvements made to fix HMR (Hot Module Replacement) connection issues.

## Overview

Vite uses WebSocket connections for Hot Module Replacement (HMR) to enable instant updates during development without full page reloads. The improved configuration ensures reliable connections across various development environments.

## Configuration Options

### Environment Variables

Add these to your `.env` file to customize websocket behavior:

#### `VITE_HMR_HOST`
- **Default**: `localhost` (auto-detects for GitHub Codespaces and Gitpod)
- **Purpose**: Specifies the host the browser should connect to for HMR
- **Examples**:
  ```bash
  # Local development (default)
  VITE_HMR_HOST=localhost
  
  # Docker environments
  VITE_HMR_HOST=host.docker.internal
  
  # WSL2 (use your Windows host IP)
  VITE_HMR_HOST=172.18.0.1
  
  # Custom domain
  VITE_HMR_HOST=dev.myapp.com
  ```

#### `VITE_HMR_PROTOCOL`
- **Default**: `ws` for localhost, `wss` for remote hosts
- **Purpose**: Specifies the websocket protocol
- **Examples**:
  ```bash
  # HTTP connections (default for localhost)
  VITE_HMR_PROTOCOL=ws
  
  # HTTPS connections (required for remote HTTPS sites)
  VITE_HMR_PROTOCOL=wss
  ```

#### `VITE_HMR_PORT`
- **Default**: Same as `VITE_PORT` (5173)
- **Purpose**: The port the HMR websocket server listens on
- **Examples**:
  ```bash
  VITE_HMR_PORT=5173
  VITE_HMR_PORT=8080
  ```

#### `VITE_HMR_CLIENT_PORT`
- **Default**: Same as `VITE_HMR_PORT`
- **Purpose**: The port the browser connects to (useful for proxied/tunneled environments)
- **Examples**:
  ```bash
  # ngrok, Cloudflare Tunnel, or other proxies
  VITE_HMR_CLIENT_PORT=443
  ```

#### `VITE_USE_POLLING`
- **Default**: `false`
- **Purpose**: Enable file watching with polling instead of native file system events
- **When to use**: Docker containers, VMs, network drives, or any environment where file system events don't work reliably
- **Examples**:
  ```bash
  # Enable polling for Docker
  VITE_USE_POLLING=true
  ```

#### `VITE_PORT`
- **Default**: `5173`
- **Purpose**: The port the Vite development server runs on
- **Examples**:
  ```bash
  VITE_PORT=3000
  VITE_PORT=8080
  ```

## Common Environment Setups

### Local Development (Default)
No configuration needed! The defaults work out of the box:
```bash
# .env (or just use defaults)
VITE_PORT=5173
```

### Docker Development
```bash
# .env
VITE_HMR_HOST=host.docker.internal
VITE_USE_POLLING=true
```

Or in docker-compose.yml:
```yaml
services:
  app:
    environment:
      - VITE_HMR_HOST=host.docker.internal
      - VITE_USE_POLLING=true
    ports:
      - "5173:5173"
```

### WSL2 Development
```bash
# .env
# Replace with your Windows host IP (found with: ipconfig in Windows)
VITE_HMR_HOST=172.18.0.1
```

### HTTPS Development (with mkcert or similar)
```bash
# .env
VITE_HMR_PROTOCOL=wss
```

### ngrok / Cloudflare Tunnel
```bash
# .env
VITE_HMR_HOST=your-tunnel-url.ngrok.io
VITE_HMR_PROTOCOL=wss
VITE_HMR_CLIENT_PORT=443
```

### GitHub Codespaces / Gitpod
No configuration needed! These environments are auto-detected.

### Network Access (LAN development)
```bash
# .env
VITE_HMR_HOST=192.168.1.100  # Your machine's LAN IP
```

To find your LAN IP:
- **macOS/Linux**: `ifconfig | grep "inet "` or `ip addr show`
- **Windows**: `ipconfig`

## Troubleshooting

### HMR Not Working

1. **Check Browser Console**: Look for WebSocket connection errors
   ```
   WebSocket connection to 'ws://localhost:5173/' failed
   ```

2. **Verify Environment Variables**: Ensure your `.env` file has correct values
   ```bash
   cat .env | grep VITE_HMR
   ```

3. **Test Basic Connectivity**: Ensure the dev server is accessible
   ```bash
   curl http://localhost:5173
   ```

4. **Enable Polling**: If in a container or VM
   ```bash
   VITE_USE_POLLING=true npm run dev
   ```

### CORS Errors

If you see CORS errors, check your backend CORS configuration:
```typescript
// server/src/index.ts
cors({
  origin: 'http://localhost:5173',  // Must match your frontend URL
  credentials: true,
})
```

### Mixed Content Errors (HTTPS)

If accessing via HTTPS, ensure:
```bash
VITE_HMR_PROTOCOL=wss  # Use secure websockets
```

### Connection Timeout

The configuration includes a 30-second timeout. If connections still time out:
1. Check firewall rules
2. Ensure port 5173 is accessible
3. Verify no proxy is blocking WebSocket connections

## Advanced Configuration

### Custom Proxy Setup

If you need to proxy API requests:
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        ws: true,  // Enable WebSocket proxying
      }
    }
  }
})
```

### Performance Tuning

For faster hot reload:
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    watch: {
      interval: 100,  // Faster polling interval (if polling is enabled)
    }
  },
  optimizeDeps: {
    force: true,  // Force re-optimization on start
  }
})
```

## Architecture

The websocket configuration uses a smart default system:

1. **Auto-detection**: Automatically detects cloud IDE environments (Codespaces, Gitpod)
2. **Fallback**: Falls back to localhost for local development
3. **Environment Override**: Any setting can be overridden via environment variables
4. **Protocol Selection**: Automatically chooses `wss` for remote hosts, `ws` for localhost

```
Browser Client
     ↓ WebSocket (ws:// or wss://)
     ↓
Vite Dev Server (HMR)
     ↓ HTTP/HTTPS
     ↓
React Application
```

## Features Added

✅ **Environment-aware host detection**
✅ **Automatic protocol selection (ws/wss)**
✅ **Timeout configuration (30s default)**
✅ **Error overlay for connection issues**
✅ **Polling support for containers/VMs**
✅ **Client port configuration for proxies**
✅ **CORS support**
✅ **API proxy support**
✅ **Optimized dependency bundling**

## Testing Your Configuration

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Check the output for the correct URL:
   ```
   VITE v5.4.10  ready in 500 ms
   
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://192.168.1.100:5173/
   ```

3. Open the app in a browser and make a change to any file

4. Verify hot reload works (page updates without full refresh)

5. Check browser console for websocket status:
   ```javascript
   // Should see:
   [vite] connected.
   ```

## References

- [Vite Server Options](https://vitejs.dev/config/server-options.html)
- [Vite HMR API](https://vitejs.dev/guide/api-hmr.html)
- [WebSocket Protocol](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)


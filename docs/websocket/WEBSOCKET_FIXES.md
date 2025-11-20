# WebSocket Connection Fixes

## Summary

This document outlines the comprehensive fixes implemented to resolve websocket connection issues in the GAL-X landing page application. These improvements ensure reliable Hot Module Replacement (HMR) across various development environments.

## Problems Addressed

### 1. Hard-coded Host Configuration
**Problem**: The original configuration used `host: 'localhost'` which doesn't work in:
- Docker containers
- WSL2 environments
- Cloud IDEs (GitHub Codespaces, Gitpod)
- Network/LAN development
- Proxied/tunneled environments (ngrok, Cloudflare Tunnel)

**Solution**: Implemented intelligent host detection that:
- Auto-detects cloud IDE environments (Codespaces, Gitpod)
- Falls back to localhost for local development
- Allows environment variable overrides for custom setups

### 2. Protocol Selection
**Problem**: Always using `ws://` protocol, which fails when:
- Accessing over HTTPS
- Using secure tunnels
- In production-like environments requiring TLS

**Solution**: Automatic protocol selection:
- Uses `ws://` for localhost development
- Uses `wss://` for remote hosts
- Allows manual override via `VITE_HMR_PROTOCOL`

### 3. Missing Timeout Configuration
**Problem**: No timeout settings, causing hung connections that never fail or retry

**Solution**: Added 30-second timeout with automatic retry logic

### 4. No Reconnection Logic
**Problem**: When the dev server restarts or connection drops, no automatic recovery

**Solution**: Implemented comprehensive reconnection handler with:
- Exponential backoff (1s → 30s max)
- Server health checks before reload
- Visual notifications for connection status
- Maximum 10 retry attempts before user intervention required

### 5. Container/VM Support
**Problem**: File watching doesn't work in Docker, VMs, or network drives

**Solution**: Added polling option via `VITE_USE_POLLING=true`

### 6. Proxy/Tunnel Support
**Problem**: When using ngrok or similar, client connects to different port than server listens on

**Solution**: Added `VITE_HMR_CLIENT_PORT` for separate client connection port

## Files Changed

### 1. `vite.config.ts`
**Changes**:
- Environment-aware HMR host detection
- Automatic protocol selection
- Added timeout configuration
- Polling support for containers
- Client port configuration
- Improved CORS and proxy settings
- Optimized dependency bundling

**Key Features**:
```typescript
hmr: {
  protocol: 'ws' | 'wss',  // Auto-selected based on environment
  host: hmrHost,            // Auto-detected or from env
  port: port,               // Configurable via VITE_HMR_PORT
  timeout: 30000,          // 30-second timeout
  overlay: true,           // Show error overlay
  clientPort: undefined,   // Optional client port
}
```

### 2. `src/utils/hmrConnectionHandler.ts` (New)
**Purpose**: Client-side reconnection and error handling

**Features**:
- Automatic reconnection with exponential backoff
- Visual status notifications
- Server health checks
- Manual reconnection trigger
- Debug mode support
- Cleanup on unmount

**Usage**:
```typescript
// Automatically initialized in development mode
import { hmrConnectionHandler } from './utils/hmrConnectionHandler';

// Check status
const status = hmrConnectionHandler.getStatus();

// Manual reconnection
hmrConnectionHandler.reconnect();

// Enable debug logs
localStorage.setItem('hmr_debug', 'true');
```

### 3. `src/main.tsx`
**Changes**:
- Added HMR connection handler initialization in development mode
- Graceful error handling if handler fails to load

### 4. `WEBSOCKET_CONFIGURATION.md` (New)
**Purpose**: Comprehensive configuration guide

**Contains**:
- Environment variable documentation
- Common environment setups (Docker, WSL2, cloud IDEs)
- Troubleshooting guide
- Architecture overview
- Testing instructions

## Configuration Examples

### Local Development (Default)
No configuration needed:
```bash
npm run dev
```

### Docker Development
```bash
# .env
VITE_HMR_HOST=host.docker.internal
VITE_USE_POLLING=true
```

### WSL2 Development
```bash
# .env
VITE_HMR_HOST=172.18.0.1  # Your Windows host IP
```

### HTTPS Development
```bash
# .env
VITE_HMR_PROTOCOL=wss
```

### Tunneled Development (ngrok, Cloudflare Tunnel)
```bash
# .env
VITE_HMR_HOST=your-app.ngrok.io
VITE_HMR_PROTOCOL=wss
VITE_HMR_CLIENT_PORT=443
```

### Network/LAN Development
```bash
# .env
VITE_HMR_HOST=192.168.1.100  # Your LAN IP
```

## Environment Variables

### New Variables Added

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_HMR_HOST` | `localhost` | WebSocket server host |
| `VITE_HMR_PROTOCOL` | `ws` / `wss` | WebSocket protocol |
| `VITE_HMR_PORT` | `5173` | WebSocket server port |
| `VITE_HMR_CLIENT_PORT` | Same as `VITE_HMR_PORT` | Client connection port |
| `VITE_USE_POLLING` | `false` | Enable file watching polling |
| `VITE_PORT` | `5173` | Dev server port |

## Testing

### 1. Test Local Development
```bash
npm run dev
```
Expected: Browser shows "✓ Connected" or no notification

### 2. Test Connection Loss
1. Start dev server
2. Stop dev server
3. Expected: "⟳ Reconnecting..." notification
4. Restart dev server
5. Expected: Page reloads and shows "✓ Connected"

### 3. Test Docker Environment
```bash
docker-compose up
```
Expected: HMR works with polling enabled

### 4. Test Network Access
```bash
# Start server
npm run dev

# Access from another device on network
http://YOUR_LAN_IP:5173
```
Expected: HMR works across network

### 5. Test Debug Mode
```javascript
// In browser console
localStorage.setItem('hmr_debug', 'true');
window.location.reload();
```
Expected: Detailed connection logs in console

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Browser Client                     │
│  ┌────────────────────────────────────────────────┐ │
│  │  React App                                      │ │
│  │  ┌────────────────────────────────────────┐   │ │
│  │  │  HMR Connection Handler                 │   │ │
│  │  │  - Monitors websocket status            │   │ │
│  │  │  - Handles reconnection                 │   │ │
│  │  │  - Shows notifications                  │   │ │
│  │  └────────────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────┘ │
│                       ↓ WebSocket (ws:// or wss://) │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│              Vite Dev Server (HMR)                   │
│  ┌────────────────────────────────────────────────┐ │
│  │  WebSocket Server                              │ │
│  │  - Environment-aware configuration             │ │
│  │  - Timeout handling                            │ │
│  │  - Polling support                             │ │
│  │  - CORS configuration                          │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

## Benefits

### Developer Experience
✅ Works out-of-the-box in most environments
✅ Clear visual feedback for connection status
✅ Automatic recovery from temporary network issues
✅ Helpful error messages with actionable guidance
✅ Debug mode for troubleshooting

### Reliability
✅ Handles transient network failures
✅ Exponential backoff prevents server overload
✅ Health checks before reconnection
✅ Maximum retry limit prevents infinite loops

### Flexibility
✅ Environment variable configuration
✅ Auto-detection for common scenarios
✅ Support for proxied/tunneled environments
✅ Works in containers and VMs

### Performance
✅ Optimized dependency bundling
✅ Configurable polling intervals
✅ Efficient reconnection strategy
✅ Minimal overhead in production builds

## Troubleshooting

### Connection Failed Errors
1. Check browser console for specific error
2. Verify dev server is running: `curl http://localhost:5173`
3. Check firewall isn't blocking port 5173
4. Try enabling debug mode: `localStorage.setItem('hmr_debug', 'true')`

### HMR Not Working in Docker
1. Ensure `VITE_USE_POLLING=true` is set
2. Verify `VITE_HMR_HOST=host.docker.internal`
3. Check port mapping in docker-compose.yml

### CORS Errors
1. Verify `CORS_ORIGIN` in backend matches frontend URL
2. Check `credentials: true` in CORS config
3. Ensure protocol matches (http/https)

### Mixed Content Errors
1. If accessing via HTTPS, set `VITE_HMR_PROTOCOL=wss`
2. Ensure all resources load over HTTPS
3. Check browser security settings

## Future Improvements

Potential enhancements for future versions:

1. **WebSocket Compression**: Enable compression for large payloads
2. **Connection Quality Metrics**: Track and report connection quality
3. **Adaptive Polling**: Auto-detect when polling is needed
4. **Custom Retry Strategies**: Per-environment retry configurations
5. **Service Worker Integration**: Offline-first development experience
6. **Mobile Development Support**: Better support for mobile device testing

## References

- [Vite Server Options](https://vitejs.dev/config/server-options.html)
- [Vite HMR API](https://vitejs.dev/guide/api-hmr.html)
- [WebSocket Protocol (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [Docker Networking](https://docs.docker.com/network/)
- [WSL2 Networking](https://docs.microsoft.com/en-us/windows/wsl/networking)

## Changelog

### 2025-11-20
- ✅ Implemented environment-aware HMR host detection
- ✅ Added automatic protocol selection (ws/wss)
- ✅ Created client-side reconnection handler
- ✅ Added timeout and retry configuration
- ✅ Implemented visual connection status notifications
- ✅ Added polling support for containers/VMs
- ✅ Created comprehensive configuration documentation
- ✅ Added debug mode for troubleshooting
- ✅ Optimized dependency bundling
- ✅ Added proxy support for API calls


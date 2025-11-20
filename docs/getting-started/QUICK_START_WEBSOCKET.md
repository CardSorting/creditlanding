# WebSocket Quick Start Guide

This is a quick reference for the websocket/HMR configuration improvements.

## 🚀 Quick Start

### For Most Developers (Local Dev)
**Nothing to do!** Just run:
```bash
npm run dev
```

The defaults work automatically. You'll see HMR updates without any configuration.

---

## 🐳 Docker Users

Add to your `.env`:
```bash
VITE_HMR_HOST=host.docker.internal
VITE_USE_POLLING=true
```

Or in `docker-compose.yml`:
```yaml
environment:
  - VITE_HMR_HOST=host.docker.internal
  - VITE_USE_POLLING=true
```

---

## 🪟 WSL2 Users

Find your Windows host IP:
```bash
# In WSL2
ip route show | grep -i default | awk '{ print $3}'
```

Add to `.env`:
```bash
VITE_HMR_HOST=172.18.0.1  # Use your actual Windows IP
```

---

## 🔒 HTTPS Development

Add to `.env`:
```bash
VITE_HMR_PROTOCOL=wss
```

---

## 🌐 Network/LAN Development

Find your IP:
```bash
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig
```

Add to `.env`:
```bash
VITE_HMR_HOST=192.168.1.100  # Use your actual LAN IP
```

---

## 🔗 Tunneled Development (ngrok, etc.)

Add to `.env`:
```bash
VITE_HMR_HOST=your-app.ngrok.io
VITE_HMR_PROTOCOL=wss
VITE_HMR_CLIENT_PORT=443
```

---

## 🐛 Debug Mode

Enable detailed connection logs:
```javascript
// In browser console
localStorage.setItem('hmr_debug', 'true');
window.location.reload();
```

Access the handler:
```javascript
// In browser console
window.hmrConnectionHandler.getStatus()
window.hmrConnectionHandler.reconnect()
```

---

## ✅ What You Get

### Automatic Features
- ✅ Works in Docker, WSL2, cloud IDEs
- ✅ Auto-reconnects on connection loss
- ✅ Visual connection status
- ✅ Exponential backoff retry
- ✅ Server health checks
- ✅ File watching in containers (polling)

### Connection Status Notifications
You'll see toast notifications:
- **✓ Connected** - Connection restored (green)
- **⟳ Reconnecting...** - Attempting to reconnect (yellow)
- **⚠️ Connection lost** - Max retries exceeded (red)

---

## 🔧 Environment Variables

| Variable | Example | When to Use |
|----------|---------|-------------|
| `VITE_HMR_HOST` | `localhost` | Custom host |
| `VITE_HMR_PROTOCOL` | `ws` or `wss` | HTTPS sites |
| `VITE_HMR_PORT` | `5173` | Custom port |
| `VITE_HMR_CLIENT_PORT` | `443` | Proxied environments |
| `VITE_USE_POLLING` | `true` | Docker/VM/Network drives |

---

## 🆘 Troubleshooting

### HMR Not Working?

**1. Check the dev server is running:**
```bash
curl http://localhost:5173
```

**2. Check browser console for errors:**
- Look for `WebSocket connection failed`
- Note the error message

**3. Enable debug mode:**
```javascript
localStorage.setItem('hmr_debug', 'true');
window.location.reload();
```

**4. Common fixes:**

| Problem | Solution |
|---------|----------|
| "WebSocket connection failed" | Check if dev server is running |
| Works locally but not in Docker | Add `VITE_USE_POLLING=true` |
| Works but slow in Docker | Polling is working (expected) |
| CORS errors | Check backend `CORS_ORIGIN` setting |
| Mixed content errors | Use `VITE_HMR_PROTOCOL=wss` |
| Connection timeout | Check firewall/proxy settings |

---

## 📚 Full Documentation

For detailed information, see:
- **[WebSocket Configuration](../websocket/WEBSOCKET_CONFIGURATION.md)** - Complete configuration guide
- **[WebSocket Fixes](../websocket/WEBSOCKET_FIXES.md)** - Technical implementation details

---

## 🧪 Test Your Setup

### 1. Test Basic Connection
```bash
npm run dev
```
✅ Should see: `VITE ready in X ms`

### 2. Test Hot Reload
1. Edit any `.tsx` file
2. Save
✅ Should see changes instantly without full refresh

### 3. Test Reconnection
1. Start dev server
2. Stop server (Ctrl+C)
3. Wait 2 seconds
4. Restart server
✅ Should see "⟳ Reconnecting..." then "✓ Connected"

### 4. Test Error Overlay
1. Add a syntax error to any file
2. Save
✅ Should see error overlay with details

---

## 💡 Tips

1. **First time setup?** Defaults work for 90% of cases
2. **Docker user?** Just add polling, that's it
3. **Remote development?** Cloud IDEs auto-detect
4. **Need help?** Enable debug mode first

---

## 🎯 Common Scenarios

### "Just want local dev"
```bash
npm run dev
```
Done! 🎉

### "Need to access from phone on same WiFi"
```bash
# .env
VITE_HMR_HOST=192.168.1.100  # Your computer's IP

npm run dev
# Visit from phone: http://192.168.1.100:5173
```

### "Using Docker Compose"
```yaml
# docker-compose.yml
services:
  app:
    environment:
      - VITE_HMR_HOST=host.docker.internal
      - VITE_USE_POLLING=true
    ports:
      - "5173:5173"
```

### "Want to share via tunnel"
```bash
# Start tunnel
ngrok http 5173

# .env
VITE_HMR_HOST=abc123.ngrok.io
VITE_HMR_PROTOCOL=wss
VITE_HMR_CLIENT_PORT=443

npm run dev
```

---

## 🎓 Understanding the Setup

```
Your Browser
    ↓ WebSocket (ws:// or wss://)
    ↓ (Shows connection status)
    ↓
Vite Dev Server
    ↓ (Watches files)
    ↓ (Sends updates)
    ↓
Your React App
    ✨ Updates instantly!
```

**What happens:**
1. Vite watches your files
2. You save a change
3. Vite sends update via WebSocket
4. Browser applies change (no refresh!)
5. If connection drops, auto-reconnects

---

## ⚡ Performance Tips

### For Docker users:
- Polling is slower but necessary
- Reduce polling interval if too slow:
  ```typescript
  // vite.config.ts
  watch: { interval: 200 } // Default is 100
  ```

### For large projects:
- Use `force: true` to re-optimize on start
- Already configured in `vite.config.ts`

### For remote development:
- Use `wss://` for security
- Enable compression (future enhancement)

---

## 📞 Support

If you're still having issues:

1. Check full docs: [WebSocket Configuration](../websocket/WEBSOCKET_CONFIGURATION.md)
2. Enable debug mode
3. Check browser console
4. Check dev server output
5. Review error messages

Common issues are covered in the troubleshooting guide.

---

**Last Updated**: 2025-11-20
**Version**: 1.0.0


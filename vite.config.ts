import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const isDevelopment = mode === 'development';
  
  // Determine the appropriate host for HMR
  // Use environment variable if set, otherwise use sensible defaults
  const hmrHost = env.VITE_HMR_HOST || 
                  (typeof process.env.CODESPACES !== 'undefined' ? process.env.CODESPACE_NAME : undefined) ||
                  (typeof process.env.GITPOD_WORKSPACE_URL !== 'undefined' ? new URL(process.env.GITPOD_WORKSPACE_URL).hostname : undefined) ||
                  'localhost';
  
  // Determine protocol based on environment
  const hmrProtocol = env.VITE_HMR_PROTOCOL || (hmrHost === 'localhost' ? 'ws' : 'wss');
  
  // Get port from environment or use default
  const port = parseInt(env.VITE_PORT || '5173', 10);
  
  return {
    plugins: [react()],
    server: {
      port,
      host: true, // Listen on all addresses including LAN
      strictPort: false, // Allow fallback to next available port
      // CORS configuration for development
      cors: true,
      // Websocket configuration with robust settings
      hmr: {
        protocol: hmrProtocol as 'ws' | 'wss',
        host: hmrHost,
        port: env.VITE_HMR_PORT ? parseInt(env.VITE_HMR_PORT, 10) : port,
        // Client port for proxied environments
        clientPort: env.VITE_HMR_CLIENT_PORT ? parseInt(env.VITE_HMR_CLIENT_PORT, 10) : undefined,
        overlay: true,
      },
      // Improve watch performance
      watch: {
        usePolling: env.VITE_USE_POLLING === 'true',
        interval: 100,
      },
      // Proxy configuration for API calls during development
      proxy: env.VITE_API_URL ? {
        '/api': {
          target: env.VITE_API_URL,
          changeOrigin: true,
          secure: false,
          ws: true, // Enable websocket proxying if needed
        }
      } : undefined,
    },
    // Preview server configuration
    preview: {
      port: port + 1,
      host: true,
      strictPort: false,
      cors: true,
    },
    // Environment variable configuration
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || 'http://localhost:3000'),
    },
    // Optimize dependency pre-bundling
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-router-dom'],
      // Force re-optimization on server start in development
      force: isDevelopment,
    },
    // Build configuration
    build: {
      // Increase chunk size warning limit
      chunkSizeWarningLimit: 1000,
      // Suppress Tailwind warnings during build
      logLevel: env.VITE_SUPPRESS_TAILWIND_WARNINGS === 'true' ? 'error' : 'warn',
      // Improve build performance and code splitting
      cssCodeSplit: true, // Enable CSS code splitting for better performance
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            // Vendor chunks
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
                return 'react-vendor';
              }
              if (id.includes('@stackframe')) {
                return 'stackframe-vendor';
              }
              // Other vendor libraries
              return 'vendor';
            }
            // Split large components into separate chunks
            if (id.includes('components/landing')) {
              return 'landing-components';
            }
            if (id.includes('components/marketplace')) {
              return 'marketplace-components';
            }
            // Split contexts into separate chunk (they're not needed immediately)
            if (id.includes('contexts/') && !id.includes('AuthContext')) {
              return 'contexts';
            }
          },
        },
        onwarn(warning, warn) {
          // Suppress Tailwind-specific warnings if enabled
          if (env.VITE_SUPPRESS_TAILWIND_WARNINGS === 'true') {
            if (warning.message && (
              warning.message.includes('tailwind') ||
              warning.message.includes('@tailwindcss') ||
              warning.message.includes('unused')
            )) {
              return;
            }
          }
          warn(warning);
        },
      },
    },
  };
});

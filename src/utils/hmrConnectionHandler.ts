/**
 * HMR Connection Handler (Next.js Compatible)
 * 
 * Provides connection status monitoring for Next.js Fast Refresh.
 * Note: Next.js Fast Refresh works automatically, but this handler provides
 * status monitoring and debugging capabilities for development.
 */

interface HMRConnectionOptions {
  /** Maximum number of reconnection attempts before giving up */
  maxReconnectAttempts?: number;
  /** Initial delay before reconnection attempt (ms) */
  reconnectDelay?: number;
  /** Maximum delay between reconnection attempts (ms) */
  maxReconnectDelay?: number;
  /** Show toast notifications for connection status */
  showNotifications?: boolean;
  /** Log connection events to console */
  debug?: boolean;
}

class HMRConnectionHandler {
  private reconnectAttempts = 0;
  private reconnectTimer: number | null = null;
  private isConnected = false;
  private notificationElement: HTMLDivElement | null = null;

  private options: Required<HMRConnectionOptions> = {
    maxReconnectAttempts: 10,
    reconnectDelay: 1000,
    maxReconnectDelay: 30000,
    showNotifications: true,
    debug: false,
  };

  constructor(options: HMRConnectionOptions = {}) {
    this.options = { ...this.options, ...options };
    
    // Only initialize in development mode
    if (process.env.NODE_ENV === 'development') {
      this.initialize();
    }
  }

  private initialize(): void {
    this.log('Initializing HMR connection handler');
    
    // Note: Next.js uses Fast Refresh instead of Vite HMR
    // This handler is kept for compatibility but Next.js handles HMR automatically
    // In Next.js, Fast Refresh works automatically without manual connection handling
    
    // Check if already connected (for Next.js dev server)
    if (this.isNextDevConnected()) {
      this.handleConnect();
    }

    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !this.isConnected) {
        this.log('Page became visible, checking connection...');
        this.attemptReconnect();
      }
    });

    // Handle online/offline events
    window.addEventListener('online', () => {
      this.log('Network came online');
      if (!this.isConnected) {
        this.attemptReconnect();
      }
    });

    window.addEventListener('offline', () => {
      this.log('Network went offline');
      this.handleDisconnect();
    });
  }

  private isNextDevConnected(): boolean {
    // Check if Next.js dev server is connected
    // Next.js Fast Refresh works automatically, so we assume connected if in dev mode
    return process.env.NODE_ENV === 'development';
  }

  private handleConnect(): void {
    this.log('HMR connected');
    this.isConnected = true;
    this.reconnectAttempts = 0;
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.hideNotification();
    
    // Show brief success notification if there were previous connection issues
    if (this.reconnectAttempts > 0) {
      this.showNotification('✓ Connected', 'success', 2000);
    }
  }

  private handleDisconnect(): void {
    this.log('HMR disconnected');
    this.isConnected = false;
    
    // Don't attempt reconnect if we've exceeded max attempts
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      this.showNotification(
        '⚠️ HMR connection lost. Please refresh the page.',
        'error',
        0
      );
      return;
    }

    this.showNotification(
      '⟳ Reconnecting...',
      'warning',
      0
    );

    this.attemptReconnect();
  }

  private attemptReconnect(): void {
    if (this.reconnectTimer) {
      return; // Already attempting to reconnect
    }

    this.reconnectAttempts++;
    
    // Calculate delay with exponential backoff
    const delay = Math.min(
      this.options.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.options.maxReconnectDelay
    );

    this.log(`Reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      
      // Try to reconnect by reloading the page
      // Vite will automatically attempt to reconnect the websocket
      if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
        this.showNotification(
          '⚠️ Could not reconnect. Please refresh the page.',
          'error',
          0
        );
      } else {
        // Ping the dev server to check if it's back up
        this.checkServerHealth().then(isHealthy => {
          if (isHealthy) {
            this.log('Server is healthy, reloading page...');
            window.location.reload();
          } else {
            this.log('Server not responding, will retry...');
            this.attemptReconnect();
          }
        });
      }
    }, delay);
  }

  private async checkServerHealth(): Promise<boolean> {
    try {
      const response = await fetch('/', {
        method: 'HEAD',
        cache: 'no-store',
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private showNotification(message: string, type: 'success' | 'warning' | 'error', duration: number): void {
    if (!this.options.showNotifications) {
      return;
    }

    // Remove existing notification
    this.hideNotification();

    // Create notification element
    this.notificationElement = document.createElement('div');
    this.notificationElement.textContent = message;
    
    // Apply styles
    const colors = {
      success: { bg: '#10b981', text: '#ffffff' },
      warning: { bg: '#f59e0b', text: '#ffffff' },
      error: { bg: '#ef4444', text: '#ffffff' },
    };

    Object.assign(this.notificationElement.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      padding: '12px 20px',
      backgroundColor: colors[type].bg,
      color: colors[type].text,
      borderRadius: '8px',
      fontSize: '14px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontWeight: '500',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      zIndex: '999999',
      transition: 'all 0.3s ease',
      animation: 'slideIn 0.3s ease',
    });

    // Add animation keyframes
    if (!document.getElementById('hmr-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'hmr-notification-styles';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(this.notificationElement);

    // Auto-hide after duration (0 = don't hide)
    if (duration > 0) {
      setTimeout(() => {
        this.hideNotification();
      }, duration);
    }
  }

  private hideNotification(): void {
    if (this.notificationElement) {
      this.notificationElement.style.transform = 'translateX(400px)';
      this.notificationElement.style.opacity = '0';
      
      setTimeout(() => {
        if (this.notificationElement) {
          this.notificationElement.remove();
          this.notificationElement = null;
        }
      }, 300);
    }
  }

  private log(message: string, ...args: any[]): void {
    if (this.options.debug) {
      console.log(`[HMR Handler] ${message}`, ...args);
    }
  }

  /**
   * Manually trigger a reconnection attempt
   */
  public reconnect(): void {
    this.log('Manual reconnection triggered');
    this.reconnectAttempts = 0;
    this.attemptReconnect();
  }

  /**
   * Get current connection status
   */
  public getStatus(): { connected: boolean; attempts: number } {
    return {
      connected: this.isConnected,
      attempts: this.reconnectAttempts,
    };
  }

  /**
   * Cleanup and remove event listeners
   */
  public destroy(): void {
    this.log('Destroying HMR connection handler');
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    
    this.hideNotification();
  }
}

// Export singleton instance
export const hmrConnectionHandler = new HMRConnectionHandler({
  showNotifications: true,
  debug: process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && localStorage.getItem('hmr_debug') === 'true',
});

// For debugging: window.hmrDebug = true in console to enable debug logs
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  (window as any).hmrConnectionHandler = hmrConnectionHandler;
  console.log('[HMR] Connection handler initialized. Use window.hmrConnectionHandler to access it.');
}

export default hmrConnectionHandler;


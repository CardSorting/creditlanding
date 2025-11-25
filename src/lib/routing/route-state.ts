/**
 * Route State Manager
 *
 * Centralized state management for routing system.
 * Tracks current route, navigation history, and route state.
 * Implements singleton pattern for single source of truth.
 */

import type { RouteDefinition, RouteState, RouteEvent, RouteEventType } from './route-types';
import { RouteEventType } from './route-types';

/**
 * Route state manager
 * Singleton pattern for centralized state
 */
class RouteStateManager {
  private state: RouteState = {
    currentRoute: null,
    previousRoute: null,
    isLoading: false,
    error: null,
  };

  private listeners: Set<(state: RouteState) => void> = new Set();
  private eventListeners: Map<RouteEventType, Set<(event: RouteEvent) => void>> = new Map();

  /**
   * Get current state
   */
  getState(): RouteState {
    return { ...this.state };
  }

  /**
   * Set current route
   */
  setRoute(route: RouteDefinition | null): void {
    const previousRoute = this.state.currentRoute;

    this.state = {
      ...this.state,
      previousRoute,
      currentRoute: route,
      error: null,
    };

    this.notifyListeners();

    // Emit route events
    if (previousRoute) {
      this.emitEvent({
        type: RouteEventType.ROUTE_LEAVE,
        route: previousRoute,
        timestamp: Date.now(),
      });
    }

    if (route) {
      this.emitEvent({
        type: RouteEventType.ROUTE_ENTER,
        route,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Set loading state
   */
  setLoading(loading: boolean): void {
    this.state = {
      ...this.state,
      isLoading: loading,
    };

    this.notifyListeners();
  }

  /**
   * Set error state
   */
  setError(error: Error | null): void {
    this.state = {
      ...this.state,
      error,
      isLoading: false,
    };

    this.notifyListeners();

    if (error && this.state.currentRoute) {
      this.emitEvent({
        type: RouteEventType.ROUTE_ERROR,
        route: this.state.currentRoute,
        timestamp: Date.now(),
        payload: { error: error.message },
      });
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: RouteState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Subscribe to route events
   */
  onEvent(eventType: RouteEventType, listener: (event: RouteEvent) => void): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }

    this.eventListeners.get(eventType)!.add(listener);

    return () => {
      this.eventListeners.get(eventType)?.delete(listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      try {
        listener(this.state);
      } catch (error) {
        console.error('[RouteStateManager] Listener error:', error);
      }
    });
  }

  /**
   * Emit route event
   */
  private emitEvent(event: RouteEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(event);
        } catch (error) {
          console.error('[RouteStateManager] Event listener error:', error);
        }
      });
    }
  }

  /**
   * Reset state
   */
  reset(): void {
    this.state = {
      currentRoute: null,
      previousRoute: null,
      isLoading: false,
      error: null,
    };

    this.notifyListeners();
  }
}

/**
 * Singleton instance
 */
export const routeStateManager = new RouteStateManager();

/**
 * Hook-like function to get current route state
 * (For use in React components)
 */
export function useRouteState(): RouteState {
  return routeStateManager.getState();
}

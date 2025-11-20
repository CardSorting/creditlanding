/**
 * Circular Dependency Guard
 * 
 * Utility to detect and prevent circular dependencies at runtime.
 * This helps catch circular dependency issues during development.
 */

type ModulePath = string;
type ImportChain = ModulePath[];

class CircularDependencyDetector {
  private importChains: Map<ModulePath, ImportChain> = new Map();
  private readonly maxChainLength = 20; // Prevent infinite loops

  /**
   * Track an import to detect circular dependencies
   * Call this at the start of each module's initialization
   */
  trackImport(modulePath: ModulePath, importedFrom?: ModulePath): void {
    if (!importedFrom) {
      // Root import, start new chain
      this.importChains.set(modulePath, [modulePath]);
      return;
    }

    const parentChain = this.importChains.get(importedFrom);
    if (!parentChain) {
      // Parent not tracked, start new chain
      this.importChains.set(modulePath, [importedFrom, modulePath]);
      return;
    }

    // Check for circular dependency
    if (parentChain.includes(modulePath)) {
      const cycle = [...parentChain.slice(parentChain.indexOf(modulePath)), modulePath];
      const error = new Error(
        `Circular dependency detected: ${cycle.join(' -> ')}`
      );
      console.error('🚨 CIRCULAR DEPENDENCY DETECTED:', {
        cycle,
        fullChain: [...parentChain, modulePath],
      });
      throw error;
    }

    // Extend chain
    const newChain = [...parentChain, modulePath];
    if (newChain.length > this.maxChainLength) {
      throw new Error(
        `Import chain too long (${newChain.length}), possible circular dependency: ${newChain.join(' -> ')}`
      );
    }

    this.importChains.set(modulePath, newChain);
  }

  /**
   * Clear tracking for a module (useful for testing)
   */
  clear(): void {
    this.importChains.clear();
  }

  /**
   * Get current import chains (for debugging)
   */
  getChains(): Map<ModulePath, ImportChain> {
    return new Map(this.importChains);
  }
}

// Singleton instance
export const circularDependencyDetector = new CircularDependencyDetector();

/**
 * Decorator/helper to track imports in critical modules
 * 
 * Usage:
 * ```typescript
 * import { trackModuleImport } from './circularDependencyGuard';
 * trackModuleImport(__filename, 'config');
 * ```
 */
export function trackModuleImport(
  modulePath: string,
  importedModule: string,
  importedFrom?: string
): void {
  if (process.env.NODE_ENV === 'development') {
    circularDependencyDetector.trackImport(modulePath, importedFrom);
  }
}

/**
 * Architecture rules to prevent circular dependencies:
 * 
 * 1. **Dependency Hierarchy:**
 *    - Infrastructure layer (config, database) → NO dependencies on shared/utils
 *    - Shared/utils → Can depend on infrastructure/config ONLY for non-logging utilities
 *    - Logger → Should NOT import config at module initialization
 *    - Config → Can import from shared/utils ONLY if those utils don't import logger
 * 
 * 2. **Safe Import Patterns:**
 *    - Use lazy imports (dynamic import()) for optional dependencies
 *    - Use environment variables directly instead of config when initializing core modules
 *    - Use dependency injection pattern for services that need both config and logger
 * 
 * 3. **Forbidden Patterns:**
 *    - Logger importing config at top-level
 *    - Config importing anything that imports logger
 *    - Shared utilities importing logger if they're imported by config
 * 
 * 4. **Safe Alternatives:**
 *    - Use console.log/error for initialization logging
 *    - Use lazy config loading (read env vars directly)
 *    - Use sync functions to update modules after initialization
 */


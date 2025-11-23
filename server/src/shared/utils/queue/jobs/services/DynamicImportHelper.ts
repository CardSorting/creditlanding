/**
 * Dynamic Import Helper
 * Type-safe helper for dynamic imports in service registrations
 * Resolves TypeScript module resolution issues with dynamic imports
 */

/**
 * Type-safe dynamic import helper
 * Wraps dynamic imports to provide better type safety and error handling
 */
export async function dynamicImport<T = any>(modulePath: string): Promise<T> {
  try {
    // Use type assertion to handle dynamic imports
    // TypeScript can't statically analyze these, but they work at runtime
    const module = await import(modulePath as any);
    return module as T;
  } catch (error) {
    throw new Error(
      `Failed to dynamically import module "${modulePath}": ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Helper to extract default or named export
 */
export async function getServiceExport<T = any>(
  modulePath: string,
  exportName?: string
): Promise<T> {
  const module = await dynamicImport<any>(modulePath);
  
  if (exportName) {
    if (!(exportName in module)) {
      throw new Error(`Export "${exportName}" not found in module "${modulePath}"`);
    }
    return module[exportName] as T;
  }
  
  // Try default export first, then named export
  return (module.default || module) as T;
}


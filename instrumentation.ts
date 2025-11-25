/**
 * Next.js Instrumentation Hook
 * This file runs once when the Next.js server starts
 * Use this to initialize server-side services, background jobs, etc.
 * 
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */

export async function register() {
  // Skip initialization during build phase to improve build speed
  // Only initialize when actually running the server
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return; // Skip during build
  }

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Only run on Node.js runtime (not edge)
    const { initializeServer } = await import('./src/lib/server/server-init');
    
    // Initialize server services
    initializeServer().catch((error) => {
      console.error('Failed to initialize server:', error);
      // Don't throw - allow server to start even if initialization fails
    });
  }
}


import { NextResponse } from 'next/server';

/**
 * Health check route handler
 * Used for monitoring and load balancer health checks
 */
export const dynamic = 'force-dynamic'; // Always run dynamically for accurate health status
export const revalidate = 0; // Never cache health checks

export async function GET() {
  return NextResponse.json(
    { 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
    { 
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}


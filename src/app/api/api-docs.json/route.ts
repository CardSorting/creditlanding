import { NextResponse } from 'next/server';
import { getOpenApiSpec } from '@/lib/server/api/openapi/generator';

/**
 * GET /api/api-docs.json
 * Returns OpenAPI 3.0 specification in JSON format
 * This endpoint can be used by Swagger UI, Postman, or other API documentation tools
 */
export async function GET() {
  try {
    const spec = getOpenApiSpec();
    
    return NextResponse.json(spec, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600', // Cache for 5 minutes
      },
    });
  } catch (error) {
    console.error('Error generating OpenAPI spec:', error);
    
    return NextResponse.json(
      {
        error: 'Failed to generate API documentation',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Route segment config
export const dynamic = 'force-dynamic'; // Always generate fresh spec
export const revalidate = 300; // Revalidate every 5 minutes


import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Middleware
 * Runs on the edge before the request is completed
 * Used for authentication checks, redirects, and request modifications
 * 
 * @see https://nextjs.org/docs/app/building-your-application/routing/middleware
 */

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/sign-in',
  '/sign-up',
  '/privacy',
  '/terms',
  '/support',
  '/home',
  '/cardluxe',
] as const;

// Legacy routes that should redirect (temporary for backward compatibility)
// TODO: Remove after ensuring all external links/bookmarks are updated
const LEGACY_ROUTES: Record<string, string> = {
  '/signin': '/sign-in',
  '/signup': '/sign-up',
};

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function getLegacyRedirect(pathname: string): string | null {
  return LEGACY_ROUTES[pathname] || null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Health check - allow without authentication
  if (pathname === '/health') {
    return NextResponse.next();
  }

  // Stack Auth handler routes - allow without authentication
  if (pathname.startsWith('/handler')) {
    return NextResponse.next();
  }

  // Handle legacy route redirects
  const legacyRedirect = getLegacyRedirect(pathname);
  if (legacyRedirect) {
    return NextResponse.redirect(new URL(legacyRedirect, request.url));
  }

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Protected routes - authentication check happens in ProtectedRoute component
  // Middleware can be extended here for additional checks (e.g., rate limiting, geo-blocking)
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};


import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Middleware
 * Runs on the edge before the request is completed
 * Used for authentication checks, redirects, and request modifications
 * 
 * Note: Full token verification happens client-side via ProtectedRoute component
 * This middleware provides lightweight cookie-based checks for better performance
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

// Admin routes that require admin role (checked in ProtectedRoute, but middleware can redirect)
const ADMIN_ROUTES = [
  '/admin',
] as const;

// Auth routes (sign-in, sign-up) - redirect authenticated users away
const AUTH_ROUTES = [
  '/sign-in',
  '/sign-up',
] as const;

// Legacy routes that should redirect (temporary for backward compatibility)
// TODO: Remove after ensuring all external links/bookmarks are updated
const LEGACY_ROUTES: Record<string, string> = {
  '/signin': '/sign-in',
  '/signup': '/sign-up',
};

// Stack Auth cookie names
const STACK_AUTH_COOKIES = [
  'stack-access-token',
  'stack_refresh_token',
  'stack-access-token.sig',
  'stack_refresh_token.sig',
] as const;

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

// Admin route check - currently unused but kept for future use
// function isAdminRoute(pathname: string): boolean {
//   return ADMIN_ROUTES.some(
//     (route) => pathname === route || pathname.startsWith(`${route}/`)
//   );
// }

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function getLegacyRedirect(pathname: string): string | null {
  return LEGACY_ROUTES[pathname] || null;
}

/**
 * Check if user appears to be authenticated based on Stack Auth cookies
 * This is a lightweight check - full verification happens client-side
 */
function hasAuthCookies(request: NextRequest): boolean {
  return STACK_AUTH_COOKIES.some((cookieName) => {
    const cookie = request.cookies.get(cookieName);
    return cookie !== undefined && cookie.value !== '';
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuth = hasAuthCookies(request);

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

  // Redirect authenticated users away from auth pages (sign-in, sign-up)
  if (isAuthRoute(pathname) && hasAuth) {
    const redirectTo = request.nextUrl.searchParams.get('redirect') || '/';
    return NextResponse.redirect(new URL(redirectTo, request.url));
  }

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Protected routes - authentication check happens in ProtectedRoute component
  // Middleware provides lightweight cookie check for better UX
  // Full token verification and role checks happen client-side
  
  // Optional: Add security headers for protected routes
  const response = NextResponse.next();
  
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes - handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};


import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Protected routes that require authentication.
 * All routes under /dashboard and /admin need auth.
 */
const PROTECTED_PATTERNS = ['/dashboard', '/admin', '/profile'];

/**
 * Public routes that should redirect to dashboard if already authenticated.
 */
const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];

/**
 * Middleware — runs on every request.
 *
 * Checks for an `auth` cookie (set by the client-side auth store)
 * to determine if the user is authenticated.
 *
 * - Protected routes without auth cookie → redirect to /login
 * - Auth routes with auth cookie → redirect to /dashboard
 */
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Skip middleware for API routes, static files, and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const hasAuthCookie = request.cookies.has('auth');
  const isProtected = PROTECTED_PATTERNS.some((p) => pathname.startsWith(p));
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname === r);

  // Protected route without auth → redirect to login
  if (isProtected && !hasAuthCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('returnUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Auth route WITH auth → redirect to dashboard
  if (isAuthRoute && hasAuthCookie) {
    const returnUrl = searchParams.get('returnUrl');
    const dashboardUrl = new URL(returnUrl || '/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image).*)',
  ],
};

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('farmerp_token')?.value;
  const { pathname } = request.nextUrl;

  // Paths that require authentication
  const isProtectedPath = pathname.startsWith('/dashboard') || 
                          pathname.startsWith('/agricopilot') ||
                          pathname.startsWith('/farms') ||
                          pathname.startsWith('/digitaltwin') ||
                          pathname.startsWith('/fields') ||
                          pathname.startsWith('/crops') ||
                          pathname.startsWith('/livestock') ||
                          pathname.startsWith('/marketplace') ||
                          pathname.startsWith('/storage') ||
                          pathname.startsWith('/inventory') ||
                          pathname.startsWith('/finance') ||
                          pathname.startsWith('/equipment') ||
                          pathname.startsWith('/workforce') ||
                          pathname.startsWith('/tasks') ||
                          pathname.startsWith('/weather') ||
                          pathname.startsWith('/reports') ||
                          pathname.startsWith('/alerts') ||
                          pathname.startsWith('/settings') ||
                          pathname.startsWith('/profile') ||
                          pathname.startsWith('/register/wizard');

  // Paths that should not be accessed if logged in
  const isAuthPath = pathname === '/login' || pathname === '/register' || pathname === '/forgot-password';

  if (!token && isProtectedPath) {
    // Redirect to login page
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (token && isAuthPath) {
    // Redirect to dashboard page
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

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
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

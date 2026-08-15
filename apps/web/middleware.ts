import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('farmerp_token')?.value;
  const onboardedCookie = request.cookies.get('agrifamm_onboarded')?.value;
  // If cookie is not explicitly set to 'false', default to true for existing sessions without cookie
  const isOnboarded = onboardedCookie !== 'false';

  const { pathname, search } = request.nextUrl;

  // Paths that require authentication
  const isWizardPath = pathname === '/register/wizard';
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
                          isWizardPath;

  // Paths accessible only to guests
  const isAuthPath = pathname === '/login' || pathname === '/register' || pathname === '/forgot-password';

  // 1. Unauthenticated users accessing protected routes -> Redirect to Login
  if (!token && isProtectedPath) {
    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/dashboard') {
      loginUrl.searchParams.set('redirect', pathname + search);
    }
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated users accessing dashboard routes without completing onboarding -> Force Wizard
  if (token && isProtectedPath && !isWizardPath && !isOnboarded) {
    const wizardUrl = new URL('/register/wizard', request.url);
    return NextResponse.redirect(wizardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

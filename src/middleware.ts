import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;

  // Protected paths
  const isProtectedPath = pathname.startsWith('/dashboard') || 
                          pathname.startsWith('/create') || 
                          pathname.startsWith('/debate');

  // Auth paths
  const isAuthPath = pathname.startsWith('/login') || pathname.startsWith('/register');

  if (isProtectedPath && !token) {
    // Redirect to login if trying to access protected route without token
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (isAuthPath && token) {
    // Redirect to dashboard if trying to access login/register with token
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/create/:path*',
    '/debate/:path*',
    '/login',
    '/register',
  ],
};

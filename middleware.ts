import { getUserFromToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const allowedRoles: { [key: string]: string[] } = {
  '/dashboard': ['superadmin'],
  '/users': ['admin', 'superadmin'],
  '/tasks': ['employee'],
  '/settings': ['admin', 'superadmin', 'employee'],
};

// Public routes that should redirect to dashboard if already authenticated
const publicRoutes = [
  '/login',
  '/signup',
  '/forgot-password',
  '/admin/',
  '/',
  '/admin/roles',
  '/admin/warehouse',
  '/admin/cameras',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  const user = await getUserFromToken(token);
  if (!user || !user.role) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  // Check role access
  const rolesForRoute = allowedRoles[pathname] || [];
  if (!rolesForRoute.includes(user.role)) {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images).*)'],
};

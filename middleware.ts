import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getUserFromToken } from '@/lib/auth';

// Routes that do not require auth
const publicRoutes = new Set<string>([
  '/',
  '/login',
  '/verify-otp',
  '/signup',
  '/forgot-password',
  '/unauthorized',
]);

// Role rules defined by path prefix (use longest-prefix match)
const roleRules: Record<string, string[]> = {
  '/admin': ['superadmin', 'admin'],
  '/admin/roles': ['superadmin', 'admin'],
  '/admin/warehouse': ['superadmin', 'admin'],
  '/admin/cameras': ['superadmin', 'admin'],
  '/users': ['admin', 'superadmin'],
  '/tasks': ['employee'],
  '/settings': ['admin', 'superadmin', 'employee'],
};

// Find longest matching prefix for a pathname
function rolesFor(pathname: string): string[] | null {
  let winner: string | null = null;
  for (const prefix of Object.keys(roleRules)) {
    if (pathname === prefix || pathname.startsWith(prefix + '/')) {
      if (!winner || prefix.length > winner.length) winner = prefix;
    }
  }
  return winner ? roleRules[winner] : null;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Allow static/next internals via matcher config; double-check here for safety
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/images')
  ) {
    return NextResponse.next();
  }

  // Public routes: allow; also optionally redirect authenticated users away from public auth pages
  if (publicRoutes.has(pathname)) {
    const token = request.cookies.get('accessToken')?.value;
    if (token && (pathname === '/login' || pathname === '/signup' || pathname === '/verify-otp')) {
      // Already signed in → send to default app page
      const dest = new URL('/admin', request.url);
      return NextResponse.redirect(dest);
    }
    return NextResponse.next();
  }

  // From here on, route is protected
  const token = request.cookies.get('accessToken')?.value;
  console.log('Token cookie:', token);
  if (!token) {
    console.log('No token cookie');
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname + (search || ''));
    return NextResponse.redirect(loginUrl);
  }
  type UserPayload = {
    id: string;
    name: string;
    roles: string[];
  } | null;

  let user: UserPayload = null;
  // Parse/verify user safely
  // let user: any = null;
  // let user: { roles?: string[] } | null = null;
  try {
    user = (await getUserFromToken(token)) as UserPayload;
  } catch {
    console.error('Error verifying token');
    user = null;
  }
  if (!user || !Array.isArray(user.roles) || user.roles.length === 0) {
    console.log('Invalid or missing user roles');
    // delete invalid token cookie
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.set('accessToken', '', { maxAge: 0 });
    // Redirect to login with next param
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname + (search || ''));
    return response;
  }

  // Role-based access
  const neededRoles = rolesFor(pathname);
  if (neededRoles && !neededRoles.some(r => user!.roles!.includes(r))) {
    // Prevent redirect loop: if we're already on /unauthorized, just allow render
    if (pathname !== '/unauthorized') {
      const dest = new URL('/unauthorized', request.url);
      dest.searchParams.set('from', pathname);
      return NextResponse.redirect(dest);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images).*)'],
};

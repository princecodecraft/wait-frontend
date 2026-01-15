// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';
// import { getUserFromToken } from '@/lib/auth';

// // Routes that do not require auth
// const publicRoutes = new Set<string>([
//   '/',
//   '/login',
//   '/verify-otp',
//   '/signup',
//   '/forgot-password',
//   '/unauthorized',
// ]);

// // Role rules defined by path prefix (use longest-prefix match)
// const roleRules: Record<string, string[]> = {
//   '/admin': ['superadmin', 'admin'],
//   '/admin/roles': ['superadmin', 'admin'],
//   '/admin/warehouse': ['superadmin', 'admin'],
//   '/admin/cameras': ['superadmin', 'admin'],
//   '/users': ['admin', 'superadmin'],
//   '/tasks': ['employee'],
//   '/settings': ['admin', 'superadmin', 'employee'],
// };

// // Find longest matching prefix for a pathname
// function rolesFor(pathname: string): string[] | null {
//   let winner: string | null = null;
//   for (const prefix of Object.keys(roleRules)) {
//     if (pathname === prefix || pathname.startsWith(prefix + '/')) {
//       if (!winner || prefix.length > winner.length) winner = prefix;
//     }
//   }
//   return winner ? roleRules[winner] : null;
// }

// export async function middleware(request: NextRequest) {
//   const { pathname, search } = request.nextUrl;

//   // Allow static/next internals via matcher config; double-check here for safety
//   if (
//     pathname.startsWith('/_next') ||
//     pathname.startsWith('/favicon.ico') ||
//     pathname.startsWith('/images')
//   ) {
//     return NextResponse.next();
//   }

//   // Public routes: allow; also optionally redirect authenticated users away from public auth pages
//   if (publicRoutes.has(pathname)) {
//     const token = request.cookies.get('accessToken')?.value;
//     if (token && (pathname === '/login' || pathname === '/signup' || pathname === '/verify-otp')) {
//       const dest = new URL('/admin', request.url);
//       return NextResponse.redirect(dest);
//     }
//     return NextResponse.next();
//   }

//   // From here on, route is protected
//   const token = request.cookies.get('accessToken')?.value;
//   console.log('Token cookie:', token);
//   if (!token) {
//     console.log('No token cookie');
//     const loginUrl = new URL('/login', request.url);
//     loginUrl.searchParams.set('next', pathname + (search || ''));
//     return NextResponse.redirect(loginUrl);
//   }
//   type UserPayload = {
//     id: string;
//     name: string;
//     roles: string[];
//   } | null;

//   let user: UserPayload = null;
//   // Parse/verify user safely
//   // let user: any = null;
//   // let user: { roles?: string[] } | null = null;
//   try {
//     user = (await getUserFromToken(token)) as UserPayload;
//   } catch {
//     console.error('Error verifying token');
//     user = null;
//   }
//   if (!user || !Array.isArray(user.roles) || user.roles.length === 0) {
//     console.log('Invalid or missing user roles');
//     // delete invalid token cookie
//     const response = NextResponse.redirect(new URL('/login', request.url));
//     response.cookies.set('accessToken', '', { maxAge: 0 });
//     // Redirect to login with next param
//     const loginUrl = new URL('/login', request.url);
//     loginUrl.searchParams.set('next', pathname + (search || ''));
//     return response;
//   }

//   // Role-based access
//   const neededRoles = rolesFor(pathname);
//   if (neededRoles && !neededRoles.some(r => user!.roles!.includes(r))) {
//     // Prevent redirect loop: if we're already on /unauthorized, just allow render
//     if (pathname !== '/unauthorized') {
//       const dest = new URL('/unauthorized', request.url);
//       dest.searchParams.set('from', pathname);
//       return NextResponse.redirect(dest);
//     }
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images).*)'],
// };

// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';
// import { jwtDecode } from 'jwt-decode';

// // Routes that do not require auth
// const publicRoutes = new Set<string>([
//   '/',
//   '/login',
//   '/verify-otp',
//   '/signup',
//   '/forgot-password',
//   '/unauthorized',
//   '/service-down',
// ]);

// // Role rules defined by path prefix (use longest-prefix match)
// const roleRules: Record<string, string[]> = {
//   '/admin': ['superadmin', 'admin'],
//   '/admin/roles': ['superadmin'],
//   '/admin/warehouse': ['superadmin', 'admin'],
//   '/admin/cameras': ['superadmin', 'admin'],
//   '/users': ['admin', 'superadmin'],
//   '/tasks': ['employee'],
//   '/settings': ['admin', 'superadmin', 'employee'],
// };

// // Find longest matching prefix for a pathname
// function rolesFor(pathname: string): string[] | null {
//   let winner: string | null = null;
//   for (const prefix of Object.keys(roleRules)) {
//     if (pathname === prefix || pathname.startsWith(prefix + '/')) {
//       if (!winner || prefix.length > winner.length) {
//         winner = prefix;
//       }
//     }
//   }
//   return winner ? roleRules[winner] : null;
// }

// interface UserPayload {
//   userId: number;
//   roles: string[];
//   name: string;
//   email: string;
//   iat: number;
//   exp: number;
// }

// async function verifyToken(token: string): Promise<UserPayload | null> {
//   try {
//     const decoded = jwtDecode<UserPayload>(token);
//     // Check if the token is expired
//     if (Date.now() >= decoded.exp * 1000) {
//       console.error('Token is expired.');
//       return null;
//     }
//     return decoded;
//   } catch (error) {
//     console.error('JWT verification failed:', error);
//     return null;
//   }
// }

// export async function proxy(request: NextRequest) {
//   const { pathname, search } = request.nextUrl;

//   // Allow static/next internals
//   if (
//     pathname.startsWith('/_next') ||
//     pathname.startsWith('/api/') ||
//     pathname.startsWith('/favicon.ico') ||
//     pathname.startsWith('/images')
//   ) {
//     return NextResponse.next();
//   }

//   const token = request.cookies.get('accessToken')?.value;

//   // Handle public routes
//   if (publicRoutes.has(pathname)) {
//     // If user is logged in, redirect from auth pages to dashboard
//     if (token && (pathname === '/login' || pathname === '/verify-otp')) {
//       const user = await verifyToken(token);
//       if (user) {
//         return NextResponse.redirect(new URL('/admin', request.url));
//       }
//     }
//     return NextResponse.next();
//   }

//   // From here on, all routes are protected
//   if (!token) {
//     const loginUrl = new URL('/login', request.url);
//     loginUrl.searchParams.set('next', pathname + (search || ''));
//     return NextResponse.redirect(loginUrl);
//   }

//   const user = await verifyToken(token);

//   if (!user) {
//     const loginUrl = new URL('/login', request.url);
//     loginUrl.searchParams.set('next', pathname + (search || ''));
//     const response = NextResponse.redirect(loginUrl);
//     response.cookies.set('accessToken', '', { maxAge: -1 });
//     return response;
//   }

//   // Role-based access control
//   const requiredRoles = rolesFor(pathname);
//   if (requiredRoles) {
//     const hasRole = requiredRoles.some(role => user.roles.includes(role));
//     if (!hasRole) {
//       // Prevent redirect loop if already on unauthorized page
//       if (pathname !== '/unauthorized') {
//         return NextResponse.redirect(new URL('/unauthorized', request.url));
//       }
//     }
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - api (API routes)
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * - images (public images)
//      */
//     '/((?!api|_next/static|_next/image|favicon.ico|images).*)',
//   ],
// };
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

/**
 * ============================
 * Public routes (no auth)
 * ============================
 */
const publicRoutes = new Set<string>([
  '/',
  '/login',
  '/verify-otp',
  '/signup',
  '/forgot-password',
  '/unauthorized',
  '/service-down',
]);

/**
 * ============================
 * Permission → Route mapping
 * ============================
 * Longest match wins
 */
const permissionRules: Record<string, string[]> = {
  // Warehouse
  '/admin/warehouse': ['warehouse:list', 'warehouse:list:own', 'warehouse:list:all'],
  '/admin/warehouse/form': ['warehouse:create'],
  '/admin/warehouse/form/:id': ['warehouse:update', 'warehouse:view'],

  // Cameras
  '/admin/cameras': ['cameras:write', 'cameras:read'],
  '/admin/cameras/create': ['cameras:write'],

  // Users
  '/admin/users': ['users:list', 'users:list:own', 'users:list:all'],
  '/admin/users/create': ['users:create'],
  '/admin/users/:id/update': ['users:update', 'users:view'],
};

/**
 * ============================
 * JWT payload interface
 * ============================
 */
interface UserPayload {
  userId: number;
  roles: string[];
  permissions: string[];
  name: string;
  email: string;
  iat: number;
  exp: number;
}

/**
 * ============================
 * Verify & decode JWT
 * ============================
 */
async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const decoded = jwtDecode<UserPayload>(token);

    if (Date.now() >= decoded.exp * 1000) {
      console.error('Token expired');
      return null;
    }

    return decoded;
  } catch (error) {
    console.error('JWT decode failed:', error);
    return null;
  }
}

/**
 * ============================
 * Normalize dynamic routes
 * /admin/warehouse/123/view
 * → /admin/warehouse/:id/view
 * ============================
 */
function normalizePath(pathname: string): string {
  return pathname
    .split('/')
    .map(segment => {
      // numeric IDs
      if (/^[0-9]+$/.test(segment)) return ':id';

      // Mongo ObjectId
      if (/^[a-f0-9]{24}$/i.test(segment)) return ':id';

      // UUID
      if (/^[0-9a-f-]{36}$/i.test(segment)) return ':id';

      return segment;
    })
    .join('/');
}

/**
 * ============================
 * Find required permission
 * (longest prefix wins)
 * ============================
 */
function permissionFor(pathname: string): string[] | null {
  let winner: string | null = null;

  for (const rule of Object.keys(permissionRules)) {
    if (pathname === rule || pathname.startsWith(rule + '/')) {
      if (!winner || rule.length > winner.length) {
        winner = rule;
      }
    }
  }

  return winner ? permissionRules[winner] : null;
}

/**
 * ============================
 * Middleware entry
 * ============================
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  /**
   * Allow Next internals & static assets
   */
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/images')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('accessToken')?.value;

  /**
   * Public routes
   */
  if (publicRoutes.has(pathname)) {
    // Redirect logged-in users away from auth pages
    if (token && (pathname === '/login' || pathname === '/verify-otp')) {
      const user = await verifyToken(token);
      if (user) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }
    return NextResponse.next();
  }

  /**
   * Protected routes – must have token
   */
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname + (search || ''));
    return NextResponse.redirect(loginUrl);
  }

  const user = await verifyToken(token);

  if (!user) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.set('accessToken', '', { maxAge: -1 });
    return response;
  }

  /**
   * Permission-based authorization
   */
  const normalizedPath = normalizePath(pathname);
  const requiredPermissions = permissionFor(normalizedPath);

  if (requiredPermissions) {
    const hasPermission = requiredPermissions.some(permission =>
      user.permissions?.includes(permission),
    );
    console.log(
      'Required permissions:',
      requiredPermissions,
      'User permissions:',
      user.permissions,
      'Has permission:',
      hasPermission,
    );

    if (!hasPermission) {
      if (pathname !== '/unauthorized') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    }
  }

  return NextResponse.next();
}

/**
 * ============================
 * Middleware matcher
 * ============================
 */
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images).*)'],
};

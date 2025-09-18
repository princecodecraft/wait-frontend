import { jwtDecode } from 'jwt-decode';
export async function getUserFromToken(token: string | undefined) {
  if (!token) return null;
  try {
    const payload = jwtDecode(token) as {
      id: string;
      name: string;
      roles: string;
    };
    return payload;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}

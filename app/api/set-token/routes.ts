import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, remember } = body;

    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // Create response
    const response = NextResponse.json({ success: true });

    // Set HTTP-only cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60, // 30 days if remember, 1 day otherwise
    };

    response.cookies.set('token', token, cookieOptions);

    return response;
  } catch (error) {
    console.error('Error setting token:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

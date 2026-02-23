import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Simple Admin Protection (Example using a Header or Cookie)
  // In production, you'd use NextAuth or a specific API_SECRET_KEY
  if (pathname.startsWith('/api/chat')) {
    const authHeader = request.headers.get('authorization');
    
    // For local development, we'll let it slide, 
    // but here is where you'd block unauthorized triggers:
    // if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Add Security Headers for the AI Stream
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

// 3. Matcher tells Next.js which routes this middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
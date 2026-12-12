import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const adminEmail = 'adminjokigameumamusume@gmail.com';

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const isLoginRoute = pathname === '/login' || pathname === '/admin/login';
  const isAdminRoute = pathname.startsWith('/admin') && !isLoginRoute;

  const response = NextResponse.next({ request: { headers: req.headers } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return response;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          req.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (isLoginRoute && session?.user?.email === adminEmail) {
    return NextResponse.redirect(new URL('/admin', req.url));
  }

  if (isAdminRoute && session?.user?.email !== adminEmail) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value },
        set(name: string, value: string, options: Record<string, unknown>) {
          request.cookies.set({ name, value, ...options } as { name: string; value: string })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options } as { name: string; value: string })
        },
        remove(name: string, options: Record<string, unknown>) {
          request.cookies.set({ name, value: '', ...options } as { name: string; value: string })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options } as { name: string; value: string })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // Protect admin routes (except login)
  if (path.startsWith('/admin') && !path.startsWith('/admin/login') && !user) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  // Protect delivery routes (except login)
  if (path.startsWith('/delivery') && !path.startsWith('/delivery/login') && !user) {
    return NextResponse.redirect(new URL('/delivery/login', request.url))
  }

  // Redirect logged-in users away from login pages
  if (user && path === '/admin/login') {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }
  if (user && path === '/delivery/login') {
    return NextResponse.redirect(new URL('/delivery/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/delivery/:path*'],
}

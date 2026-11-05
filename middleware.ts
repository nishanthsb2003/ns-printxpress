import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Allow login pages through immediately — never redirect login pages
  if (path === '/admin/login' || path === '/delivery/login') {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request: { headers: request.headers } })

  try {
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

    // Protect admin routes — redirect to login if not authenticated
    if (path.startsWith('/admin') && !user) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // Protect delivery routes — redirect to login if not authenticated
    if (path.startsWith('/delivery') && !user) {
      return NextResponse.redirect(new URL('/delivery/login', request.url))
    }

  } catch {
    // On error, allow login pages, block protected routes
    if (path.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    if (path.startsWith('/delivery')) {
      return NextResponse.redirect(new URL('/delivery/login', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/delivery/:path*'],
}

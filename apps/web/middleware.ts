import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Kimlik doğrulaması gerektirmeyen rotalar
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/auth/callback',
  // Yasal sayfalar (PayTR canlı mod gerekliliği — herkese açık olmalı)
  '/iletisim',
  '/mesafeli-satis-sozlesmesi',
  '/iptal-iade-kosullari',
  '/teslimat-kosullari',
  '/gizlilik-kvkk',
  // Hesap silme rehberi (Play Veri Guvenligi formunda beyan edilen URL — oturumsuz erisilebilmeli)
  '/hesap-silme',
  // İngilizce yasal sayfalar (mağaza en-US kaydı ve uygulama bu adresleri açar)
  '/en/privacy',
  '/en/account-deletion',
  '/en/contact',
  // Paylaşım kartı görseli (app/opengraph-image.tsx). Uzantısız adres olduğu için matcher'ın
  // dosya istisnasına girmiyor; açık değilse WhatsApp ve Meta görsel yerine login sayfası alır.
  '/opengraph-image',
]
// Sadece oturumsuz kullanıcılara açık (oturum varsa dashboard'a yönlendir)
const AUTH_ROUTES = ['/login', '/register']

export async function middleware(request: NextRequest) {
  // Supabase Auth yalnızca site_url (https://lifeos.tr) alan adındaki yollara
  // geri döner; www.lifeos.tr/auth/callback reddedilir ve şifre sıfırlama ile
  // Google girişi ana sayfaya düşer. Bu yüzden tek adres apex.
  if (request.headers.get('host') === 'www.lifeos.tr') {
    const url = request.nextUrl.clone()
    url.host = 'lifeos.tr'
    url.port = ''
    return NextResponse.redirect(url, 308)
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env['NEXT_PUBLIC_SUPABASE_URL']!,
    process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY']!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname === route || (route !== '/' && pathname.startsWith(route)))
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route))

  // Auth yoksa korumalı rotalar → login
  if (!user && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Auth varsa login/register → dashboard
  if (user && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|eot|json|txt|xml)$).*)'],
}

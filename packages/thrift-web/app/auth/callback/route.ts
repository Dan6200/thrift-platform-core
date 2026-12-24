import { createSupabaseServerClient } from '@/auth/server/definitions'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const recovery = request.nextUrl.searchParams.get('flow') === 'recovery'
  let destination = recovery
    ? '/auth/forgot-password?link=invalid'
    : '/auth/login?link=invalid'

  if (code) {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) destination = recovery ? '/auth/reset-password' : '/'
  }

  // Keep the browser on the origin that owns the session cookies.
  return new NextResponse(null, {
    status: 303,
    headers: { Location: destination, 'Cache-Control': 'no-store' },
  })
}

import { createSupabaseServerClient } from '@/auth/server/definitions'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const url = request.nextUrl.clone()
  const code = url.searchParams.get('code')
  const recovery = url.searchParams.get('flow') === 'recovery'
  url.search = ''

  if (code) {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      url.pathname = recovery ? '/auth/reset-password' : '/'
      return NextResponse.redirect(url)
    }
  }

  url.pathname = recovery ? '/auth/forgot-password' : '/auth/login'
  url.searchParams.set('link', 'invalid')
  return NextResponse.redirect(url)
}

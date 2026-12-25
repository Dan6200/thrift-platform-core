'use server'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import redis from '@/lib/redis' // Upstash Redis client
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const STALE_COOKIE_TTL = 60 * 5 // 5 minutes

// Helper to create a Supabase server client
export const createSupabaseServerClient = async () => {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          )
        },
      },
    },
  )
}

/**
 * Verifies the user's session using Supabase.
 * Checks a Redis cache for known-stale sessions for performance.
 * @returns The Supabase user object for the authenticated user.
 */
export async function verifySession() {
  const supabase = await createSupabaseServerClient()

  // Get session from Supabase, which automatically reads from cookies
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    throw new Error('No active session found. User is not authenticated.')
  }

  // Check Redis deny-list for explicitly stale sessions (e.g., after logout)
  try {
    const isStale = await redis.get(session.user.id) // Using session JWT ID or user ID
    if (isStale) {
      throw new Error('Stale session found in cache. Please log in again.')
    }
  } catch (error) {
    console.warn(
      'Redis check failed, proceeding with Supabase session. Error:',
      error,
    )
    // Continue even if Redis fails, relying on Supabase for primary session validity.
  }

  return session.user
}

/**
 * Deletes the user's session by signing out from Supabase
 * and proactively adding the session ID to the Redis stale-session cache.
 */
export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  const supabase = await createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session) {
    // Add current session to Redis deny-list for immediate invalidation
    await redis.set(session.user.id, 'stale', { ex: STALE_COOKIE_TTL })
  }

  await supabase.auth.signOut()

  cookieStore.delete('sb-access-token')
  cookieStore.delete('sb-refresh-token')
}

const SignUpSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  dob: z.string(),
  country: z.string().min(1),
  is_vendor: z.boolean(),
})

export async function signup(
  formData: FormData,
): Promise<
  | { error: string; data: Record<string, string[]> | null }
  | { error: null; data: { needsConfirmation: boolean } }
> {
  const supabase = await createSupabaseServerClient()

  const validatedFields = SignUpSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    first_name: formData.get('first_name'),
    last_name: formData.get('last_name'),
    dob: formData.get('dob'),
    country: formData.get('country'),
    is_vendor: formData.get('is_vendor') === 'true',
  })

  if (!validatedFields.success) {
    return {
      error: 'Invalid fields!',
      data: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { email, password, is_vendor, ...profile } = validatedFields.data

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await authCallbackUrl('signup'),
      data: { ...profile, is_vendor, is_customer: !is_vendor },
    },
  })

  if (error) {
    return {
      error: 'Could not sign up user.',
      data: null,
    }
  }

  return {
    error: null,
    data: { needsConfirmation: !data.session },
  }
}

async function authCallbackUrl(flow: 'signup' | 'recovery') {
  const origin = (await headers()).get('origin')
  const url = new URL(
    '/auth/callback',
    origin || 'https://web.thrift-commerce.workers.dev',
  )
  url.searchParams.set('flow', flow)
  return url.toString()
}

export async function requestPasswordReset(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = z.email().safeParse(formData.get('email'))
  if (!email.success) return { error: 'Enter a valid email address.' }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: await authCallbackUrl('recovery'),
  })

  if (error && error.status !== 429) {
    console.error('Password reset request failed:', error.code)
    return {
      error: 'We couldn’t send a reset link right now. Try again later.',
    }
  }

  return {
    message: 'If an account exists for this email, we’ll send a reset link.',
  }
}

type AuthFormState = { error?: string; message?: string }

export async function resetPassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = z.string().min(8).safeParse(formData.get('password'))
  if (!password.success) return { error: 'Use at least eight characters.' }
  if (password.data !== formData.get('confirm_password')) {
    return { error: 'The passwords don’t match.' }
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user)
    return { error: 'Your session has expired. Request a new reset link.' }

  const { error } = await supabase.auth.updateUser({ password: password.data })
  if (error) {
    return {
      error:
        error.code === 'same_password'
          ? 'Choose a password you haven’t used before.'
          : 'We couldn’t update your password. Try again or request a new reset link.',
    }
  }

  const { error: signOutError } = await supabase.auth.signOut()
  if (signOutError) {
    console.error('Sign-out after password reset failed:', signOutError.code)
    return {
      message: 'Your password was updated. Sign out when you’re finished.',
    }
  }
  redirect('/auth/login?password=updated')
}

const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1, 'Password is required.'),
})

export async function login(formData: FormData) {
  const supabase = await createSupabaseServerClient()

  const validatedFields = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      error: 'Invalid fields!',
      data: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { email, password } = validatedFields.data

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return {
      error: 'Could not authenticate user.',
      data: null,
    }
  }

  return {
    error: null,
    data: { message: 'Logged in successfully.' },
  }
}

export async function updateSession(
  request: NextRequest,
  PUBLIC_PATHS: string[],
  PROTECTED_PATHS: string[],
) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: Don't remove getClaims()
  const { data } = await supabase.auth.getUser() // Personal Note: I believe getUser can be used in place of getClaims.

  let sessionVerified = !!data.user

  // Redundant (data.user check) but quells the compiler
  if (sessionVerified && data.user) {
    try {
      const isStale = await redis.get(data.user.id) // Use user ID for deny-list check
      if (isStale) {
        sessionVerified = false // Mark session as stale if found in Redis
        await supabase.auth.signOut() // Force sign out from Supabase
      }
    } catch (error) {
      console.warn(
        'Redis check failed in middleware, proceeding with Supabase user state. Error:',
        error,
      )
      // Continue, as Redis might be down, but Supabase session might still be valid.
    }
  }

  const pathname = request.nextUrl.pathname

  const isPublicPath = PUBLIC_PATHS.includes(pathname)
  const isProtectedPath = PROTECTED_PATHS.some((path) =>
    pathname.startsWith(path),
  )

  // 1. User is trying to access a protected path (e.g., /admin)
  if (isProtectedPath) {
    if (!sessionVerified) {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      url.search = new URLSearchParams({
        redirect: pathname + request.nextUrl.search,
      }).toString()
      const response = NextResponse.redirect(url)
      response.headers.set('Cache-Control', 'no-store')
      supabaseResponse.cookies
        .getAll()
        .forEach((cookie) => response.cookies.set(cookie))
      return response
    }
    // Authenticated -> Allow access
    return supabaseResponse
  }

  if (isPublicPath) {
    return supabaseResponse
  }

  return supabaseResponse
}

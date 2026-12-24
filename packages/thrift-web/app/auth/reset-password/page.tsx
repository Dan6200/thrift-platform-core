import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/auth/server/definitions'
import { PasswordForm } from '@/components/auth/password-form'

export default async function ResetPasswordPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/forgot-password?link=invalid')

  return (
    <main className="storefront-shell py-8 sm:py-14">
      <section className="mx-auto max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
        <h1 className="storefront-heading">Choose a new password</h1>
        <PasswordForm mode="reset" />
        <Link
          href="/auth/login"
          className="inline-flex min-h-11 items-center text-primary underline"
        >
          Back to sign in
        </Link>
      </section>
    </main>
  )
}

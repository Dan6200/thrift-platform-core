import Link from 'next/link'
import { PasswordForm } from '@/components/auth/password-form'

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ link?: string }>
}) {
  const { link } = await searchParams
  return (
    <main className="storefront-shell py-8 sm:py-14">
      <section className="mx-auto max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
        <h1 className="storefront-heading">Reset your password</h1>
        {link === 'invalid' && (
          <p role="alert">
            This link is invalid or expired. Request a new one below.
          </p>
        )}
        <p className="text-muted-foreground">
          We’ll email you a link to open in this browser.
        </p>
        <PasswordForm mode="request" />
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

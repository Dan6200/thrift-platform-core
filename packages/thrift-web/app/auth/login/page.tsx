import { LoginForm } from '@/components/auth/login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ link?: string; password?: string }>
}) {
  const { link, password } = await searchParams
  return (
    <div className="storefront-shell flex items-start justify-center py-8 sm:py-14">
      <div className="w-full max-w-5xl">
        {link === 'invalid' && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-border bg-card p-4"
          >
            The confirmation link is invalid or expired. Try registering again
            in this browser.
          </p>
        )}
        {password === 'updated' && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-border bg-card p-4"
          >
            Your password was updated. You can now sign in.
          </p>
        )}
        <LoginForm />
      </div>
    </div>
  )
}

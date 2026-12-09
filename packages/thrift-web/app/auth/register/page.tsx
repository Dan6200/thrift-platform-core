import { RegisterForm } from '@/components/auth/register-form'

export default function RegisterPage() {
  return (
    <div className="storefront-shell flex items-start justify-center py-8 sm:py-14">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-8">
        <RegisterForm />
      </div>
    </div>
  )
}

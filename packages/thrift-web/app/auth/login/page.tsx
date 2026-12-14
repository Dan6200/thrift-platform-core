import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="storefront-shell flex items-start justify-center py-8 sm:py-14">
      <div className="w-full max-w-5xl ">
        <LoginForm />
      </div>
    </div>
  )
}

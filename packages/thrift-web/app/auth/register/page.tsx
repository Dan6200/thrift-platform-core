import { RegisterForm } from '@/components/auth/register-form'

export default function RegisterPage() {
  return (
    <div className="storefront-shell flex items-start justify-center py-8 sm:py-14">
      <div className="w-full max-w-5xl ">
        <RegisterForm />
      </div>
    </div>
  )
}

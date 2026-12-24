'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { requestPasswordReset, resetPassword } from '@/auth/server/definitions'

export function PasswordForm({ mode }: { mode: 'request' | 'reset' }) {
  const request = mode === 'request'
  const [state, action, pending] = useActionState(
    request ? requestPasswordReset : resetPassword,
    {},
  )

  if (state.message) return <p role="status">{state.message}</p>

  return (
    <form action={action} className="space-y-4">
      <fieldset disabled={pending} className="space-y-4">
        {request ? (
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
          </>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" className="min-h-11 w-full">
          {pending
            ? 'Please wait…'
            : request
              ? 'Send reset link'
              : 'Update password'}
        </Button>
        {!request && state.error && (
          <Link href="/auth/forgot-password" className="text-primary underline">
            Request a new reset link
          </Link>
        )}
      </fieldset>
    </form>
  )
}

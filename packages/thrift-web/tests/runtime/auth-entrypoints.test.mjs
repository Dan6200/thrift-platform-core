import assert from 'node:assert/strict'
import test from 'node:test'

test('password recovery is reachable from the sign-in form', async () => {
  const web = process.env.SMOKE_WEB_URL
  assert.ok(web, 'Set SMOKE_WEB_URL')
  const signIn = await fetch(new URL('/auth/login', web))
  assert.equal(signIn.status, 200)
  assert.match(await signIn.text(), /href="\/auth\/forgot-password"/)
  const recovery = await fetch(new URL('/auth/forgot-password', web))
  assert.equal(recovery.status, 200)
  assert.match(await recovery.text(), /Send reset link/)
})

test('an invalid confirmation link leads to a recoverable sign-in message', async () => {
  const web = process.env.SMOKE_WEB_URL
  assert.ok(web, 'Set SMOKE_WEB_URL')
  const callback = new URL('/auth/callback?flow=signup', web)
  const redirect = await fetch(callback, { redirect: 'manual' })
  assert.equal(redirect.headers.get('location'), '/auth/login?link=invalid')
  const response = await fetch(callback)
  assert.equal(response.status, 200)
  assert.equal(new URL(response.url).pathname, '/auth/login')
  assert.match(await response.text(), /confirmation link is invalid or expired/i)
})

test('protected pages keep the full return path at sign-in', async () => {
  const web = process.env.SMOKE_WEB_URL
  assert.ok(web, 'Set SMOKE_WEB_URL')
  const response = await fetch(new URL('/checkout?step=delivery', web), {
    redirect: 'manual',
  })
  assert.equal(response.status, 307)
  const destination = new URL(response.headers.get('location'), web)
  assert.equal(destination.pathname, '/auth/login')
  assert.equal(destination.searchParams.get('redirect'), '/checkout?step=delivery')
})

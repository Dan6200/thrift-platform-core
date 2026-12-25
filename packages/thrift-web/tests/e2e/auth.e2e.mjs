import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'
import { createClient } from '@supabase/supabase-js'

const origin = 'http://localhost:3108'
const protectedPath = '/create-store?source=auth-test'
const inbox = 'http://127.0.0.1:55324'
const requiredEnv = (name) => {
  const value = process.env[name]
  assert.ok(value, `Missing ${name}`)
  return value
}

async function waitForMail(email, subject) {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    const response = await fetch(`${inbox}/api/v1/search?${new URLSearchParams({ query: `to:${email}` })}`)
    assert.ok(response.ok, 'Mailpit search must succeed')
    const { messages } = await response.json()
    const hit = messages?.find((message) => subject.test(message.Subject))
    if (hit) {
      const message = await fetch(`${inbox}/api/v1/message/${hit.ID}`)
      assert.ok(message.ok, 'The captured email must be readable')
      const body = await message.json()
      const link = /https?:\/\/[^\s<>"]+\/auth\/v1\/verify\?[^\s<>"()]+/.exec(
        body.Text || body.HTML,
      )?.[0]
      assert.ok(link, 'The email must contain a Supabase verification link')
      return link.replaceAll('&amp;', '&')
    }
    await delay(500)
  }
  throw new Error(`Mailpit did not receive an email matching ${subject}`)
}

async function signIn(page, path, email, password) {
  await page.goto(`${origin}/auth/login?redirect=${encodeURIComponent(path)}`)
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Login', exact: true }).click()
}

async function signOut(page) {
  await page.getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await page.getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sign in' }).waitFor()
  await page.keyboard.press('Escape')
}

test('real storefront auth lifecycle', { timeout: 180_000 }, async (t) => {
  const authUrl = requiredEnv('NEXT_PUBLIC_SUPABASE_URL')
  assert.equal(new URL(authUrl).hostname, '127.0.0.1', 'Only run against local Supabase')
  const admin = createClient(authUrl, requiredEnv('AUTH_E2E_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const browser = await chromium.launch({
    ...(process.env.AUTH_E2E_CHROMIUM ? { executablePath: process.env.AUTH_E2E_CHROMIUM } : {}),
  })
  t.after(() => browser.close())
  const page = await browser.newPage()
  const email = `auth-${randomUUID()}@example.com`
  const password = `${randomUUID()}Aa1!`
  const replacement = `${randomUUID()}Aa1!`

  await t.test('registration delivers a real confirmation link and keeps the password out of metadata', async () => {
    await page.goto(origin + '/auth/register')
    for (const [label, value] of [
      ['First Name', 'Test'],
      ['Last Name', 'Shopper'],
      ['Email', email],
      ['Password', password],
      ['Confirm Password', password],
      ['Date of Birth', '1990-01-01'],
      ['Country', 'Nigeria'],
    ]) {
      await page.getByLabel(label, { exact: true }).fill(value)
    }
    await page.getByRole('button', { name: 'Create Account' }).click()
    await page.getByRole('heading', { name: 'Check your email' }).waitFor()
    const { data, error } = await admin.auth.admin.listUsers()
    assert.ok(!error, 'The local auth admin request must succeed')
    const user = data.users.find((candidate) => candidate.email === email)
    assert.ok(user, 'Registration must create a user')
    assert.ok(!Object.hasOwn(user.user_metadata, 'password'), 'Password must never be copied into user metadata')
    assert.ok(!user.email_confirmed_at, 'Email is unconfirmed before opening the link')
    await page.goto(await waitForMail(email, /confirm/i))
    await page.waitForURL(origin + '/')
    const { data: confirmed, error: confirmationError } = await admin.auth.admin.getUserById(user.id)
    assert.ok(!confirmationError && confirmed.user.email_confirmed_at, 'Email link must confirm the account')
    await signOut(page)
  })

  await t.test('failed login is rejected and successful login restores the protected destination', async () => {
    await page.goto(origin + protectedPath)
    await page.waitForURL((url) => url.pathname === '/auth/login' && url.searchParams.get('redirect') === protectedPath)
    await signIn(page, protectedPath, email, replacement)
    await page.getByText('Could not authenticate user.', { exact: true }).waitFor()
    assert.equal(new URL(page.url()).pathname, '/auth/login')
    await signIn(page, protectedPath, email, password)
    await page.waitForURL(origin + protectedPath)
    await page.getByRole('button', { name: 'Account', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).waitFor()
    await page.keyboard.press('Escape')
  })

  await t.test('Supabase refreshes the session and logout removes protected access', async () => {
    const refresh = await page.waitForResponse(
      (response) => response.url().startsWith(authUrl) && response.url().includes('grant_type=refresh_token'),
      { timeout: 95_000 },
    )
    assert.ok(refresh.ok(), 'The refresh request must succeed')
    // Wait for the browser client to persist the refreshed session before reloading.
    const refreshed = await refresh.json()
    const context = page.context()
    const deadline = Date.now() + 5_000
    let persisted = false
    while (!persisted && Date.now() < deadline) {
      const cookies = await context.cookies(origin)
      const session = cookies.filter(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ value }) => value).join('')
      if (session.startsWith('base64-')) {
        persisted = Buffer.from(session.slice(7), 'base64url').toString().includes(refreshed.access_token)
      }
      if (!persisted) await delay(100)
    }
    assert.ok(persisted, 'The refreshed token must be saved to the browser session')
    await page.reload()
    await page.waitForURL(origin + protectedPath)
    await signOut(page)
    await page.goto(origin + protectedPath)
    await page.waitForURL((url) => url.pathname === '/auth/login')
    assert.equal(new URL(page.url()).origin, origin, 'The sign-in redirect must preserve the browser origin')
  })

  await t.test('recovery email changes the password and the old password is rejected', async () => {
    await page.getByRole('link', { name: 'Forgot your password?' }).click()
    await page.waitForURL('**/auth/forgot-password')
    await page.getByRole('heading', { name: 'Reset your password' }).waitFor()
    await page.getByLabel('Email').fill(email)
    await page.getByRole('button', { name: 'Send reset link' }).click()
    await page.getByRole('status').filter({ hasText: 'send a reset link' }).waitFor()
    const recoveryLink = await waitForMail(email, /reset.*password/i)
    assert.equal(
      new URL(recoveryLink).searchParams.get('redirect_to'),
      origin + '/auth/callback?flow=recovery',
      'The recovery email must return to the callback on the browser origin',
    )
    await page.goto(recoveryLink)
    await page.waitForURL(origin + '/auth/reset-password')
    await page.getByLabel('New password', { exact: true }).fill(replacement)
    await page.getByLabel('Confirm new password', { exact: true }).fill(replacement)
    await page.getByRole('button', { name: 'Update password' }).click()
    await page.waitForURL(origin + '/auth/login?password=updated')
    await page.getByRole('status').filter({ hasText: 'You can now sign in' }).waitFor()
    const protectedResponse = await page.request.get(origin + protectedPath, { maxRedirects: 0 })
    assert.equal(protectedResponse.status(), 307, 'Updating the password must close the recovery session')
    await signIn(page, protectedPath, email, password)
    await page.getByText('Could not authenticate user.', { exact: true }).waitFor()
    await signIn(page, protectedPath, email, replacement)
    await page.waitForURL(origin + protectedPath)
    await signOut(page)
  })
})

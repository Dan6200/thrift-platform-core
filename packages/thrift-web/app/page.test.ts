import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'

const pageSource = readFileSync(resolve(process.cwd(), 'app/page.tsx'), 'utf8')

describe('home route rendering', () => {
  it('offers every shopper a direct link to the catalog', () => {
    const hero = readFileSync(
      resolve(process.cwd(), 'components/hero.tsx'),
      'utf8',
    )
    assert.match(hero, /href: '\/products'/)
    assert.doesNotMatch(pageSource, /verifySession|isAuthenticated/)
  })

  it('links shoppers to implemented destinations from the shared navigation', () => {
    const nav = readFileSync(
      resolve(process.cwd(), 'components/nav/index.tsx'),
      'utf8',
    )
    for (const destination of [
      '/products',
      '/shopping-cart',
      '/account/orders',
      '/create-store',
    ]) {
      assert.ok(
        nav.includes(`href="${destination}"`),
        `Missing link to ${destination}`,
      )
    }
  })

  it('renders product data at request time instead of during the build', () => {
    assert.match(
      pageSource,
      /export const dynamic\s*=\s*['"]force-dynamic['"];?/,
    )
  })
})

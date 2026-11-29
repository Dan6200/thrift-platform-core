import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'

describe('Cloudflare Worker runtime config', () => {
  it('disables keep_names so serialized next-themes scripts do not reference an undefined helper', () => {
    const jsonc = readFileSync(resolve(process.cwd(), 'wrangler.jsonc'), 'utf8')
    const config = JSON.parse(
      jsonc
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/,\s*([}\]])/g, '$1'),
    ) as { keep_names?: boolean }

    assert.equal(config.keep_names, false)
  })
})

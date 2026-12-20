// The Content-Security-Policy in customHttp.yml allows the inline script
// of index.html by its SHA-256 hash. This test fails when the script
// changes and the hash in customHttp.yml was not updated (the message
// shows the new value).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '..')
const html = readFileSync(join(root, 'index.html'), 'utf8')
const headers = readFileSync(join(root, 'customHttp.yml'), 'utf8')

// Inline scripts that run (not JSON-LD, not external files).
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (match) => match[1],
)

describe('Content-Security-Policy', () => {
  it('index.html has exactly one inline script, on one line', () => {
    expect(inlineScripts).toHaveLength(1)
    expect(inlineScripts[0]).not.toMatch(/[\r\n]/)
  })

  it('customHttp.yml allows that script by its hash', () => {
    const hash = createHash('sha256').update(inlineScripts[0]).digest('base64')
    expect(headers).toContain(`'sha256-${hash}'`)
  })
})

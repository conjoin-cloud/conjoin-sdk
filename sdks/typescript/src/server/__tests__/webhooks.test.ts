import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { verifyWebhook } from '../webhooks'

const TEST_KEY = 'a 32 byte key for signed webhooks'
const TEST_SECRET = `whsec_${Buffer.from(TEST_KEY).toString('base64')}`
const OTHER_SECRET = `whsec_${Buffer.from('another key that signed nothing').toString('base64')}`
const TEST_PAYLOAD = JSON.stringify({
  type: 'account.created',
  data: { id: 'acc_123', email: 'user@example.com' },
})

function signedHeaders(payload: string, secondsAgo = 0): Record<string, string> {
  const id = 'evt_123'
  const timestamp = String(Math.floor(Date.now() / 1000) - secondsAgo)
  const signature = createHmac('sha256', TEST_KEY).update(`${id}.${timestamp}.${payload}`).digest('base64')

  return { 'webhook-id': id, 'webhook-timestamp': timestamp, 'webhook-signature': `v1,${signature}` }
}

describe('verifyWebhook', () => {
  it('returns true for a signed webhook in every header shape', () => {
    const headers = signedHeaders(TEST_PAYLOAD)
    const capitalised = Object.fromEntries(
      Object.entries(headers).map(([name, value]) => [name.replace('webhook', 'Webhook'), [value]]),
    )

    expect(verifyWebhook(TEST_PAYLOAD, headers, TEST_SECRET)).toBe(true)
    expect(verifyWebhook(TEST_PAYLOAD, new Headers(headers), TEST_SECRET)).toBe(true)
    expect(verifyWebhook(TEST_PAYLOAD, capitalised, TEST_SECRET)).toBe(true)
  })

  it('returns false for an invalid signature', () => {
    const headers = signedHeaders(TEST_PAYLOAD)

    for (const signature of ['', 'tooshort', 'v1,', `v1,${'A'.repeat(43)}=`, headers['webhook-signature'].slice(3)]) {
      expect(verifyWebhook(TEST_PAYLOAD, { ...headers, 'webhook-signature': signature }, TEST_SECRET)).toBe(false)
    }
  })

  it('returns false for a wrong or empty secret', () => {
    const headers = signedHeaders(TEST_PAYLOAD)

    for (const secret of [OTHER_SECRET, '', 'whsec_', []]) {
      expect(verifyWebhook(TEST_PAYLOAD, headers, secret)).toBe(false)
    }
  })

  it('returns false for a tampered payload, ID, or timestamp', () => {
    const headers = signedHeaders(TEST_PAYLOAD)
    const tampered = JSON.stringify({ type: 'account.deleted', data: { id: 'acc_123' } })
    const laterTimestamp = String(Number(headers['webhook-timestamp']) + 1)

    expect(verifyWebhook(tampered, headers, TEST_SECRET)).toBe(false)
    expect(verifyWebhook(TEST_PAYLOAD, { ...headers, 'webhook-id': 'evt_456' }, TEST_SECRET)).toBe(false)
    expect(verifyWebhook(TEST_PAYLOAD, { ...headers, 'webhook-timestamp': laterTimestamp }, TEST_SECRET)).toBe(false)
  })

  it('returns false for a replayed webhook', () => {
    expect(verifyWebhook(TEST_PAYLOAD, signedHeaders(TEST_PAYLOAD, 600), TEST_SECRET)).toBe(false)
  })

  it('handles Buffer payloads', () => {
    expect(verifyWebhook(Buffer.from(TEST_PAYLOAD), signedHeaders(TEST_PAYLOAD), TEST_SECRET)).toBe(true)
  })

  it('accepts either secret, and any matching signature, while a secret rotates', () => {
    const headers = signedHeaders(TEST_PAYLOAD)
    const signatures = `v1,${'A'.repeat(43)}= ${headers['webhook-signature']}`

    expect(verifyWebhook(TEST_PAYLOAD, headers, [OTHER_SECRET, TEST_SECRET])).toBe(true)
    expect(verifyWebhook(TEST_PAYLOAD, { ...headers, 'webhook-signature': signatures }, TEST_SECRET)).toBe(true)
  })
})

import { createHmac, timingSafeEqual } from 'node:crypto'
import { type HeaderMapLike, readHeader } from '../core/request-tracing'

const WEBHOOK_ID_HEADER = 'webhook-id'
const WEBHOOK_TIMESTAMP_HEADER = 'webhook-timestamp'
const WEBHOOK_SIGNATURE_HEADER = 'webhook-signature'
const SECRET_PREFIX = 'whsec_'
const SIGNATURE_VERSION_PREFIX = 'v1,'
const TIMESTAMP_TOLERANCE_SECONDS = 300
const UNIX_SECONDS_PATTERN = /^\d{1,12}$/

const isRecentTimestamp = (timestamp: string): boolean =>
  UNIX_SECONDS_PATTERN.test(timestamp) &&
  Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) <= TIMESTAMP_TOLERANCE_SECONDS

const readSigningKey = (secret: string): Buffer =>
  Buffer.from(secret.startsWith(SECRET_PREFIX) ? secret.slice(SECRET_PREFIX.length) : secret, 'base64')

const isSameSignature = (candidate: string, expected: Buffer): boolean => {
  if (!candidate.startsWith(SIGNATURE_VERSION_PREFIX)) return false

  const signature = Buffer.from(candidate.slice(SIGNATURE_VERSION_PREFIX.length), 'base64')

  return signature.length === expected.length && timingSafeEqual(signature, expected)
}

export function verifyWebhook(
  payload: string | Buffer,
  headers: HeaderMapLike,
  secret: string | readonly string[],
): boolean {
  const messageId = readHeader(headers, WEBHOOK_ID_HEADER)
  const timestamp = readHeader(headers, WEBHOOK_TIMESTAMP_HEADER)
  const signatures = readHeader(headers, WEBHOOK_SIGNATURE_HEADER)

  if (!messageId || !timestamp || !signatures || !isRecentTimestamp(timestamp)) return false

  const candidates = signatures.split(' ')
  const secrets = typeof secret === 'string' ? [secret] : secret

  return secrets.some(currentSecret => {
    const key = readSigningKey(currentSecret)

    if (key.length === 0) return false

    const expected = createHmac('sha256', key).update(`${messageId}.${timestamp}.`).update(payload).digest()

    return candidates.some(candidate => isSameSignature(candidate, expected))
  })
}

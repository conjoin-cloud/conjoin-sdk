import { ConjoinConfigurationError } from './errors'
import { assertValidIdempotencyKey, generateIdempotencyKey } from './idempotency'
import type { ConjoinCallOptions } from './types'

const MAX_BODY_BYTES = 500 * 1024
const BATCH_LIMITS = {
  email: { build: 50, pro: 100, business: 500, enterprise: 1000 },
  relay: { build: 10, pro: 100, business: 1000, enterprise: 5000 },
}
export type BulkOptions = ConjoinCallOptions & { batchSize?: number; plan?: keyof typeof BATCH_LIMITS.email }

const jsonSize = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length

export const submitBatches = async <T, R>(
  kind: keyof typeof BATCH_LIMITS,
  items: readonly T[],
  emptyBody: unknown,
  { batchSize, plan, ...options }: BulkOptions,
  send: (batch: T[], options: ConjoinCallOptions) => Promise<R>,
): Promise<R[]> => {
  const limits = BATCH_LIMITS[kind]
  const maximum = limits[plan ?? 'enterprise']
  const size = batchSize ?? limits[plan ?? 'build']
  if (!Number.isSafeInteger(size) || size < 1 || size > maximum || !maximum)
    throw new ConjoinConfigurationError('Choose a positive batch size within the plan limit.')
  const key = assertValidIdempotencyKey(options.idempotencyKey ?? generateIdempotencyKey())
  const batches: T[][] = []
  const overhead = jsonSize(emptyBody)
  let bytes = overhead
  let batch: T[] = []
  for (const item of items) {
    const length = jsonSize(item)
    if (length + overhead > MAX_BODY_BYTES)
      throw new ConjoinConfigurationError('A single item exceeds the request size limit.')
    if (batch.length === size || bytes + 1 + length > MAX_BODY_BYTES) {
      if (batch.length) batches.push(batch)
      batch = []
      bytes = overhead
    }
    bytes += length + (batch.length ? 1 : 0)
    batch.push(item)
  }
  if (batch.length) batches.push(batch)
  if (!batches.length) throw new ConjoinConfigurationError('Supply at least one item.')
  const requests = batches.map((part, index) => ({
    part,
    idempotencyKey: assertValidIdempotencyKey(`${key}:${index}`),
  }))
  const results: R[] = []
  for (const { part, idempotencyKey } of requests) results.push(await send(part, { ...options, idempotencyKey }))
  return results
}

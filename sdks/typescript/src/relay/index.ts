import { type BulkOptions, submitBatches } from '../core/bulk'
import type { ConjoinClient } from '../core/types'
import { createRelayQueues as createQueues } from '../generated/modules/relay-queues'

export * from '../generated/modules/relay-index'
export { createBroadcastConnection } from './broadcast'
export { ConjoinBroadcastError } from './broadcast-requests'
export type {
  BroadcastConnection,
  BroadcastConnectionOptions,
  BroadcastEvent,
  BroadcastHistory,
  BroadcastListener,
  BroadcastPublishResult,
  BroadcastSubscribeOptions,
  BroadcastSubscription,
  BroadcastTokenSource,
  BroadcastWebSocketConstructor,
  ConnectionState,
} from './types'

type Enqueue = ReturnType<typeof createQueues>['batchEnqueueTasks']

export const createRelayQueues = (client: ConjoinClient) => {
  const queues = createQueues(client)
  return {
    ...queues,
    enqueueBulk: (
      queueId: string,
      { tasks, ...settings }: Parameters<Enqueue>[1],
      options: BulkOptions = {},
    ): Promise<Awaited<ReturnType<Enqueue>>[]> =>
      submitBatches('relay', tasks, { ...settings, tasks: [] }, options, (batch, request) =>
        queues.batchEnqueueTasks(queueId, { ...settings, tasks: batch }, request),
      ),
  }
}

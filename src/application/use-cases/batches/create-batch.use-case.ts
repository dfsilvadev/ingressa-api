import { randomUUID } from 'node:crypto'

import { type Clock, systemClock } from '@/application/clock'
import {
  type Batch,
  type BatchStatus,
  ensureBatchFitsEvent,
  getBatchStatus,
} from '@/domain/entities/batch'
import { EventNotFoundError } from '@/domain/errors/event-not-found.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export type CreateBatchInput = Pick<
  Batch,
  | 'eventId'
  | 'name'
  | 'kind'
  | 'priceInCents'
  | 'quantity'
  | 'salesStartAt'
  | 'salesEndAt'
>

export type CreateBatchOutput = { batch: Batch; status: BatchStatus }

export class CreateBatchUseCase {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute(input: CreateBatchInput): Promise<CreateBatchOutput> {
    const event = await this.eventsRepository.findById(input.eventId)
    if (!event) throw new EventNotFoundError()

    const existing = await this.batchesRepository.findManyByEventId(event.id)
    ensureBatchFitsEvent(input, event, existing)

    const now = this.clock()
    const batch: Batch = { id: randomUUID(), ...input, sold: 0, createdAt: now }
    await this.batchesRepository.create(batch)

    return { batch, status: getBatchStatus(batch, now) }
  }
}

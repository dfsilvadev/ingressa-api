import { type Clock, systemClock } from '@/application/clock'
import { type Batch, type BatchStatus, getBatchStatus } from '@/domain/entities/batch'
import { EventNotFoundError } from '@/domain/errors/event-not-found.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export type ListBatchesInput = {
  eventId: string
  status?: BatchStatus | undefined
}

export type BatchWithStatus = { batch: Batch; status: BatchStatus }

export class ListBatchesUseCase {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute({ eventId, status }: ListBatchesInput): Promise<BatchWithStatus[]> {
    const event = await this.eventsRepository.findById(eventId)
    if (!event) throw new EventNotFoundError()

    const now = this.clock()
    const batches = await this.batchesRepository.findManyByEventId(event.id)

    return batches
      .sort((a, b) => a.salesStartAt.getTime() - b.salesStartAt.getTime())
      .map((batch) => ({ batch, status: getBatchStatus(batch, now) }))
      .filter((item) => !status || item.status === status)
  }
}

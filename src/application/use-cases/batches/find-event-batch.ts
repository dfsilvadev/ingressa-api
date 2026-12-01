import type { Batch } from '@/domain/entities/batch'
import type { Event } from '@/domain/entities/event'
import { BatchNotFoundError } from '@/domain/errors/batch-not-found.error'
import { EventNotFoundError } from '@/domain/errors/event-not-found.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

type FindEventBatchParams = {
  eventsRepository: EventsRepository
  batchesRepository: BatchesRepository
  eventId: string
  batchId: string
}

/**
 * Carrega evento e lote garantindo que o lote pertence ao evento da URL.
 * Um lote de outro evento responde 404, sem revelar que ele existe.
 */
export async function findEventBatch({
  eventsRepository,
  batchesRepository,
  eventId,
  batchId,
}: FindEventBatchParams): Promise<{ event: Event; batch: Batch }> {
  const event = await eventsRepository.findById(eventId)
  if (!event) throw new EventNotFoundError()

  const batch = await batchesRepository.findById(batchId)
  if (!batch || batch.eventId !== event.id) throw new BatchNotFoundError()

  return { event, batch }
}

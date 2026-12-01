import { type Clock, systemClock } from '@/application/clock'
import { findEventBatch } from '@/application/use-cases/batches/find-event-batch'
import {
  type Batch,
  type BatchStatus,
  ensureBatchFitsEvent,
  getBatchStatus,
} from '@/domain/entities/batch'
import { BatchQuantityBelowSoldError } from '@/domain/errors/batch-quantity-below-sold.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

type EditableBatchFields = Pick<
  Batch,
  'name' | 'kind' | 'priceInCents' | 'quantity' | 'salesStartAt' | 'salesEndAt'
>

export type UpdateBatchInput = {
  eventId: string
  batchId: string
  data: { [K in keyof EditableBatchFields]?: EditableBatchFields[K] | undefined }
}

export type UpdateBatchOutput = { batch: Batch; status: BatchStatus }

/**
 * Atualização parcial: as invariantes são checadas sobre o lote resultante
 * (valores atuais + alterações), e não só sobre os campos enviados.
 */
export class UpdateBatchUseCase {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute({
    eventId,
    batchId,
    data,
  }: UpdateBatchInput): Promise<UpdateBatchOutput> {
    const { event, batch } = await findEventBatch({
      eventsRepository: this.eventsRepository,
      batchesRepository: this.batchesRepository,
      eventId,
      batchId,
    })

    const changes = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    ) as Partial<EditableBatchFields>
    const updated: Batch = { ...batch, ...changes }

    if (updated.quantity < updated.sold) {
      throw new BatchQuantityBelowSoldError(updated.sold)
    }

    const siblings = await this.batchesRepository.findManyByEventId(event.id)
    ensureBatchFitsEvent(
      updated,
      event,
      siblings.filter((sibling) => sibling.id !== batch.id),
    )

    await this.batchesRepository.save(updated)

    return { batch: updated, status: getBatchStatus(updated, this.clock()) }
  }
}

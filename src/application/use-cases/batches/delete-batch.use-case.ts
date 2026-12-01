import { findEventBatch } from '@/application/use-cases/batches/find-event-batch'
import { BatchHasSalesError } from '@/domain/errors/batch-has-sales.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export type DeleteBatchInput = {
  eventId: string
  batchId: string
}

/**
 * Lote com vendas não pode ser excluído: há ingressos emitidos que apontam para ele.
 * Para tirar um lote assim de circulação, encerre a venda via PATCH (salesEndAt).
 */
export class DeleteBatchUseCase {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly batchesRepository: BatchesRepository,
  ) {}

  async execute({ eventId, batchId }: DeleteBatchInput): Promise<void> {
    const { batch } = await findEventBatch({
      eventsRepository: this.eventsRepository,
      batchesRepository: this.batchesRepository,
      eventId,
      batchId,
    })

    if (batch.sold > 0) throw new BatchHasSalesError()

    await this.batchesRepository.delete(batch.id)
  }
}

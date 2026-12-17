import {
  type Batch,
  type BatchStatus,
  getAvailableQuantity,
} from '@/domain/entities/batch'

/** Formato público do lote: expõe o disponível, não o volume vendido. */
export function batchPresenter(batch: Batch, status: BatchStatus) {
  return {
    id: batch.id,
    eventId: batch.eventId,
    name: batch.name,
    kind: batch.kind,
    priceInCents: batch.priceInCents,
    status,
    availableQuantity: getAvailableQuantity(batch),
    salesStartAt: batch.salesStartAt,
    salesEndAt: batch.salesEndAt,
  }
}

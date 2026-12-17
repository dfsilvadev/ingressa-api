import type { Event } from '@/domain/entities/event'
import { EventCapacityExceededError } from '@/domain/errors/event-capacity-exceeded.error'
import { InvalidBatchSalesPeriodError } from '@/domain/errors/invalid-batch-sales-period.error'
import { InvalidBatchSalesWindowError } from '@/domain/errors/invalid-batch-sales-window.error'

export const BATCH_KINDS = ['full', 'half'] as const
export type BatchKind = (typeof BATCH_KINDS)[number]

export const BATCH_STATUSES = ['scheduled', 'on_sale', 'sold_out', 'ended'] as const
export type BatchStatus = (typeof BATCH_STATUSES)[number]

export type Batch = {
  id: string
  eventId: string
  name: string
  kind: BatchKind
  /** Preço em centavos (inteiro) para evitar erro de arredondamento de ponto flutuante. */
  priceInCents: number
  quantity: number
  sold: number
  salesStartAt: Date
  salesEndAt: Date
  createdAt: Date
}

/**
 * O status é derivado do relógio e do estoque, nunca persistido.
 * Esgotado tem precedência sobre a janela de venda.
 */
export function getBatchStatus(batch: Batch, now: Date): BatchStatus {
  if (batch.sold >= batch.quantity) return 'sold_out'
  if (now < batch.salesStartAt) return 'scheduled'
  if (now > batch.salesEndAt) return 'ended'
  return 'on_sale'
}

export function getAvailableQuantity(batch: Batch): number {
  return Math.max(batch.quantity - batch.sold, 0)
}

type BatchAllocation = Pick<Batch, 'quantity' | 'salesStartAt' | 'salesEndAt'>

/**
 * Invariantes de um lote dentro do evento, usadas na criação e na edição:
 * janela de venda coerente, venda encerrada antes do evento e soma dos lotes
 * dentro da capacidade. `otherBatches` não deve incluir o próprio lote.
 */
export function ensureBatchFitsEvent(
  batch: BatchAllocation,
  event: Event,
  otherBatches: Batch[],
): void {
  if (batch.salesEndAt <= batch.salesStartAt) {
    throw new InvalidBatchSalesPeriodError()
  }

  if (batch.salesEndAt > event.startsAt) {
    throw new InvalidBatchSalesWindowError()
  }

  const allocated = otherBatches.reduce((sum, other) => sum + other.quantity, 0)
  if (allocated + batch.quantity > event.capacity) {
    throw new EventCapacityExceededError({
      capacity: event.capacity,
      allocated,
      requested: batch.quantity,
    })
  }
}

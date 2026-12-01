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

import { type Batch, getAvailableQuantity, getBatchStatus } from '@/domain/entities/batch'
import { BatchNotOnSaleError } from '@/domain/errors/batch-not-on-sale.error'
import { CartItemLimitExceededError } from '@/domain/errors/cart-item-limit-exceeded.error'
import { InsufficientBatchStockError } from '@/domain/errors/insufficient-batch-stock.error'

export const MAX_QUANTITY_PER_BATCH = 6

/** O carrinho guarda só a intenção de compra. O preço sempre vem do lote. */
export type CartItem = {
  batchId: string
  quantity: number
}

/**
 * Garante que o lote pode atender a quantidade desejada para um item do carrinho.
 * O carrinho não reserva estoque: esta checagem melhora a UX, mas a garantia
 * contra venda duplicada pertence à etapa de reserva.
 */
export function ensureBatchCanSupply(batch: Batch, quantity: number, now: Date): void {
  if (getBatchStatus(batch, now) !== 'on_sale') {
    throw new BatchNotOnSaleError()
  }

  if (quantity > MAX_QUANTITY_PER_BATCH) {
    throw new CartItemLimitExceededError(MAX_QUANTITY_PER_BATCH)
  }

  const available = getAvailableQuantity(batch)
  if (quantity > available) {
    throw new InsufficientBatchStockError(available)
  }
}

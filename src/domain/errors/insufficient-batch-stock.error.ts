import { DomainError } from '@/domain/errors/domain.error'

export class InsufficientBatchStockError extends DomainError {
  constructor(available: number) {
    super('Quantidade indisponível no lote', 'INSUFFICIENT_BATCH_STOCK', { available })
  }
}

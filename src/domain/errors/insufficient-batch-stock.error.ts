import { AppError } from '@/utils/errors/app.error'

export class InsufficientBatchStockError extends AppError {
  constructor(available: number) {
    super('Quantidade indisponível no lote', 409, 'INSUFFICIENT_BATCH_STOCK', {
      available,
    })
  }
}

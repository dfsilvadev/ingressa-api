import { AppError } from '@/utils/errors/app.error'

export class BatchQuantityBelowSoldError extends AppError {
  constructor(sold: number) {
    super(
      'A quantidade do lote não pode ser menor que o total já vendido',
      409,
      'BATCH_QUANTITY_BELOW_SOLD',
      { sold },
    )
  }
}

import { DomainError } from '@/domain/errors/domain.error'

export class BatchQuantityBelowSoldError extends DomainError {
  constructor(sold: number) {
    super(
      'A quantidade do lote não pode ser menor que o total já vendido',
      'BATCH_QUANTITY_BELOW_SOLD',
      { sold },
    )
  }
}

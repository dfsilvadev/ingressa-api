import { DomainError } from '@/domain/errors/domain.error'

export class InvalidBatchSalesPeriodError extends DomainError {
  constructor() {
    super(
      'O fim da venda do lote deve ser posterior ao início',
      'INVALID_BATCH_SALES_PERIOD',
    )
  }
}

import { DomainError } from '@/domain/errors/domain.error'

export class InvalidBatchSalesWindowError extends DomainError {
  constructor() {
    super(
      'A venda do lote deve terminar antes do início do evento',
      'INVALID_BATCH_SALES_WINDOW',
    )
  }
}

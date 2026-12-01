import { DomainError } from '@/domain/errors/domain.error'

export class BatchNotOnSaleError extends DomainError {
  constructor() {
    super('Lote indisponível para venda', 'BATCH_NOT_ON_SALE')
  }
}

import { DomainError } from '@/domain/errors/domain.error'

export class BatchHasSalesError extends DomainError {
  constructor() {
    super('Não é possível excluir um lote com vendas', 'BATCH_HAS_SALES')
  }
}

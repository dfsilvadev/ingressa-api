import { DomainError } from '@/domain/errors/domain.error'

export class BatchNotFoundError extends DomainError {
  constructor() {
    super('Lote não encontrado', 'BATCH_NOT_FOUND')
  }
}

import { DomainError } from '@/domain/errors/domain.error'

export class EventNotFoundError extends DomainError {
  constructor() {
    super('Evento não encontrado', 'EVENT_NOT_FOUND')
  }
}

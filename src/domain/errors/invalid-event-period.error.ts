import { DomainError } from '@/domain/errors/domain.error'

export class InvalidEventPeriodError extends DomainError {
  constructor() {
    super('O término do evento deve ser posterior ao início', 'INVALID_EVENT_PERIOD')
  }
}

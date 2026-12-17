import { DomainError } from '@/domain/errors/domain.error'

type Details = { capacity: number; allocated: number; requested: number }

export class EventCapacityExceededError extends DomainError {
  constructor(details: Details) {
    super(
      'A soma dos lotes excede a capacidade do evento',
      'EVENT_CAPACITY_EXCEEDED',
      details,
    )
  }
}

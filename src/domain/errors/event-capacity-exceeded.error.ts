import { AppError } from '@/utils/errors/app.error'

type Details = { capacity: number; allocated: number; requested: number }

export class EventCapacityExceededError extends AppError {
  constructor(details: Details) {
    super(
      'A soma dos lotes excede a capacidade do evento',
      409,
      'EVENT_CAPACITY_EXCEEDED',
      details,
    )
  }
}

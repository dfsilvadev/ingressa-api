import { AppError } from '@/utils/errors/app.error'

export class EventNotFoundError extends AppError {
  constructor() {
    super('Evento não encontrado', 404, 'EVENT_NOT_FOUND')
  }
}

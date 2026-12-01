import { AppError } from '@/utils/errors/app.error'

export class BatchNotFoundError extends AppError {
  constructor() {
    super('Lote não encontrado', 404, 'BATCH_NOT_FOUND')
  }
}

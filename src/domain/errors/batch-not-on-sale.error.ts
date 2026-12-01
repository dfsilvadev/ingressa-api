import { AppError } from '@/utils/errors/app.error'

export class BatchNotOnSaleError extends AppError {
  constructor() {
    super('Lote indisponível para venda', 409, 'BATCH_NOT_ON_SALE')
  }
}

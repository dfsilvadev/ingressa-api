import { AppError } from '@/utils/errors/app.error'

export class InvalidBatchSalesWindowError extends AppError {
  constructor() {
    super(
      'A venda do lote deve terminar antes do início do evento',
      422,
      'INVALID_BATCH_SALES_WINDOW',
    )
  }
}

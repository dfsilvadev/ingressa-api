import { AppError } from '@/utils/errors/app.error'

export class InvalidBatchSalesPeriodError extends AppError {
  constructor() {
    super(
      'O fim da venda do lote deve ser posterior ao início',
      422,
      'INVALID_BATCH_SALES_PERIOD',
    )
  }
}

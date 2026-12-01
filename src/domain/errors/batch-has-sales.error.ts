import { AppError } from '@/utils/errors/app.error'

export class BatchHasSalesError extends AppError {
  constructor() {
    super('Não é possível excluir um lote com vendas', 409, 'BATCH_HAS_SALES')
  }
}

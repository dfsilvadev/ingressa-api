import { AppError } from '@/utils/errors/app.error'

export class CartItemLimitExceededError extends AppError {
  constructor(max: number) {
    super(
      `Limite de ${max} ingressos por lote excedido`,
      422,
      'CART_ITEM_LIMIT_EXCEEDED',
      { max },
    )
  }
}

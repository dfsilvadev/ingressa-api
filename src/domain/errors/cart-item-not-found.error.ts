import { AppError } from '@/utils/errors/app.error'

export class CartItemNotFoundError extends AppError {
  constructor() {
    super('Item não encontrado no carrinho', 404, 'CART_ITEM_NOT_FOUND')
  }
}

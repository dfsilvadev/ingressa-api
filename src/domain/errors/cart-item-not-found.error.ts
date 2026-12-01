import { DomainError } from '@/domain/errors/domain.error'

export class CartItemNotFoundError extends DomainError {
  constructor() {
    super('Item não encontrado no carrinho', 'CART_ITEM_NOT_FOUND')
  }
}

import { DomainError } from '@/domain/errors/domain.error'

export class CartItemLimitExceededError extends DomainError {
  constructor(max: number) {
    super(`Limite de ${max} ingressos por lote excedido`, 'CART_ITEM_LIMIT_EXCEEDED', {
      max,
    })
  }
}

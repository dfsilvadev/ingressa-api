export type DomainErrorCode =
  | 'EVENT_NOT_FOUND'
  | 'INVALID_EVENT_PERIOD'
  | 'EVENT_CAPACITY_EXCEEDED'
  | 'BATCH_NOT_FOUND'
  | 'BATCH_NOT_ON_SALE'
  | 'BATCH_HAS_SALES'
  | 'BATCH_QUANTITY_BELOW_SOLD'
  | 'INSUFFICIENT_BATCH_STOCK'
  | 'INVALID_BATCH_SALES_PERIOD'
  | 'INVALID_BATCH_SALES_WINDOW'
  | 'CART_ITEM_NOT_FOUND'
  | 'CART_ITEM_LIMIT_EXCEEDED'

/**
 * Base dos erros de negócio. Não conhece HTTP: carrega só um código estável
 * e detalhes. A tradução para status HTTP fica na camada de entrega.
 */
export abstract class DomainError extends Error {
  public readonly code: DomainErrorCode
  public readonly details?: unknown

  protected constructor(message: string, code: DomainErrorCode, details?: unknown) {
    super(message)
    this.name = this.constructor.name
    this.code = code
    this.details = details
  }
}

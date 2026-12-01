import type { DomainErrorCode } from '@/domain/errors/domain.error'

/**
 * Tradução de erros de negócio para HTTP. É um Record exaustivo: um código novo
 * em DomainErrorCode sem status aqui é erro de compilação, não um 500 em produção.
 *
 * 404: recurso inexistente. 409: conflito com o estado atual (estoque, vendas,
 * capacidade). 422: dado bem formado, mas que viola uma regra de negócio.
 */
export const domainErrorStatus: Record<DomainErrorCode, number> = {
  EVENT_NOT_FOUND: 404,
  BATCH_NOT_FOUND: 404,
  CART_ITEM_NOT_FOUND: 404,

  EVENT_CAPACITY_EXCEEDED: 409,
  BATCH_NOT_ON_SALE: 409,
  BATCH_HAS_SALES: 409,
  BATCH_QUANTITY_BELOW_SOLD: 409,
  INSUFFICIENT_BATCH_STOCK: 409,

  INVALID_EVENT_PERIOD: 422,
  INVALID_BATCH_SALES_PERIOD: 422,
  INVALID_BATCH_SALES_WINDOW: 422,
  CART_ITEM_LIMIT_EXCEEDED: 422,
}

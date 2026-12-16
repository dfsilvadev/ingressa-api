export const ORDER_STATUSES = ['pending', 'paid', 'cancelled', 'expired'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

/** O preço unitário é congelado no momento do pedido: mudanças no lote não o afetam. */
export type OrderItem = {
  batchId: string
  quantity: number
  /** Preço em centavos (inteiro) para evitar erro de arredondamento de ponto flutuante. */
  unitPriceInCents: number
}

export type Order = {
  id: string
  cartId: string
  status: OrderStatus
  totalInCents: number
  items: OrderItem[]
  createdAt: Date
}

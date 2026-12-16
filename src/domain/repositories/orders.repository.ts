import type { Order } from '@/domain/entities/order'

export interface OrdersRepository {
  create(order: Order): Promise<void>
  save(order: Order): Promise<void>
  findById(id: string): Promise<Order | null>
  findManyByCartId(cartId: string): Promise<Order[]>
}

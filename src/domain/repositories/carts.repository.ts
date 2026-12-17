import type { CartItem } from '@/domain/entities/cart'

export interface CartsRepository {
  findItems(cartId: string): Promise<CartItem[]>
  saveItems(cartId: string, items: CartItem[]): Promise<void>
}

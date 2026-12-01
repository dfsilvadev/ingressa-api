import type { CartItem } from '@/domain/entities/cart'
import type { CartsRepository } from '@/domain/repositories/carts.repository'

export class InMemoryCartsRepository implements CartsRepository {
  private readonly carts = new Map<string, CartItem[]>()

  async findItems(cartId: string): Promise<CartItem[]> {
    return structuredClone(this.carts.get(cartId) ?? [])
  }

  async saveItems(cartId: string, items: CartItem[]): Promise<void> {
    this.carts.set(cartId, structuredClone(items))
  }
}

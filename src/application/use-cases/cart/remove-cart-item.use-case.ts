import type { CartsRepository } from '@/domain/repositories/carts.repository'

export type RemoveCartItemInput = {
  cartId: string
  batchId: string
}

/** Idempotente: remover um item que não está no carrinho não é erro. */
export class RemoveCartItemUseCase {
  constructor(private readonly cartsRepository: CartsRepository) {}

  async execute({ cartId, batchId }: RemoveCartItemInput): Promise<void> {
    const items = await this.cartsRepository.findItems(cartId)
    const remaining = items.filter((item) => item.batchId !== batchId)

    if (remaining.length !== items.length) {
      await this.cartsRepository.saveItems(cartId, remaining)
    }
  }
}

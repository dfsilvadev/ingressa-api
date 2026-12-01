import { type Clock, systemClock } from '@/application/clock'
import { ensureBatchCanSupply } from '@/domain/entities/cart'
import { BatchNotFoundError } from '@/domain/errors/batch-not-found.error'
import { CartItemNotFoundError } from '@/domain/errors/cart-item-not-found.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { CartsRepository } from '@/domain/repositories/carts.repository'

export type UpdateCartItemInput = {
  cartId: string
  batchId: string
  quantity: number
}

/** Define a quantidade absoluta de um item já presente no carrinho. */
export class UpdateCartItemUseCase {
  constructor(
    private readonly cartsRepository: CartsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute({ cartId, batchId, quantity }: UpdateCartItemInput): Promise<void> {
    const items = await this.cartsRepository.findItems(cartId)
    const item = items.find((i) => i.batchId === batchId)
    if (!item) throw new CartItemNotFoundError()

    const batch = await this.batchesRepository.findById(batchId)
    if (!batch) throw new BatchNotFoundError()

    ensureBatchCanSupply(batch, quantity, this.clock())

    item.quantity = quantity
    await this.cartsRepository.saveItems(cartId, items)
  }
}

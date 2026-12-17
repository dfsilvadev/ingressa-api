import { type Clock, systemClock } from '@/application/clock'
import { ensureBatchCanSupply } from '@/domain/entities/cart'
import { BatchNotFoundError } from '@/domain/errors/batch-not-found.error'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { CartsRepository } from '@/domain/repositories/carts.repository'

export type AddCartItemInput = {
  cartId: string
  batchId: string
  quantity: number
}

/** Adiciona ao carrinho somando com o item existente do mesmo lote, sem duplicar linhas. */
export class AddCartItemUseCase {
  constructor(
    private readonly cartsRepository: CartsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute({ cartId, batchId, quantity }: AddCartItemInput): Promise<void> {
    const batch = await this.batchesRepository.findById(batchId)
    if (!batch) throw new BatchNotFoundError()

    const items = await this.cartsRepository.findItems(cartId)
    const existing = items.find((item) => item.batchId === batchId)
    const newQuantity = (existing?.quantity ?? 0) + quantity

    ensureBatchCanSupply(batch, newQuantity, this.clock())

    if (existing) existing.quantity = newQuantity
    else items.push({ batchId, quantity })

    await this.cartsRepository.saveItems(cartId, items)
  }
}

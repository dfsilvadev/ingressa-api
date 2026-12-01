import { beforeEach, describe, expect, it } from 'vitest'

import { AddCartItemUseCase } from '@/application/use-cases/cart/add-cart-item.use-case'
import { BatchNotOnSaleError } from '@/domain/errors/batch-not-on-sale.error'
import { CartItemLimitExceededError } from '@/domain/errors/cart-item-limit-exceeded.error'
import { InsufficientBatchStockError } from '@/domain/errors/insufficient-batch-stock.error'
import { NOW, daysFromNow, makeBatch } from '@/test/factories'

import { InMemoryBatchesRepository } from '@/utils/infrastructure/database/in-memory/in-memory-batches.repository'
import { InMemoryCartsRepository } from '@/utils/infrastructure/database/in-memory/in-memory-carts.repository'

describe('AddCartItemUseCase', () => {
  const cartId = 'cart-1'
  let cartsRepository: InMemoryCartsRepository
  let batchesRepository: InMemoryBatchesRepository
  let sut: AddCartItemUseCase

  beforeEach(() => {
    cartsRepository = new InMemoryCartsRepository()
    batchesRepository = new InMemoryBatchesRepository()
    sut = new AddCartItemUseCase(cartsRepository, batchesRepository, () => NOW)
  })

  it('merges repeated additions of the same batch into one item', async () => {
    const batch = makeBatch()
    await batchesRepository.create(batch)

    await sut.execute({ cartId, batchId: batch.id, quantity: 2 })
    await sut.execute({ cartId, batchId: batch.id, quantity: 3 })

    expect(await cartsRepository.findItems(cartId)).toEqual([
      { batchId: batch.id, quantity: 5 },
    ])
  })

  it('enforces the per-batch limit across additions', async () => {
    const batch = makeBatch()
    await batchesRepository.create(batch)
    await sut.execute({ cartId, batchId: batch.id, quantity: 4 })

    await expect(
      sut.execute({ cartId, batchId: batch.id, quantity: 3 }),
    ).rejects.toBeInstanceOf(CartItemLimitExceededError)
  })

  it('rejects a batch that is not on sale yet', async () => {
    const batch = makeBatch({ salesStartAt: daysFromNow(1), salesEndAt: daysFromNow(5) })
    await batchesRepository.create(batch)

    await expect(
      sut.execute({ cartId, batchId: batch.id, quantity: 1 }),
    ).rejects.toBeInstanceOf(BatchNotOnSaleError)
  })

  it('rejects more than what is left after previous sales', async () => {
    const batch = makeBatch({ quantity: 50, sold: 48 })
    await batchesRepository.create(batch)

    const result = sut.execute({ cartId, batchId: batch.id, quantity: 3 })

    await expect(result).rejects.toBeInstanceOf(InsufficientBatchStockError)
    await expect(result).rejects.toMatchObject({ details: { available: 2 } })
  })
})

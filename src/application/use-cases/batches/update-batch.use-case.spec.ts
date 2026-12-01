import { beforeEach, describe, expect, it } from 'vitest'

import { UpdateBatchUseCase } from '@/application/use-cases/batches/update-batch.use-case'
import { BatchNotFoundError } from '@/domain/errors/batch-not-found.error'
import { BatchQuantityBelowSoldError } from '@/domain/errors/batch-quantity-below-sold.error'
import { EventCapacityExceededError } from '@/domain/errors/event-capacity-exceeded.error'
import { InvalidBatchSalesPeriodError } from '@/domain/errors/invalid-batch-sales-period.error'
import { NOW, daysFromNow, makeBatch, makeEvent } from '@/test/factories'

import { InMemoryBatchesRepository } from '@/utils/infrastructure/database/in-memory/in-memory-batches.repository'
import { InMemoryEventsRepository } from '@/utils/infrastructure/database/in-memory/in-memory-events.repository'

describe('UpdateBatchUseCase', () => {
  let eventsRepository: InMemoryEventsRepository
  let batchesRepository: InMemoryBatchesRepository
  let sut: UpdateBatchUseCase

  const event = makeEvent({ capacity: 100 })

  beforeEach(async () => {
    eventsRepository = new InMemoryEventsRepository()
    batchesRepository = new InMemoryBatchesRepository()
    sut = new UpdateBatchUseCase(eventsRepository, batchesRepository, () => NOW)
    await eventsRepository.create(event)
  })

  it('does not allow the quantity to go below what was already sold', async () => {
    const batch = makeBatch({ eventId: event.id, quantity: 50, sold: 10 })
    await batchesRepository.create(batch)

    await expect(
      sut.execute({ eventId: event.id, batchId: batch.id, data: { quantity: 9 } }),
    ).rejects.toBeInstanceOf(BatchQuantityBelowSoldError)

    expect((await batchesRepository.findById(batch.id))?.quantity).toBe(50)
  })

  it('allows the quantity to match exactly what was already sold', async () => {
    const batch = makeBatch({ eventId: event.id, quantity: 50, sold: 10 })
    await batchesRepository.create(batch)

    const { batch: updated, status } = await sut.execute({
      eventId: event.id,
      batchId: batch.id,
      data: { quantity: 10 },
    })

    expect(updated.quantity).toBe(10)
    expect(status).toBe('sold_out')
  })

  it('leaves the batch itself out of the capacity sum', async () => {
    const batch = makeBatch({ eventId: event.id, quantity: 50 })
    await batchesRepository.create(batch)
    await batchesRepository.create(makeBatch({ eventId: event.id, quantity: 40 }))

    await expect(
      sut.execute({ eventId: event.id, batchId: batch.id, data: { quantity: 60 } }),
    ).resolves.toMatchObject({ batch: { quantity: 60 } })

    await expect(
      sut.execute({ eventId: event.id, batchId: batch.id, data: { quantity: 61 } }),
    ).rejects.toBeInstanceOf(EventCapacityExceededError)
  })

  it('checks the dates of the resulting batch, not only the field that was sent', async () => {
    const batch = makeBatch({ eventId: event.id, salesStartAt: daysFromNow(-1) })
    await batchesRepository.create(batch)

    await expect(
      sut.execute({
        eventId: event.id,
        batchId: batch.id,
        data: { salesEndAt: daysFromNow(-2) },
      }),
    ).rejects.toBeInstanceOf(InvalidBatchSalesPeriodError)
  })

  it('does not reveal a batch through the URL of another event', async () => {
    const batch = makeBatch({ eventId: event.id })
    await batchesRepository.create(batch)
    const otherEvent = makeEvent()
    await eventsRepository.create(otherEvent)

    await expect(
      sut.execute({ eventId: otherEvent.id, batchId: batch.id, data: { name: 'Hack' } }),
    ).rejects.toBeInstanceOf(BatchNotFoundError)
  })
})

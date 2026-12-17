import { beforeEach, describe, expect, it } from 'vitest'

import { DeleteBatchUseCase } from '@/application/use-cases/batches/delete-batch.use-case'
import { BatchHasSalesError } from '@/domain/errors/batch-has-sales.error'
import { BatchNotFoundError } from '@/domain/errors/batch-not-found.error'
import { makeBatch, makeEvent } from '@/test/factories'

import { InMemoryBatchesRepository } from '@/utils/infrastructure/database/in-memory/in-memory-batches.repository'
import { InMemoryEventsRepository } from '@/utils/infrastructure/database/in-memory/in-memory-events.repository'

describe('DeleteBatchUseCase', () => {
  let eventsRepository: InMemoryEventsRepository
  let batchesRepository: InMemoryBatchesRepository
  let sut: DeleteBatchUseCase

  const event = makeEvent()

  beforeEach(async () => {
    eventsRepository = new InMemoryEventsRepository()
    batchesRepository = new InMemoryBatchesRepository()
    sut = new DeleteBatchUseCase(eventsRepository, batchesRepository)
    await eventsRepository.create(event)
  })

  it('refuses to delete a batch that has sales and keeps it stored', async () => {
    const batch = makeBatch({ eventId: event.id, sold: 10 })
    await batchesRepository.create(batch)

    await expect(
      sut.execute({ eventId: event.id, batchId: batch.id }),
    ).rejects.toBeInstanceOf(BatchHasSalesError)

    expect(await batchesRepository.findById(batch.id)).not.toBeNull()
  })

  it('deletes a batch without sales', async () => {
    const batch = makeBatch({ eventId: event.id, sold: 0 })
    await batchesRepository.create(batch)

    await sut.execute({ eventId: event.id, batchId: batch.id })

    expect(await batchesRepository.findById(batch.id)).toBeNull()
  })

  it('fails with not found when the batch was already deleted', async () => {
    const batch = makeBatch({ eventId: event.id })
    await batchesRepository.create(batch)
    await sut.execute({ eventId: event.id, batchId: batch.id })

    await expect(
      sut.execute({ eventId: event.id, batchId: batch.id }),
    ).rejects.toBeInstanceOf(BatchNotFoundError)
  })
})

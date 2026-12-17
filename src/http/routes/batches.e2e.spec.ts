import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { app } from '@/app'

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString()

describe('batches routes (e2e)', () => {
  let eventId: string
  let batchId: string

  beforeAll(async () => {
    await app.ready()

    const event = await app.inject({
      method: 'POST',
      url: '/events',
      payload: {
        title: 'Show X',
        venue: 'Arena',
        startsAt: inDays(30),
        endsAt: inDays(31),
        capacity: 100,
      },
    })
    eventId = event.json().id

    const batch = await app.inject({
      method: 'POST',
      url: `/events/${eventId}/batches`,
      payload: {
        name: '1º lote',
        kind: 'full',
        priceInCents: 10000,
        quantity: 50,
        salesStartAt: inDays(-1),
        salesEndAt: inDays(10),
      },
    })
    batchId = batch.json().id
  })

  afterAll(() => app.close())

  it.each([
    ['null', null],
    ['zero', 0],
    ['boolean', true],
    ['date without time zone', '2027-01-01'],
    ['invalid string', 'amanhã'],
  ])('rejects a %s date on PATCH without changing the batch', async (_, value) => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/events/${eventId}/batches/${batchId}`,
      payload: { salesStartAt: value },
    })

    expect(response.statusCode).toBe(400)
    expect(response.json().errors).toHaveProperty('salesStartAt')

    const list = await app.inject({ url: `/events/${eventId}/batches` })
    const stored = list.json().batches.find((b: { id: string }) => b.id === batchId)
    expect(new Date(stored.salesStartAt).getFullYear()).not.toBe(1970)
  })

  it('rejects a null date when creating a batch', async () => {
    const response = await app.inject({
      method: 'POST',
      url: `/events/${eventId}/batches`,
      payload: {
        name: '2º lote',
        kind: 'full',
        priceInCents: 14000,
        quantity: 10,
        salesStartAt: null,
        salesEndAt: inDays(10),
      },
    })

    expect(response.statusCode).toBe(400)
  })

  it('rejects a null date when creating an event', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/events',
      payload: {
        title: 'Show Y',
        venue: 'Arena',
        startsAt: 0,
        endsAt: inDays(1),
        capacity: 10,
      },
    })

    expect(response.statusCode).toBe(400)
  })

  it('maps domain errors to HTTP status in the delivery layer', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/events/${eventId}/batches/${batchId}`,
      payload: { salesStartAt: inDays(5), salesEndAt: inDays(2) },
    })

    expect(response.statusCode).toBe(422)
    expect(response.json().code).toBe('INVALID_BATCH_SALES_PERIOD')
  })

  it('rejects an event that ends before it starts with 422', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/events',
      payload: {
        title: 'Show Z',
        venue: 'Arena',
        startsAt: inDays(5),
        endsAt: inDays(4),
        capacity: 10,
      },
    })

    expect(response.statusCode).toBe(422)
    expect(response.json().code).toBe('INVALID_EVENT_PERIOD')
  })
})

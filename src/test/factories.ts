import { randomUUID } from 'node:crypto'

import type { Batch } from '@/domain/entities/batch'
import type { Event } from '@/domain/entities/event'

/** Instante fixo usado como "agora" nos testes. */
export const NOW = new Date('2027-01-01T12:00:00Z')

export const daysFromNow = (days: number) =>
  new Date(NOW.getTime() + days * 24 * 60 * 60 * 1000)

export function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: randomUUID(),
    title: 'Show X',
    venue: 'Arena',
    startsAt: daysFromNow(30),
    endsAt: daysFromNow(31),
    capacity: 100,
    createdAt: NOW,
    ...overrides,
  }
}

/** Por padrão, um lote à venda em NOW, com 50 ingressos e nenhuma venda. */
export function makeBatch(overrides: Partial<Batch> = {}): Batch {
  return {
    id: randomUUID(),
    eventId: randomUUID(),
    name: '1º lote',
    kind: 'full',
    priceInCents: 10000,
    quantity: 50,
    sold: 0,
    salesStartAt: daysFromNow(-1),
    salesEndAt: daysFromNow(10),
    createdAt: NOW,
    ...overrides,
  }
}

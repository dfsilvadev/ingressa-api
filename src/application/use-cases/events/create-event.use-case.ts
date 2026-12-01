import { randomUUID } from 'node:crypto'

import { type Clock, systemClock } from '@/application/clock'
import type { Event } from '@/domain/entities/event'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export type CreateEventInput = Omit<Event, 'id' | 'createdAt'>

export class CreateEventUseCase {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute(input: CreateEventInput): Promise<Event> {
    const event: Event = { id: randomUUID(), ...input, createdAt: this.clock() }
    await this.eventsRepository.create(event)
    return event
  }
}

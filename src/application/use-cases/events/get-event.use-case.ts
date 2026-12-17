import type { Event } from '@/domain/entities/event'
import { EventNotFoundError } from '@/domain/errors/event-not-found.error'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export class GetEventUseCase {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async execute(eventId: string): Promise<Event> {
    const event = await this.eventsRepository.findById(eventId)
    if (!event) throw new EventNotFoundError()
    return event
  }
}

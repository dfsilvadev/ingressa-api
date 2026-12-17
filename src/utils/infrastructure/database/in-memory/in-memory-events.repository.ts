import type { Event } from '@/domain/entities/event'
import type {
  EventsRepository,
  FindManyEventsParams,
  FindManyEventsResult,
} from '@/domain/repositories/events.repository'

/**
 * Devolve cópias (structuredClone) para se comportar como um banco real:
 * quem lê não consegue alterar o estado armazenado por referência.
 */
export class InMemoryEventsRepository implements EventsRepository {
  private readonly items = new Map<string, Event>()

  async create(event: Event): Promise<void> {
    this.items.set(event.id, structuredClone(event))
  }

  async findById(id: string): Promise<Event | null> {
    const event = this.items.get(id)
    return event ? structuredClone(event) : null
  }

  async findMany({
    page,
    perPage,
    query,
  }: FindManyEventsParams): Promise<FindManyEventsResult> {
    const all = [...this.items.values()]
    const term = query?.toLowerCase()
    const filtered = term
      ? all.filter((event) => event.title.toLowerCase().includes(term))
      : all

    return {
      events: structuredClone(filtered.slice((page - 1) * perPage, page * perPage)),
      total: filtered.length,
    }
  }
}

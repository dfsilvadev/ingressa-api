import type {
  EventsRepository,
  FindManyEventsResult,
} from '@/domain/repositories/events.repository'

const EVENTS_PER_PAGE = 20

export type ListEventsInput = {
  page: number
  query?: string | undefined
}

export class ListEventsUseCase {
  constructor(private readonly eventsRepository: EventsRepository) {}

  execute({ page, query }: ListEventsInput): Promise<FindManyEventsResult> {
    return this.eventsRepository.findMany({ page, perPage: EVENTS_PER_PAGE, query })
  }
}

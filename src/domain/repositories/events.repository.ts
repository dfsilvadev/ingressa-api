import type { Event } from '@/domain/entities/event'

export type FindManyEventsParams = {
  page: number
  perPage: number
  query?: string | undefined
}

export type FindManyEventsResult = {
  events: Event[]
  total: number
}

export interface EventsRepository {
  create(event: Event): Promise<void>
  findById(id: string): Promise<Event | null>
  findMany(params: FindManyEventsParams): Promise<FindManyEventsResult>
}

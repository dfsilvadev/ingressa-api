import { InvalidEventPeriodError } from '@/domain/errors/invalid-event-period.error'

export type Event = {
  id: string
  title: string
  venue: string
  startsAt: Date
  endsAt: Date
  capacity: number
  createdAt: Date
}

export function ensureValidEventPeriod(event: Pick<Event, 'startsAt' | 'endsAt'>): void {
  if (event.endsAt <= event.startsAt) {
    throw new InvalidEventPeriodError()
  }
}

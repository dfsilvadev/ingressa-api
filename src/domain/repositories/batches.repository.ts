import type { Batch } from '@/domain/entities/batch'

export interface BatchesRepository {
  create(batch: Batch): Promise<void>
  save(batch: Batch): Promise<void>
  delete(id: string): Promise<void>
  findById(id: string): Promise<Batch | null>
  findManyByEventId(eventId: string): Promise<Batch[]>
}

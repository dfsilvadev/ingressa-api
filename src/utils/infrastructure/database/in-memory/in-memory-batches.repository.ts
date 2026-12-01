import type { Batch } from '@/domain/entities/batch'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'

export class InMemoryBatchesRepository implements BatchesRepository {
  private readonly items = new Map<string, Batch>()

  async create(batch: Batch): Promise<void> {
    this.items.set(batch.id, structuredClone(batch))
  }

  async save(batch: Batch): Promise<void> {
    this.items.set(batch.id, structuredClone(batch))
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id)
  }

  async findById(id: string): Promise<Batch | null> {
    const batch = this.items.get(id)
    return batch ? structuredClone(batch) : null
  }

  async findManyByEventId(eventId: string): Promise<Batch[]> {
    const batches = [...this.items.values()].filter((b) => b.eventId === eventId)
    return structuredClone(batches)
  }
}

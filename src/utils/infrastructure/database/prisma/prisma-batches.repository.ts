import { prisma } from './client'

import type { Batch } from '@/domain/entities/batch'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { Batch as PrismaBatch } from '@/generated/prisma/client'

function toDomain(row: PrismaBatch): Batch {
  const {
    id,
    eventId,
    name,
    kind,
    priceInCents,
    quantity,
    sold,
    salesStartAt,
    salesEndAt,
    createdAt,
  } = row
  return {
    id,
    eventId,
    name,
    kind,
    priceInCents,
    quantity,
    sold,
    salesStartAt,
    salesEndAt,
    createdAt,
  }
}

export class PrismaBatchesRepository implements BatchesRepository {
  async create(batch: Batch): Promise<void> {
    await prisma.batch.create({ data: batch })
  }

  async findById(id: string): Promise<Batch | null> {
    const row = await prisma.batch.findUnique({ where: { id } })
    return row ? toDomain(row) : null
  }

  async findManyByEventId(eventId: string): Promise<Batch[]> {
    const rows = await prisma.batch.findMany({
      where: { eventId },
      orderBy: { salesStartAt: 'asc' },
    })
    return rows.map(toDomain)
  }

  async save(batch: Batch): Promise<void> {
    const { name, kind, priceInCents, quantity, sold, salesStartAt, salesEndAt } = batch
    await prisma.batch.update({
      where: { id: batch.id },
      data: {
        name,
        kind,
        priceInCents,
        quantity,
        sold,
        salesStartAt,
        salesEndAt,
      },
    })
  }

  async delete(id: string): Promise<void> {
    await prisma.batch.delete({ where: { id } })
  }
}

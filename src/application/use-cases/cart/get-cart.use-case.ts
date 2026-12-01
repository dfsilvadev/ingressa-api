import { type Clock, systemClock } from '@/application/clock'
import { type BatchStatus, getBatchStatus } from '@/domain/entities/batch'
import type { Event } from '@/domain/entities/event'
import type { BatchesRepository } from '@/domain/repositories/batches.repository'
import type { CartsRepository } from '@/domain/repositories/carts.repository'
import type { EventsRepository } from '@/domain/repositories/events.repository'

export type CartLine = {
  batchId: string
  batchName: string
  eventId: string
  eventTitle: string
  unitPriceInCents: number
  quantity: number
  subtotalInCents: number
  status: BatchStatus
  /** false quando o lote virou, esgotou ou encerrou depois de ir para o carrinho. */
  purchasable: boolean
}

export type CartView = {
  items: CartLine[]
  totalInCents: number
}

/**
 * Monta o carrinho com os dados atuais de cada lote. O preço é sempre lido do lote,
 * nunca do cliente, e itens não compráveis ficam visíveis, mas fora do total.
 */
export class GetCartUseCase {
  constructor(
    private readonly cartsRepository: CartsRepository,
    private readonly batchesRepository: BatchesRepository,
    private readonly eventsRepository: EventsRepository,
    private readonly clock: Clock = systemClock,
  ) {}

  async execute(cartId: string): Promise<CartView> {
    const now = this.clock()
    const items = await this.cartsRepository.findItems(cartId)
    const eventsById = new Map<string, Event | null>()
    const lines: CartLine[] = []

    for (const item of items) {
      const batch = await this.batchesRepository.findById(item.batchId)
      if (!batch) continue

      if (!eventsById.has(batch.eventId)) {
        eventsById.set(batch.eventId, await this.eventsRepository.findById(batch.eventId))
      }
      const event = eventsById.get(batch.eventId)
      if (!event) continue

      const status = getBatchStatus(batch, now)
      lines.push({
        batchId: batch.id,
        batchName: batch.name,
        eventId: event.id,
        eventTitle: event.title,
        unitPriceInCents: batch.priceInCents,
        quantity: item.quantity,
        subtotalInCents: batch.priceInCents * item.quantity,
        status,
        purchasable: status === 'on_sale',
      })
    }

    const totalInCents = lines
      .filter((line) => line.purchasable)
      .reduce((sum, line) => sum + line.subtotalInCents, 0)

    return { items: lines, totalInCents }
  }
}

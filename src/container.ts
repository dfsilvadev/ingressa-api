import { CreateBatchUseCase } from '@/application/use-cases/batches/create-batch.use-case'
import { DeleteBatchUseCase } from '@/application/use-cases/batches/delete-batch.use-case'
import { ListBatchesUseCase } from '@/application/use-cases/batches/list-batches.use-case'
import { UpdateBatchUseCase } from '@/application/use-cases/batches/update-batch.use-case'
import { AddCartItemUseCase } from '@/application/use-cases/cart/add-cart-item.use-case'
import { GetCartUseCase } from '@/application/use-cases/cart/get-cart.use-case'
import { RemoveCartItemUseCase } from '@/application/use-cases/cart/remove-cart-item.use-case'
import { UpdateCartItemUseCase } from '@/application/use-cases/cart/update-cart-item.use-case'
import { CreateEventUseCase } from '@/application/use-cases/events/create-event.use-case'
import { GetEventUseCase } from '@/application/use-cases/events/get-event.use-case'
import { ListEventsUseCase } from '@/application/use-cases/events/list-events.use-case'

import { InMemoryBatchesRepository } from '@/utils/infrastructure/database/in-memory/in-memory-batches.repository'
import { InMemoryCartsRepository } from '@/utils/infrastructure/database/in-memory/in-memory-carts.repository'
import { InMemoryEventsRepository } from '@/utils/infrastructure/database/in-memory/in-memory-events.repository'

import { BatchesRepository } from './domain/repositories/batches.repository'
import { CartsRepository } from './domain/repositories/carts.repository'
import { EventsRepository } from './domain/repositories/events.repository'
import { OrdersRepository } from './domain/repositories/orders.repository'

export type Repositories = {
  eventsRepository: EventsRepository
  batchesRepository: BatchesRepository
  cartsRepository: CartsRepository
  ordersRepository: OrdersRepository
}

/**
 * Composition root: o único lugar que conhece as implementações concretas.
 * Trocar memória por Prisma significa mudar só as três linhas abaixo.
 */
const eventsRepository = new InMemoryEventsRepository()
const batchesRepository = new InMemoryBatchesRepository()
const cartsRepository = new InMemoryCartsRepository()

export const container = {
  createEvent: new CreateEventUseCase(eventsRepository),
  listEvents: new ListEventsUseCase(eventsRepository),
  getEvent: new GetEventUseCase(eventsRepository),

  createBatch: new CreateBatchUseCase(eventsRepository, batchesRepository),
  listBatches: new ListBatchesUseCase(eventsRepository, batchesRepository),
  updateBatch: new UpdateBatchUseCase(eventsRepository, batchesRepository),
  deleteBatch: new DeleteBatchUseCase(eventsRepository, batchesRepository),

  addCartItem: new AddCartItemUseCase(cartsRepository, batchesRepository),
  updateCartItem: new UpdateCartItemUseCase(cartsRepository, batchesRepository),
  removeCartItem: new RemoveCartItemUseCase(cartsRepository),
  getCart: new GetCartUseCase(cartsRepository, batchesRepository, eventsRepository),
}

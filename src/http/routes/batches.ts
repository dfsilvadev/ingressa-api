import { z } from 'zod'

import { container } from '@/container'
import { BATCH_KINDS, BATCH_STATUSES } from '@/domain/entities/batch'
import { batchPresenter } from '@/http/presenters/batch.presenter'

import type { FastifyInstance } from 'fastify'

const paramsSchema = z.object({ eventId: z.uuid() })

const createBodySchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    kind: z.enum(BATCH_KINDS),
    priceInCents: z.number().int().min(0),
    quantity: z.number().int().positive(),
    salesStartAt: z.coerce.date(),
    salesEndAt: z.coerce.date(),
  })
  .refine((data) => data.salesEndAt > data.salesStartAt, {
    message: 'salesEndAt deve ser posterior a salesStartAt',
    path: ['salesEndAt'],
  })

const listQuerySchema = z.object({
  status: z.enum(BATCH_STATUSES).optional(),
})

/** Registrado em /events/:eventId/batches: um lote só existe dentro de um evento. */
export async function batchesRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    const { eventId } = paramsSchema.parse(request.params)
    const body = createBodySchema.parse(request.body)

    const { batch, status } = await container.createBatch.execute({ eventId, ...body })

    return reply.status(201).send(batchPresenter(batch, status))
  })

  app.get('/', async (request) => {
    const { eventId } = paramsSchema.parse(request.params)
    const { status } = listQuerySchema.parse(request.query)

    const batches = await container.listBatches.execute({ eventId, status })

    return { batches: batches.map((item) => batchPresenter(item.batch, item.status)) }
  })
}

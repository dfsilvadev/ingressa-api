import { z } from 'zod'

import { container } from '@/container'
import { BATCH_KINDS, BATCH_STATUSES } from '@/domain/entities/batch'
import { batchPresenter } from '@/http/presenters/batch.presenter'
import { isoDateTimeSchema } from '@/http/schemas/iso-date-time.schema'

import type { FastifyInstance } from 'fastify'

const eventParamsSchema = z.object({ eventId: z.uuid() })
const batchParamsSchema = eventParamsSchema.extend({ batchId: z.uuid() })

const batchFieldsSchema = z.object({
  name: z.string().trim().min(2).max(60),
  kind: z.enum(BATCH_KINDS),
  priceInCents: z.number().int().min(0),
  quantity: z.number().int().positive(),
  salesStartAt: isoDateTimeSchema,
  salesEndAt: isoDateTimeSchema,
})

/**
 * A rota valida só o formato. Regras entre campos (como o fim da venda ser
 * posterior ao início) pertencem ao domínio, em ensureBatchFitsEvent.
 */
const createBodySchema = batchFieldsSchema

const updateBodySchema = batchFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar',
  })

const listQuerySchema = z.object({
  status: z.enum(BATCH_STATUSES).optional(),
})

/** Registrado em /events/:eventId/batches: um lote só existe dentro de um evento. */
export async function batchesRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    const { eventId } = eventParamsSchema.parse(request.params)
    const body = createBodySchema.parse(request.body)

    const { batch, status } = await container.createBatch.execute({ eventId, ...body })

    return reply.status(201).send(batchPresenter(batch, status))
  })

  app.get('/', async (request) => {
    const { eventId } = eventParamsSchema.parse(request.params)
    const { status } = listQuerySchema.parse(request.query)

    const batches = await container.listBatches.execute({ eventId, status })

    return { batches: batches.map((item) => batchPresenter(item.batch, item.status)) }
  })

  app.patch('/:batchId', async (request) => {
    const { eventId, batchId } = batchParamsSchema.parse(request.params)
    const data = updateBodySchema.parse(request.body)

    const { batch, status } = await container.updateBatch.execute({
      eventId,
      batchId,
      data,
    })

    return batchPresenter(batch, status)
  })

  app.delete('/:batchId', async (request, reply) => {
    const { eventId, batchId } = batchParamsSchema.parse(request.params)

    await container.deleteBatch.execute({ eventId, batchId })

    return reply.status(204).send()
  })
}

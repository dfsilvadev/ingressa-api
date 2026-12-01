import { z } from 'zod'

import { container } from '@/container'
import { batchesRoutes } from '@/http/routes/batches'
import { isoDateTimeSchema } from '@/http/schemas/iso-date-time.schema'

import type { FastifyInstance } from 'fastify'

const createBodySchema = z.object({
  title: z.string().trim().min(3).max(120),
  venue: z.string().trim().min(2),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema,
  capacity: z.number().int().positive(),
})

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  q: z.string().trim().optional(),
})

const paramsSchema = z.object({ id: z.uuid() })

export async function eventsRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    const data = createBodySchema.parse(request.body)
    const event = await container.createEvent.execute(data)

    return reply.status(201).send(event)
  })

  app.get('/', async (request) => {
    const { page, q } = listQuerySchema.parse(request.query)
    return container.listEvents.execute({ page, query: q })
  })

  app.get('/:id', async (request) => {
    const { id } = paramsSchema.parse(request.params)
    return container.getEvent.execute(id)
  })

  app.register(batchesRoutes, { prefix: '/:eventId/batches' })
}

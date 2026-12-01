import { FastifyInstance } from 'fastify'

export async function adminRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    if (request.headers['x-admin-key'] !== 'dev-only') {
      return reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  app.get('/stats', async () => ({ events: 0, orders: 0 }))
}

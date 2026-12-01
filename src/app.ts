import cookie from '@fastify/cookie'
import fastify from 'fastify'

import { errorHandler } from '@/http/error/error-handler'
import { cartRoutes } from '@/http/routes/cart'
import { eventsRoutes } from '@/http/routes/events'

import { env } from '@/utils/config/env'

import { version } from '../package.json'

export const app = fastify({
  logger: env.NODE_ENV !== 'test',
})

app.setErrorHandler(errorHandler)

app.register(cookie, { secret: env.COOKIE_SECRET })
app.register(eventsRoutes, { prefix: '/events' })
app.register(cartRoutes, { prefix: '/cart' })

app.get('/health', async () => {
  return {
    status: 'ok',
    version,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  }
})

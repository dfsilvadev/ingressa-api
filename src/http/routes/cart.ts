import { randomUUID } from 'node:crypto'
import { z } from 'zod'

import { container } from '@/container'
import { MAX_QUANTITY_PER_BATCH } from '@/domain/entities/cart'

import { env } from '@/utils/config/env'

import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'

const CART_COOKIE = 'cartId'
const CART_COOKIE_MAX_AGE_IN_SECONDS = 60 * 60 * 24 * 7

const quantitySchema = z.number().int().min(1).max(MAX_QUANTITY_PER_BATCH)
const addItemBodySchema = z.object({ batchId: z.uuid(), quantity: quantitySchema })
const updateItemBodySchema = z.object({ quantity: quantitySchema })
const itemParamsSchema = z.object({ batchId: z.uuid() })

function getOrCreateCartId(request: FastifyRequest, reply: FastifyReply): string {
  const raw = request.cookies[CART_COOKIE]
  if (raw) {
    const { valid, value } = request.unsignCookie(raw)
    if (valid && value) return value
  }

  const cartId = randomUUID()
  reply.setCookie(CART_COOKIE, cartId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    signed: true,
    maxAge: CART_COOKIE_MAX_AGE_IN_SECONDS,
  })
  return cartId
}

export async function cartRoutes(app: FastifyInstance) {
  app.get('/', async (request, reply) => {
    const cartId = getOrCreateCartId(request, reply)
    return container.getCart.execute(cartId)
  })

  app.post('/items', async (request, reply) => {
    const { batchId, quantity } = addItemBodySchema.parse(request.body)
    const cartId = getOrCreateCartId(request, reply)

    await container.addCartItem.execute({ cartId, batchId, quantity })

    return reply.status(201).send(await container.getCart.execute(cartId))
  })

  app.patch('/items/:batchId', async (request, reply) => {
    const { batchId } = itemParamsSchema.parse(request.params)
    const { quantity } = updateItemBodySchema.parse(request.body)
    const cartId = getOrCreateCartId(request, reply)

    await container.updateCartItem.execute({ cartId, batchId, quantity })

    return container.getCart.execute(cartId)
  })

  app.delete('/items/:batchId', async (request, reply) => {
    const { batchId } = itemParamsSchema.parse(request.params)
    const cartId = getOrCreateCartId(request, reply)

    await container.removeCartItem.execute({ cartId, batchId })

    return reply.status(204).send()
  })
}

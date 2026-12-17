import { prisma } from './client'

import type { CartItem } from '@/domain/entities/cart'
import type { CartsRepository } from '@/domain/repositories/carts.repository'

export class PrismaCartsRepository implements CartsRepository {
  async findItems(cartId: string): Promise<CartItem[]> {
    const rows = await prisma.cartItem.findMany({
      where: { cartId },
      select: { batchId: true, quantity: true },
      orderBy: { updatedAt: 'asc' },
    })
    return rows
  }

  async saveItems(cartId: string, items: CartItem[]): Promise<void> {
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { cartId } }),
      prisma.cartItem.createMany({
        data: items.map((item) => ({ cartId, ...item })),
      }),
    ])
  }
}

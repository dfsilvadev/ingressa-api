import { describe, expect, it } from 'vitest'

import { ensureBatchFitsEvent, getBatchStatus } from '@/domain/entities/batch'
import { EventCapacityExceededError } from '@/domain/errors/event-capacity-exceeded.error'
import { InvalidBatchSalesPeriodError } from '@/domain/errors/invalid-batch-sales-period.error'
import { InvalidBatchSalesWindowError } from '@/domain/errors/invalid-batch-sales-window.error'
import { NOW, daysFromNow, makeBatch, makeEvent } from '@/test/factories'

describe('getBatchStatus', () => {
  it('is scheduled before the sales window opens', () => {
    const batch = makeBatch({ salesStartAt: daysFromNow(1), salesEndAt: daysFromNow(5) })
    expect(getBatchStatus(batch, NOW)).toBe('scheduled')
  })

  it('is on_sale inside the sales window', () => {
    expect(getBatchStatus(makeBatch(), NOW)).toBe('on_sale')
  })

  it('is ended after the sales window closes', () => {
    const batch = makeBatch({
      salesStartAt: daysFromNow(-5),
      salesEndAt: daysFromNow(-1),
    })
    expect(getBatchStatus(batch, NOW)).toBe('ended')
  })

  it('is sold_out when everything was sold, even inside the window', () => {
    const batch = makeBatch({ quantity: 10, sold: 10 })
    expect(getBatchStatus(batch, NOW)).toBe('sold_out')
  })
})

describe('ensureBatchFitsEvent', () => {
  const event = makeEvent({ capacity: 100 })

  it('rejects a sales period that ends before it starts', () => {
    const batch = makeBatch({ salesStartAt: daysFromNow(5), salesEndAt: daysFromNow(2) })
    expect(() => ensureBatchFitsEvent(batch, event, [])).toThrow(
      InvalidBatchSalesPeriodError,
    )
  })

  it('rejects sales that end after the event starts', () => {
    const batch = makeBatch({ salesEndAt: daysFromNow(40) })
    expect(() => ensureBatchFitsEvent(batch, event, [])).toThrow(
      InvalidBatchSalesWindowError,
    )
  })

  it('rejects batches whose sum exceeds the event capacity', () => {
    const others = [makeBatch({ quantity: 60 })]
    expect(() =>
      ensureBatchFitsEvent(makeBatch({ quantity: 41 }), event, others),
    ).toThrow(EventCapacityExceededError)
  })

  it('accepts batches that fill the event capacity exactly', () => {
    const others = [makeBatch({ quantity: 60 })]
    expect(() =>
      ensureBatchFitsEvent(makeBatch({ quantity: 40 }), event, others),
    ).not.toThrow()
  })
})

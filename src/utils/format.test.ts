import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDayHeading, formatSignedCurrency, todayIsoDate } from './format'

describe('todayIsoDate', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the local date as YYYY-MM-DD', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 7, 9, 0)) // Dec 7, 9:00 local
    expect(todayIsoDate()).toBe('2026-12-07')
  })

  it('uses local time, not UTC, late in the evening', () => {
    // 11:30pm Pacific is already Dec 8 in UTC. toISOString() would get this wrong.
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 7, 23, 30))
    expect(todayIsoDate()).toBe('2026-12-07')
  })
})

describe('formatDayHeading', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('labels today and yesterday', () => {
    vi.setSystemTime(new Date(2026, 11, 7, 12, 0))
    expect(formatDayHeading('2026-12-07')).toBe('Today')
    expect(formatDayHeading('2026-12-06')).toBe('Yesterday')
  })

  it('handles the daylight-saving change (a 25-hour day)', () => {
    // US DST ended Nov 1, 2026, so Nov 1 was 25 hours long.
    vi.setSystemTime(new Date(2026, 10, 2, 0, 30))
    expect(formatDayHeading('2026-11-01')).toBe('Yesterday')
  })

  it('formats older dates as weekday, month and day', () => {
    vi.setSystemTime(new Date(2026, 11, 7, 12, 0))
    expect(formatDayHeading('2026-12-01')).toBe('Tuesday, Dec 1')
  })
})

describe('formatSignedCurrency', () => {
  it('prefixes credits with +', () => {
    expect(formatSignedCurrency(2400)).toBe('+$2,400.00')
  })

  it('shows debits without a sign', () => {
    expect(formatSignedCurrency(-5.75)).toBe('$5.75')
  })

  it('shows zero without a sign', () => {
    expect(formatSignedCurrency(0)).toBe('$0.00')
  })

  it('does not show "+$0.00" for a floating-point near-zero total', () => {
    const nearZero = 0.1 + 0.2 - 0.3 // 5.55e-17, not exactly 0
    expect(nearZero).toBeGreaterThan(0)
    expect(formatSignedCurrency(nearZero)).toBe('$0.00')
  })

  it('does not show "+" for a total that rounds down to zero cents', () => {
    expect(formatSignedCurrency(0.004)).toBe('$0.00')
  })
})

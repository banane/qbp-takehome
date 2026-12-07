import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDayHeading, todayIsoDate } from './format'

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

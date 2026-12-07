import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Category } from '../types'
import { parseAmount, validateDraft, type Draft } from './validation'

// Fixed "today" so date rules don't depend on when the tests run.
const TODAY = '2026-12-07'

function draft(overrides: Partial<Draft> = {}): Draft {
  return {
    merchant: 'Blue Bottle Coffee',
    category: Category.FoodAndDrink,
    direction: 'debit',
    amount: '5.75',
    date: TODAY,
    ...overrides,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 7, 12, 0))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('validateDraft', () => {
  it('accepts a complete draft and returns a NewTransaction', () => {
    const result = validateDraft(draft())
    expect(result).toEqual({
      ok: true,
      value: {
        merchant: 'Blue Bottle Coffee',
        category: Category.FoodAndDrink,
        amount: -5.75,
        date: TODAY,
      },
      warnings: {},
    })
  })

  describe('amount sign', () => {
    it('makes money out negative', () => {
      const result = validateDraft(draft({ direction: 'debit', amount: '20' }))
      expect(result.ok && result.value.amount).toBe(-20)
    })

    it('keeps money in positive', () => {
      const result = validateDraft(draft({ direction: 'credit', amount: '20' }))
      expect(result.ok && result.value.amount).toBe(20)
    })
  })

  describe('merchant', () => {
    it('trims surrounding spaces', () => {
      const result = validateDraft(draft({ merchant: '  Uber  ' }))
      expect(result.ok && result.value.merchant).toBe('Uber')
    })

    it.each(['', '   '])('rejects a blank merchant (%j)', (merchant) => {
      const result = validateDraft(draft({ merchant }))
      expect(result.ok).toBe(false)
      expect(!result.ok && result.errors.merchant).toBeTruthy()
    })
  })

  it('requires a category', () => {
    const result = validateDraft(draft({ category: '' }))
    expect(!result.ok && result.errors.category).toBeTruthy()
  })

  describe('amount', () => {
    it.each(['', 'abc', '0', '0.00', '0.001', '5.755', '1e5', ' ', '.'])('rejects %j', (amount) => {
      const result = validateDraft(draft({ amount }))
      expect(!result.ok && result.errors.amount).toMatch(/greater than 0/)
    })

    it('explains that the toggle sets the sign when a minus is typed', () => {
      const result = validateDraft(draft({ amount: '-5' }))
      expect(!result.ok && result.errors.amount).toMatch(/minus sign/)
    })
  })

  describe('date', () => {
    it('requires a date', () => {
      const result = validateDraft(draft({ date: '' }))
      expect(!result.ok && result.errors.date).toBeTruthy()
    })

    it.each([TODAY, '2026-12-06', '2025-01-15'])('has no warning for %s', (date) => {
      const result = validateDraft(draft({ date }))
      expect(result.ok).toBe(true)
      expect(result.warnings.date).toBeUndefined()
    })

    it('allows a future date but warns about it', () => {
      const result = validateDraft(draft({ date: '2026-12-08' }))
      expect(result.ok).toBe(true)
      expect(result.warnings.date).toMatch(/future/)
    })
  })

  it('reports every invalid field at once', () => {
    const result = validateDraft(draft({ merchant: '', category: '', amount: '', date: '' }))
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual([
      'amount',
      'category',
      'date',
      'merchant',
    ])
  })
})

describe('parseAmount', () => {
  it.each([
    ['5', 5],
    ['5.7', 5.7],
    ['5.75', 5.75],
    ['1000', 1000],
    ['1,000', 1000],
    ['1,000.50', 1000.5],
    ['12,345,678.90', 12345678.9],
    ['.50', 0.5],
    ['  42  ', 42],
  ])('parses %j as %d', (text, expected) => {
    expect(parseAmount(text)).toBe(expected)
  })

  it.each(['', '.', '0', '0.00', '-5', '1,00', '10,00.50', ',100', '5.755', '1e5', 'abc'])(
    'rejects %j',
    (text) => {
      expect(parseAmount(text)).toBeNull()
    },
  )
})

import { describe, expect, it } from 'vitest'
import { Category, type Transaction } from '../types'
import { transactions as seedTransactions } from '../data/transactions'
import { filterByCategories, filterByMerchant, groupByDay } from './transactions'

function tx(overrides: Partial<Transaction> & Pick<Transaction, 'id'>): Transaction {
  return {
    date: '2026-12-07',
    merchant: 'Merchant',
    category: Category.Shopping,
    amount: -10,
    ...overrides,
  }
}

describe('groupByDay', () => {
  it('groups by date, newest day first', () => {
    const groups = groupByDay([
      tx({ id: 'a', date: '2026-12-05' }),
      tx({ id: 'b', date: '2026-12-07' }),
      tx({ id: 'c', date: '2026-12-05' }),
    ])

    expect(groups.map((g) => g.date)).toEqual(['2026-12-07', '2026-12-05'])
    expect(groups[1]?.transactions.map((t) => t.id)).toEqual(['a', 'c'])
  })

  it('keeps list order within a day, so a prepended transaction tops its day', () => {
    const existing = [tx({ id: 'old1' }), tx({ id: 'old2' })]
    const groups = groupByDay([tx({ id: 'new' }), ...existing])

    expect(groups[0]?.transactions.map((t) => t.id)).toEqual(['new', 'old1', 'old2'])
  })

  it('creates a new group for a date that was not in the list', () => {
    const groups = groupByDay([
      tx({ id: 'new', date: '2026-11-20' }),
      tx({ id: 'a', date: '2026-12-07' }),
    ])

    expect(groups.map((g) => g.date)).toEqual(['2026-12-07', '2026-11-20'])
  })
})

describe('filterByCategories', () => {
  const transactions = [
    tx({ id: 'food', category: Category.FoodAndDrink }),
    tx({ id: 'gas', category: Category.Gas }),
    tx({ id: 'travel', category: Category.Travel }),
  ]

  it('returns everything when no categories are selected', () => {
    expect(filterByCategories(transactions, [])).toBe(transactions)
  })

  it('keeps only the selected category', () => {
    const result = filterByCategories(transactions, [Category.Gas])
    expect(result.map((t) => t.id)).toEqual(['gas'])
  })

  it('keeps any of several selected categories', () => {
    const result = filterByCategories(transactions, [Category.Gas, Category.Travel])
    expect(result.map((t) => t.id)).toEqual(['gas', 'travel'])
  })

  it('returns nothing when no transaction matches', () => {
    expect(filterByCategories(transactions, [Category.Income])).toEqual([])
  })
})

describe('filterByMerchant', () => {
  // Searches the real seed data, picking merchants that cover each kind of match.
  function merchantsMatching(query: string): string[] {
    return filterByMerchant(seedTransactions, query)
      .map((t) => t.merchant)
      .sort()
  }

  it('matches a full merchant name', () => {
    expect(merchantsMatching('Amazon')).toEqual(['Amazon'])
  })

  it('matches part of a name, anywhere in it', () => {
    expect(merchantsMatching('bottle')).toEqual(['Blue Bottle Coffee'])
  })

  it('ignores case', () => {
    expect(merchantsMatching('STARBUCKS')).toEqual(['Starbucks'])
    expect(merchantsMatching('starbucks')).toEqual(['Starbucks'])
  })

  it('returns every merchant that contains the text', () => {
    expect(merchantsMatching('co')).toEqual([
      'Acme Corp Payroll',
      'Blue Bottle Coffee',
      'Comcast',
      'Costco',
    ])
  })

  it('ignores spaces around the query', () => {
    expect(merchantsMatching('  uber  ')).toEqual(['Uber'])
  })

  it.each(['', '   '])('returns everything for a blank query (%j)', (query) => {
    expect(filterByMerchant(seedTransactions, query)).toBe(seedTransactions)
  })

  it('returns nothing when no merchant matches', () => {
    expect(merchantsMatching('zzz')).toEqual([])
  })

  it.each(['(', '[', '.', '*'])('treats %j as plain text, without throwing', (query) => {
    expect(merchantsMatching(query)).toEqual([])
  })

  it.each(["joe's", 'joe’s'])('matches a curly apostrophe with %j', (query) => {
    expect(merchantsMatching(query)).toEqual(['Trader Joe’s'])
  })
})

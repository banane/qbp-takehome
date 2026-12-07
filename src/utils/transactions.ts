import type { Transaction, TransactionCategory } from '../types'

export interface DayBucket {
  date: string
  transactions: Transaction[]
}

// Cheap enough to call on every render — do not store the result in state.
export function groupByDay(transactions: readonly Transaction[]): DayBucket[] {
  const groups = new Map<string, Transaction[]>()
  for (const transaction of transactions) {
    const bucket = groups.get(transaction.date) ?? []
    bucket.push(transaction)
    groups.set(transaction.date, bucket)
  }
  return Array.from(groups, ([date, items]) => ({ date, transactions: items })).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
}

// An empty category list means "no filter", so everything is returned.
export function filterByCategories(
  transactions: readonly Transaction[],
  categories: readonly TransactionCategory[],
): readonly Transaction[] {
  if (categories.length === 0) return transactions
  return transactions.filter((transaction) => categories.includes(transaction.category))
}

import { describe, expect, it } from 'vitest'
import { Category } from '../types'
import { categoryToggled, filtersCleared, searchQueryChanged } from './filtersSlice'
import { makeStore } from './index'
import { selectVisibleTransactions } from './selectors'

function visibleMerchants(store: ReturnType<typeof makeStore>): string[] {
  return selectVisibleTransactions(store.getState())
    .map((t) => t.merchant)
    .sort()
}

describe('selectVisibleTransactions', () => {
  it('shows everything with no filters', () => {
    const store = makeStore()
    expect(selectVisibleTransactions(store.getState())).toHaveLength(
      store.getState().transactions.length,
    )
  })

  it('combines category and search: a row must match both', () => {
    const store = makeStore()
    store.dispatch(searchQueryChanged('co'))
    // "co" alone matches Acme Corp Payroll, Blue Bottle Coffee, Comcast and Costco.
    store.dispatch(categoryToggled(Category.FoodAndDrink))
    store.dispatch(categoryToggled(Category.Utilities))

    expect(visibleMerchants(store)).toEqual(['Blue Bottle Coffee', 'Comcast'])
  })

  it('filtersCleared resets both category and search', () => {
    const store = makeStore()
    store.dispatch(searchQueryChanged('co'))
    store.dispatch(categoryToggled(Category.Utilities))

    store.dispatch(filtersCleared())

    expect(store.getState().filters).toEqual({ categories: [], searchQuery: '' })
  })
})

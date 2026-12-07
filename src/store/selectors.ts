import { createSelector } from '@reduxjs/toolkit'
import { filterByCategories } from '../utils/transactions'
import { selectCategoryFilter } from './filtersSlice'
import { selectTransactions } from './transactionsSlice'

// Selectors that combine more than one slice live here, so the slices
// don't need to import each other.

// The transactions the user should see, after filters are applied.
// Memoized: only recomputes when the list or the filters change.
export const selectVisibleTransactions = createSelector(
  [selectTransactions, selectCategoryFilter],
  (transactions, categories) => filterByCategories(transactions, categories),
)

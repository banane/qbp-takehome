import { createSelector } from '@reduxjs/toolkit'
import { filterByCategories, filterByMerchant } from '../utils/transactions'
import { selectCategoryFilter, selectSearchQuery } from './filtersSlice'
import { selectTransactions } from './transactionsSlice'

// Selectors that combine more than one slice live here, so the slices
// don't need to import each other.

// The transactions the user should see, after filters are applied.
// Filters combine with AND: a row must match the categories and the search.
// Memoized: only recomputes when the list or the filters change.
export const selectVisibleTransactions = createSelector(
  [selectTransactions, selectCategoryFilter, selectSearchQuery],
  (transactions, categories, searchQuery) =>
    filterByMerchant(filterByCategories(transactions, categories), searchQuery),
)

import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { TransactionCategory } from '../types'
import type { RootState } from './index'

// View filters applied on top of the transactions list.
export interface FiltersState {
  // Selected categories. Empty means "All categories".
  categories: TransactionCategory[]
  // Free-text merchant search, as typed. Empty means no search.
  searchQuery: string
}

const initialState: FiltersState = {
  categories: [],
  searchQuery: '',
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    categoryToggled(state, action: PayloadAction<TransactionCategory>) {
      const category = action.payload
      state.categories = state.categories.includes(category)
        ? state.categories.filter((c) => c !== category)
        : [...state.categories, category]
    },
    categoriesCleared(state) {
      state.categories = []
    },
    searchQueryChanged(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    searchQueryCleared(state) {
      state.searchQuery = ''
    },
    // Resets everything: categories and search.
    filtersCleared() {
      return initialState
    },
  },
})

export const {
  categoryToggled,
  categoriesCleared,
  searchQueryChanged,
  searchQueryCleared,
  filtersCleared,
} = filtersSlice.actions

export const selectCategoryFilter = (state: RootState): readonly TransactionCategory[] =>
  state.filters.categories

export const selectSearchQuery = (state: RootState): string => state.filters.searchQuery

export const selectHasActiveFilters = (state: RootState): boolean =>
  state.filters.categories.length > 0 || state.filters.searchQuery.trim() !== ''

export default filtersSlice.reducer

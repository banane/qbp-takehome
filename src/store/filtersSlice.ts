import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { TransactionCategory } from '../types'
import type { RootState } from './index'

// View filters applied on top of the transactions list.
export interface FiltersState {
  // Selected categories. Empty means "All categories".
  categories: TransactionCategory[]
}

const initialState: FiltersState = {
  categories: [],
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
  },
})

export const { categoryToggled, categoriesCleared } = filtersSlice.actions

export const selectCategoryFilter = (state: RootState): readonly TransactionCategory[] =>
  state.filters.categories

export default filtersSlice.reducer

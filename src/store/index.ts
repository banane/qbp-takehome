import { configureStore } from '@reduxjs/toolkit'
import filtersReducer from './filtersSlice'
import transactionsReducer from './transactionsSlice'

// A factory so tests can each start from a fresh store with the seed data.
export function makeStore() {
  return configureStore({
    reducer: {
      transactions: transactionsReducer,
      filters: filtersReducer,
    },
  })
}

export const store = makeStore()

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']

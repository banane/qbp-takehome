import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import { transactions as seedTransactions } from '../data/transactions'
import type { NewTransaction, Transaction } from '../types'
import type { RootState } from './index'

// The store is the source of truth for transactions; the seed data is only
// the initial value. State is in-memory and resets on page reload.
export type TransactionsState = Transaction[]

const initialState: TransactionsState = [...seedTransactions]

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    transactionAdded: {
      reducer(state, action: PayloadAction<Transaction>) {
        // Immer lets us "mutate" here; it produces a new array under the hood.
        state.unshift(action.payload)
      },
      // Generate the id outside the reducer so the reducer stays pure.
      prepare(transaction: NewTransaction) {
        return { payload: { ...transaction, id: nanoid() } }
      },
    },
    transactionDeleted(state, action: PayloadAction<string>) {
      return state.filter((transaction) => transaction.id !== action.payload)
    },
  },
})

export const { transactionAdded, transactionDeleted } = transactionsSlice.actions

export const selectTransactions = (state: RootState): readonly Transaction[] => state.transactions

export default transactionsSlice.reducer

import { createSlice } from '@reduxjs/toolkit'
import { transactions as seedTransactions } from '../data/transactions'
import type { Transaction } from '../types'
import type { RootState } from './index'

// The store is the source of truth for transactions; the seed data is only
// the initial value. State is in-memory and resets on page reload.
export type TransactionsState = Transaction[]

const initialState: TransactionsState = [...seedTransactions]

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {},
})

export const selectTransactions = (state: RootState): readonly Transaction[] => state.transactions

export default transactionsSlice.reducer

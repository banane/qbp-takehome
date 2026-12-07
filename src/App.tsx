import { useState } from 'react'
import { AddTransactionForm } from './components/AddTransactionForm'
import { CategoryFilter } from './components/CategoryFilter'
import { DayGroup } from './components/DayGroup'
import { SearchInput } from './components/SearchInput'
import { filtersCleared, selectHasActiveFilters } from './store/filtersSlice'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { selectVisibleTransactions } from './store/selectors'
import { transactionDeleted } from './store/transactionsSlice'
import type { Transaction } from './types'
import { groupByDay } from './utils/transactions'

export default function App() {
  const visibleTransactions = useAppSelector(selectVisibleTransactions)
  const hasActiveFilters = useAppSelector(selectHasActiveFilters)
  const dispatch = useAppDispatch()
  const grouped = groupByDay(visibleTransactions)
  // Shared by the form (confirmation message) and the list (row highlight).
  const [lastAddedId, setLastAddedId] = useState<string | null>(null)

  function handleDelete(transaction: Transaction) {
    dispatch(transactionDeleted(transaction.id))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Transactions</h1>
        <p className="subtitle">Recent transactions</p>
      </header>
      <AddTransactionForm lastAddedId={lastAddedId} onLastAddedIdChange={setLastAddedId} />
      <div className="list-toolbar">
        <CategoryFilter />
        <SearchInput />
      </div>
      <main className="app-main">
        {grouped.length === 0 ? (
          <div className="empty-state">
            {hasActiveFilters ? (
              <>
                <p>No transactions match these filters.</p>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => dispatch(filtersCleared())}
                >
                  Clear filters
                </button>
              </>
            ) : (
              <p>No transactions yet.</p>
            )}
          </div>
        ) : (
          grouped.map(({ date, transactions: dayTransactions }) => (
            <DayGroup
              key={date}
              date={date}
              transactions={dayTransactions}
              highlightedId={lastAddedId}
              onDelete={handleDelete}
            />
          ))
        )}
      </main>
    </div>
  )
}

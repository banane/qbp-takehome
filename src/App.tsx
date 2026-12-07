import { AddTransactionForm } from './components/AddTransactionForm'
import { DayGroup } from './components/DayGroup'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { selectVisibleTransactions } from './store/selectors'
import { transactionDeleted } from './store/transactionsSlice'
import type { Transaction } from './types'
import { groupByDay } from './utils/transactions'

export default function App() {
  const visibleTransactions = useAppSelector(selectVisibleTransactions)
  const dispatch = useAppDispatch()
  const grouped = groupByDay(visibleTransactions)

  function handleDelete(transaction: Transaction) {
    dispatch(transactionDeleted(transaction.id))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Transactions</h1>
        <p className="subtitle">Recent transactions</p>
      </header>
      <AddTransactionForm />
      <main className="app-main">
        {grouped.map(({ date, transactions: dayTransactions }) => (
          <DayGroup key={date} date={date} transactions={dayTransactions} onDelete={handleDelete} />
        ))}
      </main>
    </div>
  )
}

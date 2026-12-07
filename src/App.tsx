import { AddTransactionForm } from './components/AddTransactionForm'
import { DayGroup } from './components/DayGroup'
import { useAppSelector } from './store/hooks'
import { selectTransactions } from './store/transactionsSlice'
import { groupByDay } from './utils/transactions'

export default function App() {
  const transactions = useAppSelector(selectTransactions)
  const grouped = groupByDay(transactions)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Transactions</h1>
        <p className="subtitle">Recent transactions</p>
      </header>
      <AddTransactionForm />
      <main className="app-main">
        {grouped.map(({ date, transactions: dayTransactions }) => (
          <DayGroup key={date} date={date} transactions={dayTransactions} />
        ))}
      </main>
    </div>
  )
}

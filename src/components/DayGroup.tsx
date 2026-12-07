import type { Transaction } from '../types'
import { TransactionRow } from './TransactionRow'
import { formatDayHeading, formatSignedCurrency } from '../utils/format'

interface Props {
  date: string
  transactions: Transaction[]
  // Id of a row to highlight (the one just added), or null.
  highlightedId: string | null
  onDelete: (transaction: Transaction) => void
}

export function DayGroup({ date, transactions, highlightedId, onDelete }: Props) {
  // Net sum of the transactions in this group. With filters active, this
  // reflects the visible rows for the day, not the underlying total.
  const dayTotal = transactions.reduce((sum, t) => sum + t.amount, 0)

  return (
    <section className="day-group">
      <header className="day-header">
        <h2 className="day-heading">{formatDayHeading(date)}</h2>
        <span className="day-total">{formatSignedCurrency(dayTotal)}</span>
      </header>
      <ul className="transaction-list">
        {transactions.map((t) => (
          <TransactionRow
            key={t.id}
            transaction={t}
            isHighlighted={t.id === highlightedId}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  )
}

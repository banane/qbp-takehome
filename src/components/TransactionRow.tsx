import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Transaction } from '../types'
import { formatCurrency } from '../utils/format'

interface Props {
  transaction: Transaction
  onDelete: (transaction: Transaction) => void
}

export function TransactionRow({ transaction, onDelete }: Props) {
  const { merchant, category, amount } = transaction
  const isCredit = amount > 0
  const amountClass = isCredit ? 'amount-credit' : 'amount-debit'
  const displayAmount = `${isCredit ? '+' : ''}${formatCurrency(Math.abs(amount))}`

  // Deleting is a two-step action: × asks, then the user confirms inline.
  const [isConfirming, setIsConfirming] = useState(false)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const deleteButtonRef = useRef<HTMLButtonElement>(null)
  const shouldRestoreFocus = useRef(false)

  // Keyboard users land on the safe choice (Cancel) when the prompt opens,
  // and back on × when they cancel.
  useEffect(() => {
    if (isConfirming) {
      cancelButtonRef.current?.focus()
    } else if (shouldRestoreFocus.current) {
      shouldRestoreFocus.current = false
      deleteButtonRef.current?.focus()
    }
  }, [isConfirming])

  function cancel() {
    shouldRestoreFocus.current = true
    setIsConfirming(false)
  }

  function handleConfirmKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') cancel()
  }

  if (isConfirming) {
    return (
      <li className="transaction-row transaction-row-confirming">
        <div
          className="confirm-delete"
          role="group"
          aria-label={`Confirm delete of ${displayAmount} transaction at ${merchant}`}
          onKeyDown={handleConfirmKeyDown}
        >
          <span className="confirm-delete-message">
            Delete this <strong>{displayAmount}</strong> transaction at {merchant}?
          </span>
          <div className="confirm-delete-actions">
            <button
              ref={cancelButtonRef}
              type="button"
              className="button-secondary"
              onClick={cancel}
            >
              Cancel
            </button>
            <button type="button" className="button-danger" onClick={() => onDelete(transaction)}>
              Delete
            </button>
          </div>
        </div>
      </li>
    )
  }

  return (
    <li className="transaction-row">
      <div className="transaction-main">
        <span className="transaction-merchant">{merchant}</span>
        <span className="transaction-category">{category}</span>
      </div>
      <span className={`transaction-amount ${amountClass}`}>{displayAmount}</span>
      <button
        ref={deleteButtonRef}
        type="button"
        className="delete-button"
        onClick={() => setIsConfirming(true)}
        aria-label={`Delete ${displayAmount} transaction at ${merchant}`}
        title="Delete transaction"
      >
        ×
      </button>
    </li>
  )
}

import { useState, type FormEvent } from 'react'
import { categoriesCleared } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectVisibleTransactions } from '../store/selectors'
import { selectTransactions, transactionAdded } from '../store/transactionsSlice'
import { TRANSACTION_CATEGORIES, type TransactionCategory } from '../types'
import { formatDayHeading, formatSignedCurrency, todayIsoDate } from '../utils/format'
import { validateDraft, type Draft, type DraftErrors } from '../utils/validation'

function emptyDraft(): Draft {
  return { merchant: '', category: '', direction: 'debit', amount: '', date: todayIsoDate() }
}

interface Props {
  // The transaction most recently added from this form, or null. Owned by App
  // so the list can highlight the same row.
  lastAddedId: string | null
  onLastAddedIdChange: (id: string | null) => void
}

export function AddTransactionForm({ lastAddedId, onLastAddedIdChange }: Props) {
  const dispatch = useAppDispatch()
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  // Errors only appear after a submit attempt, so the user isn't nagged while typing.
  const [errors, setErrors] = useState<DraftErrors>({})
  // Warnings (e.g. future date) are cheap to compute and shown live.
  const { warnings } = validateDraft(draft)

  // Confirm the add, or explain that the current filters hide the new row
  // (otherwise it looks like the add failed). Derived from the store, so it
  // updates by itself when filters change, and disappears if the row is deleted.
  const allTransactions = useAppSelector(selectTransactions)
  const visibleTransactions = useAppSelector(selectVisibleTransactions)
  const lastAdded = allTransactions.find((t) => t.id === lastAddedId)
  const isLastAddedHidden =
    lastAdded !== undefined && !visibleTransactions.some((t) => t.id === lastAdded.id)

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }))
    onLastAddedIdChange(null)
    // Clear a field's error as soon as the user edits it.
    const key: keyof Draft = field
    if (key !== 'direction') {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateDraft(draft)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    const { payload: added } = dispatch(transactionAdded(result.value))
    onLastAddedIdChange(added.id)
    setDraft(emptyDraft())
    setErrors({})
  }

  return (
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <h2 className="add-form-title">Add transaction</h2>

      <div className="add-form-grid">
        <label className="field field-wide">
          <span className="field-label">Merchant</span>
          <input
            type="text"
            value={draft.merchant}
            onChange={(e) => update('merchant', e.target.value)}
            placeholder="e.g. Blue Bottle Coffee"
            aria-invalid={errors.merchant !== undefined}
          />
          {errors.merchant && <span className="field-error">{errors.merchant}</span>}
        </label>

        <label className="field">
          <span className="field-label">Category</span>
          <select
            value={draft.category}
            onChange={(e) => update('category', e.target.value as TransactionCategory | '')}
            aria-invalid={errors.category !== undefined}
          >
            <option value="" disabled>
              Select a category
            </option>
            {TRANSACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <span className="field-error">{errors.category}</span>}
        </label>

        <label className="field">
          <span className="field-label">Date</span>
          <input
            type="date"
            value={draft.date}
            onChange={(e) => update('date', e.target.value)}
            aria-invalid={errors.date !== undefined}
          />
          {errors.date && <span className="field-error">{errors.date}</span>}
          {!errors.date && warnings.date && <span className="field-warning">{warnings.date}</span>}
        </label>

        <fieldset className="field direction-toggle">
          <legend className="field-label">Type</legend>
          <label>
            <input
              type="radio"
              name="direction"
              checked={draft.direction === 'debit'}
              onChange={() => update('direction', 'debit')}
            />
            Money out
          </label>
          <label>
            <input
              type="radio"
              name="direction"
              checked={draft.direction === 'credit'}
              onChange={() => update('direction', 'credit')}
            />
            Money in
          </label>
        </fieldset>

        <label className="field">
          <span className="field-label">Amount</span>
          <input
            type="text"
            inputMode="decimal"
            value={draft.amount}
            onChange={(e) => update('amount', e.target.value)}
            placeholder="0.00"
            aria-invalid={errors.amount !== undefined}
          />
          {errors.amount ? (
            <span className="field-error">{errors.amount}</span>
          ) : (
            <span className="field-hint">Enter without a sign. Type sets plus or minus.</span>
          )}
        </label>
      </div>

      <div className="add-form-actions">
        <div className="add-form-status" role="status">
          {lastAdded && !isLastAddedHidden && (
            <span className="add-form-success">
              ✓ Added <strong>{lastAdded.merchant}</strong> (
              {formatSignedCurrency(lastAdded.amount)}) to {formatDayHeading(lastAdded.date)}.
            </span>
          )}
          {isLastAddedHidden && (
            <>
              Added. It's hidden by your category filter.{' '}
              <button
                type="button"
                className="button-link"
                onClick={() => dispatch(categoriesCleared())}
              >
                Show all categories
              </button>
            </>
          )}
        </div>
        <button type="submit" className="button-primary">
          Add transaction
        </button>
      </div>
    </form>
  )
}

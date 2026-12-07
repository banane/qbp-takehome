import { useState, type FormEvent } from 'react'
import { TRANSACTION_CATEGORIES, type TransactionCategory } from '../types'
import { todayIsoDate } from '../utils/format'

type Direction = 'debit' | 'credit'

// Raw form values as the user typed them. Amount stays a string until
// submit so partial input like "12." isn't lost while typing.
interface Draft {
  merchant: string
  category: TransactionCategory | ''
  direction: Direction
  amount: string
  date: string
}

function emptyDraft(): Draft {
  return { merchant: '', category: '', direction: 'debit', amount: '', date: todayIsoDate() }
}

export function AddTransactionForm() {
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  // Future dates are allowed but flagged. ISO dates compare correctly as strings.
  // Moves into the validation module (as a non-blocking warning) in a later commit.
  const isFutureDate = draft.date > todayIsoDate()

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Validation and dispatching to the store come in the next commits.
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
          />
        </label>

        <label className="field">
          <span className="field-label">Category</span>
          <select
            value={draft.category}
            onChange={(e) => update('category', e.target.value as TransactionCategory | '')}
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
        </label>

        <label className="field">
          <span className="field-label">Date</span>
          <input type="date" value={draft.date} onChange={(e) => update('date', e.target.value)} />
          {isFutureDate && (
            <span className="field-warning">This date is in the future. Is that right?</span>
          )}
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
          />
          <span className="field-hint">Enter without a sign. Type sets plus or minus.</span>
        </label>
      </div>

      <div className="add-form-actions">
        <button type="submit" className="button-primary">
          Add transaction
        </button>
      </div>
    </form>
  )
}

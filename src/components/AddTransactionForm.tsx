import { useState, type FormEvent } from 'react'
import { useAppDispatch } from '../store/hooks'
import { transactionAdded } from '../store/transactionsSlice'
import { TRANSACTION_CATEGORIES, type TransactionCategory } from '../types'
import { todayIsoDate } from '../utils/format'
import { validateDraft, type Draft, type DraftErrors } from '../utils/validation'

function emptyDraft(): Draft {
  return { merchant: '', category: '', direction: 'debit', amount: '', date: todayIsoDate() }
}

export function AddTransactionForm() {
  const dispatch = useAppDispatch()
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  // Errors only appear after a submit attempt, so the user isn't nagged while typing.
  const [errors, setErrors] = useState<DraftErrors>({})
  // Warnings (e.g. future date) are cheap to compute and shown live.
  const { warnings } = validateDraft(draft)

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }))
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
    dispatch(transactionAdded(result.value))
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
        <button type="submit" className="button-primary">
          Add transaction
        </button>
      </div>
    </form>
  )
}

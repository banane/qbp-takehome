import type { NewTransaction, TransactionCategory } from '../types'
import { todayIsoDate } from './format'

export type Direction = 'debit' | 'credit'

// Raw form values as the user typed them. Amount stays a string until
// validation so partial input like "12." isn't lost while typing.
export interface Draft {
  merchant: string
  category: TransactionCategory | ''
  direction: Direction
  amount: string
  date: string
}

export type DraftField = 'merchant' | 'category' | 'amount' | 'date'

// Errors block submit; warnings are shown but don't.
export type DraftErrors = Partial<Record<DraftField, string>>
export type DraftWarnings = Partial<Record<DraftField, string>>

export type DraftValidation =
  | { ok: true; value: NewTransaction; warnings: DraftWarnings }
  | { ok: false; errors: DraftErrors; warnings: DraftWarnings }

const AMOUNT_RE = /^\d+(\.\d{1,2})?$/
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function validateDraft(draft: Draft): DraftValidation {
  const errors: DraftErrors = {}
  const warnings: DraftWarnings = {}

  const merchant = draft.merchant.trim()
  if (merchant === '') {
    errors.merchant = 'Enter a merchant.'
  }

  if (draft.category === '') {
    errors.category = 'Choose a category.'
  }

  const amountText = draft.amount.trim()
  const magnitude = Number(amountText)
  if (!AMOUNT_RE.test(amountText) || magnitude === 0) {
    errors.amount = 'Enter an amount greater than 0, with up to 2 decimals.'
  }

  if (!ISO_DATE_RE.test(draft.date)) {
    errors.date = 'Choose a date.'
  } else if (draft.date > todayIsoDate()) {
    // ISO dates compare correctly as strings.
    warnings.date = 'This date is in the future. Is that right?'
  }

  // The category check is already covered by `errors`, but repeating it here
  // lets TypeScript narrow `draft.category` to TransactionCategory below.
  if (Object.keys(errors).length > 0 || draft.category === '') {
    return { ok: false, errors, warnings }
  }

  return {
    ok: true,
    value: {
      merchant,
      category: draft.category,
      date: draft.date,
      // The sign is the source of truth on Transaction: debits are negative.
      amount: draft.direction === 'debit' ? -magnitude : magnitude,
    },
    warnings,
  }
}

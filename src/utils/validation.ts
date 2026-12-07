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

// Whole part is plain digits or correctly grouped thousands ("1,000"), and may
// be left out (".50"). Up to 2 decimals.
const AMOUNT_RE = /^(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{1,2})?$/
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Parses the unsigned amount the user typed. Returns null if it isn't a
// valid positive amount. The sign comes from the money in/out toggle.
export function parseAmount(text: string): number | null {
  const trimmed = text.trim()
  if (trimmed === '' || trimmed === '.' || !AMOUNT_RE.test(trimmed)) return null
  const value = Number(trimmed.replace(/,/g, ''))
  return value > 0 ? value : null
}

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

  const magnitude = parseAmount(draft.amount)
  if (draft.amount.trim().startsWith('-')) {
    errors.amount = 'Leave out the minus sign. Choose "Money out" instead.'
  } else if (magnitude === null) {
    errors.amount = 'Enter an amount greater than 0, with up to 2 decimals.'
  }

  if (!ISO_DATE_RE.test(draft.date)) {
    errors.date = 'Choose a date.'
  } else if (draft.date > todayIsoDate()) {
    // ISO dates compare correctly as strings.
    warnings.date = 'This date is in the future. Is that right?'
  }

  // The category and amount checks are already covered by `errors`, but
  // repeating them here lets TypeScript narrow their types below.
  if (Object.keys(errors).length > 0 || draft.category === '' || magnitude === null) {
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

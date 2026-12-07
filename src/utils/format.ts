const MS_PER_DAY = 86_400_000
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

// Amount with a leading "+" for credits and no sign for debits, matching how
// the list shows money in vs. out. Rounds to cents first so floating-point
// leftovers (e.g. 0.1 + 0.2 - 0.3) don't display as "+$0.00".
export function formatSignedCurrency(amount: number): string {
  const cents = Math.round(amount * 100)
  return `${cents > 0 ? '+' : ''}${formatCurrency(Math.abs(cents) / 100)}`
}

export function formatDayHeading(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  const today = startOfDay(new Date())
  const diffDays = Math.round((today.getTime() - date.getTime()) / MS_PER_DAY)

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}

function parseIsoDate(isoDate: string): Date {
  const match = ISO_DATE_RE.exec(isoDate)
  if (!match) {
    throw new Error(`Expected YYYY-MM-DD, got "${isoDate}"`)
  }
  // Regex guarantees three capture groups.
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function startOfDay(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

// Local-time YYYY-MM-DD, matching the format of `Transaction.date`.
export function todayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

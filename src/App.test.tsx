// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { makeStore } from './store'
import { formatDayHeading } from './utils/format'

// End-to-end-style tests through the real UI and a real (fresh) store.

afterEach(cleanup)

function renderApp() {
  const user = userEvent.setup()
  render(
    <Provider store={makeStore()}>
      <App />
    </Provider>,
  )
  return { user }
}

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// The transaction list (as opposed to the form, whose messages also mention merchants).
function list(): HTMLElement {
  return screen.getByRole('main')
}

// The day section a transaction row is rendered in.
function daySectionOf(element: HTMLElement): HTMLElement {
  const section = element.closest('section')
  if (!section) throw new Error('Row is not inside a day group')
  return section
}

describe('adding a transaction', () => {
  it('adds a valid transaction to the top of today and resets the form', async () => {
    const { user } = renderApp()

    await user.type(screen.getByLabelText(/^Merchant/), 'Test Bakery')
    await user.selectOptions(screen.getByLabelText(/^Category/), 'Groceries')
    await user.type(screen.getByLabelText(/^Amount/), '12.50')
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))

    const merchant = within(list()).getByText('Test Bakery')
    const today = daySectionOf(merchant)
    expect(within(today).getByRole('heading', { name: 'Today' })).toBeTruthy()

    // First row of today's group, shown as money out (no "+").
    const firstRow = within(today).getAllByRole('listitem')[0]
    expect(firstRow?.textContent).toContain('Test Bakery')
    expect(firstRow?.textContent).toContain('$12.50')
    expect(firstRow?.textContent).not.toContain('+')

    expect((screen.getByLabelText(/^Merchant/) as HTMLInputElement).value).toBe('')

    // Call-outs: a confirmation message, and the new row is highlighted.
    expect(screen.getByRole('status').textContent).toBe('✓ Added Test Bakery ($12.50) to Today.')
    expect(firstRow?.classList.contains('transaction-row-new')).toBe(true)

    // The confirmation clears once the user starts the next transaction.
    await user.type(screen.getByLabelText(/^Merchant/), 'N')
    expect(screen.getByRole('status').textContent).toBe('')
    expect(firstRow?.classList.contains('transaction-row-new')).toBe(false)

    // The new transaction is searchable like any other (lowercase, partial).
    await user.type(screen.getByRole('searchbox', { name: 'Search merchants' }), 'bakery')
    const rows = within(list()).getAllByRole('listitem')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.textContent).toContain('Test Bakery')
  })

  it('creates a new day group for a date that is not shown yet', async () => {
    const { user } = renderApp()
    const date = isoDaysAgo(10)
    expect(screen.queryByRole('heading', { name: formatDayHeading(date) })).toBeNull()

    await user.type(screen.getByLabelText(/^Merchant/), 'Old Receipt')
    await user.selectOptions(screen.getByLabelText(/^Category/), 'Shopping')
    await user.click(screen.getByLabelText('Money in'))
    await user.type(screen.getByLabelText(/^Amount/), '40')
    const dateInput = screen.getByLabelText(/^Date/)
    await user.clear(dateInput)
    await user.type(dateInput, date)
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))

    const section = daySectionOf(within(list()).getByText('Old Receipt'))
    expect(within(section).getByRole('heading', { name: formatDayHeading(date) })).toBeTruthy()
    expect(section.textContent).toContain('+$40.00')
  })

  it('shows errors and adds nothing when the form is invalid', async () => {
    const { user } = renderApp()
    const rowsBefore = screen.getAllByRole('listitem').length

    await user.click(screen.getByRole('button', { name: 'Add transaction' }))

    expect(screen.getByText('Enter a merchant.')).toBeTruthy()
    expect(screen.getByText('Choose a category.')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(rowsBefore)
  })

  it('tells the user when a filter hides the new transaction', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Categories/ }))
    await user.click(screen.getByLabelText('Groceries'))
    await user.keyboard('{Escape}')

    await user.type(screen.getByLabelText(/^Merchant/), 'Hidden Gas Stop')
    await user.selectOptions(screen.getByLabelText(/^Category/), 'Gas')
    await user.type(screen.getByLabelText(/^Amount/), '30')
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))

    expect(within(list()).queryByText('Hidden Gas Stop')).toBeNull()
    expect(screen.getByRole('status').textContent).toMatch(/hidden by your current filters/)

    await user.click(
      within(screen.getByRole('status')).getByRole('button', { name: 'Clear filters' }),
    )

    expect(within(list()).getByText('Hidden Gas Stop')).toBeTruthy()
    // Now visible, so the notice turns into the normal confirmation.
    expect(screen.getByRole('status').textContent).toMatch(/^✓ Added Hidden Gas Stop/)
  })
})

describe('searching by merchant', () => {
  function searchBox(): HTMLInputElement {
    return screen.getByRole('searchbox', { name: 'Search merchants' }) as HTMLInputElement
  }

  function visibleMerchants(): string[] {
    return Array.from(
      list().querySelectorAll('.transaction-merchant'),
      (el) => el.textContent ?? '',
    ).sort()
  }

  it('narrows the list as the user types', async () => {
    const { user } = renderApp()

    await user.type(searchBox(), 'coffee')

    expect(visibleMerchants()).toEqual(['Blue Bottle Coffee'])
  })

  it('shows a clear button only when there is text, which resets and refocuses', async () => {
    const { user } = renderApp()
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()

    await user.type(searchBox(), 'coffee')
    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(searchBox().value).toBe('')
    expect(document.activeElement).toBe(searchBox())
    expect(visibleMerchants()).toContain('Amazon')
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
  })

  it('clears the search on Escape', async () => {
    const { user } = renderApp()

    await user.type(searchBox(), 'coffee{Escape}')

    expect(searchBox().value).toBe('')
    expect(visibleMerchants()).toContain('Amazon')
  })

  it('combines with the category filter: rows must match both', async () => {
    const { user } = renderApp()

    await user.type(searchBox(), 'co')
    await user.click(screen.getByRole('button', { name: /^Categories/ }))
    await user.click(screen.getByLabelText('Utilities'))
    await user.keyboard('{Escape}')

    expect(visibleMerchants()).toEqual(['Comcast'])
  })

  it('shows an empty state whose "Clear filters" resets search and categories', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Categories/ }))
    await user.click(screen.getByLabelText('Travel'))
    await user.keyboard('{Escape}')
    await user.type(searchBox(), 'zzz')

    expect(within(list()).getByText('No transactions match these filters.')).toBeTruthy()

    await user.click(within(list()).getByRole('button', { name: 'Clear filters' }))

    expect(searchBox().value).toBe('')
    expect(screen.getByRole('button', { name: /^Categories/ }).textContent).toMatch(/All/)
    expect(visibleMerchants()).toContain('Amazon')
  })

  it('counts a search on its own as an active filter in the empty state', async () => {
    const { user } = renderApp()

    await user.type(searchBox(), 'zzz')

    expect(within(list()).getByText('No transactions match these filters.')).toBeTruthy()
  })
})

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

    const merchant = screen.getByText('Test Bakery')
    const today = daySectionOf(merchant)
    expect(within(today).getByRole('heading', { name: 'Today' })).toBeTruthy()

    // First row of today's group, shown as money out (no "+").
    const firstRow = within(today).getAllByRole('listitem')[0]
    expect(firstRow?.textContent).toContain('Test Bakery')
    expect(firstRow?.textContent).toContain('$12.50')
    expect(firstRow?.textContent).not.toContain('+')

    expect((screen.getByLabelText(/^Merchant/) as HTMLInputElement).value).toBe('')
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

    const section = daySectionOf(screen.getByText('Old Receipt'))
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

  it('tells the user when the category filter hides the new transaction', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Categories/ }))
    await user.click(screen.getByLabelText('Groceries'))
    await user.keyboard('{Escape}')

    await user.type(screen.getByLabelText(/^Merchant/), 'Hidden Gas Stop')
    await user.selectOptions(screen.getByLabelText(/^Category/), 'Gas')
    await user.type(screen.getByLabelText(/^Amount/), '30')
    await user.click(screen.getByRole('button', { name: 'Add transaction' }))

    expect(screen.queryByText('Hidden Gas Stop')).toBeNull()
    expect(screen.getByRole('status').textContent).toMatch(/hidden by your category filter/)

    await user.click(screen.getByRole('button', { name: 'Show all categories' }))

    expect(screen.getByText('Hidden Gas Stop')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('')
  })
})

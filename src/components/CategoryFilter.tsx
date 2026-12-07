import { useEffect, useId, useRef, useState } from 'react'
import { categoriesCleared, categoryToggled, selectCategoryFilter } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { TRANSACTION_CATEGORIES, type TransactionCategory } from '../types'

function buttonLabel(selected: readonly TransactionCategory[]): string {
  const [only] = selected
  if (selected.length === 0) return 'Categories: All'
  if (selected.length === 1 && only !== undefined) return `Categories: ${only}`
  return `Categories (${selected.length})`
}

// Multi-select dropdown: a button that opens a panel of checkboxes.
// The panel stays open while checking boxes, and closes on outside click,
// Escape, or clicking the button again.
export function CategoryFilter() {
  const dispatch = useAppDispatch()
  const selected = useAppSelector(selectCategoryFilter)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const isAllSelected = selected.length === 0

  return (
    <div className="category-filter" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="category-filter-button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {buttonLabel(selected)}
        <span aria-hidden="true"> ▾</span>
      </button>

      {isOpen && (
        <fieldset id={panelId} className="category-filter-panel">
          <legend className="visually-hidden">Filter by category</legend>
          <label className="category-filter-option category-filter-all">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => dispatch(categoriesCleared())}
            />
            All categories
          </label>
          {TRANSACTION_CATEGORIES.map((category) => (
            <label key={category} className="category-filter-option">
              <input
                type="checkbox"
                checked={selected.includes(category)}
                onChange={() => dispatch(categoryToggled(category))}
              />
              {category}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}

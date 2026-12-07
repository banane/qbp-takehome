import { useRef, type KeyboardEvent } from 'react'
import { searchQueryChanged, searchQueryCleared, selectSearchQuery } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

// Merchant search. Filters as the user types; × or Escape clears it.
export function SearchInput() {
  const dispatch = useAppDispatch()
  const query = useAppSelector(selectSearchQuery)
  const inputRef = useRef<HTMLInputElement>(null)

  function clear() {
    dispatch(searchQueryCleared())
    inputRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      clear()
    }
  }

  return (
    <div className="search-input">
      <input
        ref={inputRef}
        type="search"
        aria-label="Search merchants"
        placeholder="Search merchants…"
        value={query}
        onChange={(e) => dispatch(searchQueryChanged(e.target.value))}
        onKeyDown={handleKeyDown}
      />
      {query !== '' && (
        <button
          type="button"
          className="search-input-clear"
          aria-label="Clear search"
          title="Clear search"
          onClick={clear}
        >
          ×
        </button>
      )}
    </div>
  )
}

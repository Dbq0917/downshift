import * as React from 'react'
import {render, fireEvent, screen} from '@testing-library/react'

import useSelect from '../../useSelect'
import {useItemWindow} from '..'

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useId() {
    return 'test-id'
  },
}))

const TOTAL_ITEMS = 50000
const LIMIT = 100

const items = Array.from(
  {length: TOTAL_ITEMS},
  (_, index) => `product-${index}`,
)

function WindowedSelect() {
  const {
    isOpen,
    highlightedIndex,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
  } = useSelect({items})
  const itemWindow = useItemWindow({
    items,
    limit: LIMIT,
    anchorIndex: highlightedIndex,
  })

  return (
    <div>
      <div {...getToggleButtonProps()}>toggle</div>
      <ul
        {...getMenuProps()}
        data-total-size={itemWindow.totalSize}
        data-window-start={itemWindow.startIndex}
        data-window-end={itemWindow.endIndex}
      >
        {isOpen
          ? itemWindow.items.map((item, offset) => {
              const index = itemWindow.startIndex + offset

              return (
                <li
                  key={index}
                  data-testid={`option-${index}`}
                  {...getItemProps({item, index})}
                >
                  {item}
                </li>
              )
            })
          : null}
      </ul>
    </div>
  )
}

describe('useItemWindow integration with useSelect', () => {
  test('renders at most the limit of items in the menu', () => {
    render(<WindowedSelect />)

    fireEvent.click(screen.getByText('toggle'))

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-total-size',
      String(TOTAL_ITEMS),
    )
    expect(screen.getByTestId('option-0')).toBeInTheDocument()
    expect(screen.queryByTestId('option-100')).not.toBeInTheDocument()
  })

  test('keeps the highlighted item in the window while arrowing through chunks', () => {
    render(<WindowedSelect />)

    fireEvent.click(screen.getByText('toggle'))
    const toggleButton = screen.getByText('toggle')

    for (let presses = 0; presses < 150; presses += 1) {
      fireEvent.keyDown(toggleButton, {key: 'ArrowDown'})
    }

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByTestId('option-150')).toBeInTheDocument()
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-start',
      '100',
    )
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-end',
      '200',
    )
  })

  test('shows item 49999 in the list the moment End is pressed', () => {
    render(<WindowedSelect />)

    fireEvent.click(screen.getByText('toggle'))
    fireEvent.keyDown(screen.getByText('toggle'), {key: 'End'})

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByTestId('option-49999')).toBeInTheDocument()
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-start',
      '49900',
    )
  })

  test('announces the full-list position through aria-activedescendant', () => {
    render(<WindowedSelect />)

    fireEvent.click(screen.getByText('toggle'))
    fireEvent.keyDown(screen.getByText('toggle'), {key: 'End'})

    expect(screen.getByText('toggle')).toHaveAttribute(
      'aria-activedescendant',
      'downshift-test-id-item-49999',
    )
    expect(screen.getByTestId('option-49999').id).toBe(
      'downshift-test-id-item-49999',
    )
  })
})

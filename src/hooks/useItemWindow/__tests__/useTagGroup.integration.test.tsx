import * as React from 'react'
import {render, screen} from '@testing-library/react'

import useTagGroup from '../../useTagGroup'
import {useItemWindow} from '..'

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useId() {
    return 'test-id'
  },
}))

const TOTAL_TAGS = 50000
const LIMIT = 100

const items = Array.from({length: TOTAL_TAGS}, (_, index) => `tag-${index}`)

function WindowedTagGroup({activeIndex}: {activeIndex: number}) {
  const {
    getTagGroupProps,
    getTagProps,
    items: tags,
    activeIndex: stateActiveIndex,
  } = useTagGroup({initialItems: items, activeIndex})
  const itemWindow = useItemWindow({
    items: tags,
    limit: LIMIT,
    anchorIndex: stateActiveIndex,
  })

  return (
    <div
      {...getTagGroupProps()}
      data-total-size={itemWindow.totalSize}
      data-window-start={itemWindow.startIndex}
      data-window-end={itemWindow.endIndex}
    >
      {itemWindow.items.map((tag, offset) => {
        const index = itemWindow.startIndex + offset

        return (
          <span
            key={index}
            data-testid={`tag-${index}`}
            {...getTagProps({index})}
          >
            {tag}
          </span>
        )
      })}
    </div>
  )
}

describe('useItemWindow integration with useTagGroup', () => {
  test('renders at most the limit of tags', () => {
    render(<WindowedTagGroup activeIndex={0} />)

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-total-size',
      String(TOTAL_TAGS),
    )
    expect(screen.queryByTestId('tag-100')).not.toBeInTheDocument()
  })

  test('keeps the active tag inside the window while the index moves', () => {
    const {rerender} = render(<WindowedTagGroup activeIndex={0} />)

    rerender(<WindowedTagGroup activeIndex={150} />)

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByTestId('tag-150')).toBeInTheDocument()
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-start',
      '100',
    )
  })

  test('reaches the final tag without leaving a blank window', () => {
    const {rerender} = render(<WindowedTagGroup activeIndex={0} />)

    rerender(<WindowedTagGroup activeIndex={TOTAL_TAGS - 1} />)

    expect(screen.getAllByRole('option')).toHaveLength(LIMIT)
    expect(screen.getByTestId('tag-49999')).toBeInTheDocument()
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-start',
      '49900',
    )
  })

  test('keeps the window stable while the active index stays in a chunk', () => {
    const {rerender} = render(<WindowedTagGroup activeIndex={100} />)
    const initialOptions = screen.getAllByRole('option')

    rerender(<WindowedTagGroup activeIndex={199} />)

    const nextOptions = screen.getAllByRole('option')

    expect(screen.getByRole('listbox')).toHaveAttribute(
      'data-window-start',
      '100',
    )
    expect(nextOptions).toHaveLength(initialOptions.length)
    expect(nextOptions[0]).toBe(initialOptions[0])
  })
})

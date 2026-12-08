import {renderHook} from '@testing-library/react'

import {useItemWindow} from '..'

const TOTAL_ITEMS = 50000

const items = Array.from(
  {length: TOTAL_ITEMS},
  (_, index) => `product-${index}`,
)

describe('useItemWindow performance characteristics', () => {
  test('reveals the last item within 50ms when the anchor jumps to it', () => {
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 0}},
    )

    const start = performance.now()
    rerender({anchorIndex: TOTAL_ITEMS - 1})
    const elapsed = performance.now() - start

    expect(elapsed).toBeLessThan(50)
    expect(result.current.items).toHaveLength(100)
    expect(result.current.items).toContain(items[TOTAL_ITEMS - 1])
  })

  test('performs zero range recomputations while the anchor stays in a chunk', () => {
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 100}},
    )
    const initialRange = {
      startIndex: result.current.startIndex,
      endIndex: result.current.endIndex,
      chunkIndex: result.current.chunkIndex,
    }

    for (let anchorIndex = 101; anchorIndex < 200; anchorIndex += 1) {
      rerender({anchorIndex})

      expect({
        startIndex: result.current.startIndex,
        endIndex: result.current.endIndex,
        chunkIndex: result.current.chunkIndex,
      }).toEqual(initialRange)
    }
  })

  test('keeps the rendered window constant for every anchor inside a chunk', () => {
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 100}},
    )
    const initialWindow = result.current.items

    for (let anchorIndex = 101; anchorIndex < 200; anchorIndex += 1) {
      rerender({anchorIndex})
      expect(result.current.items).toBe(initialWindow)
    }
  })

  test('scales the window size with the limit, not with the total count', () => {
    const cases: Array<[number, number]> = [
      [50, 50],
      [100, 100],
      [500, 500],
      [1000, 1000],
    ]

    for (const [limit, expectedLength] of cases) {
      const {result} = renderHook(() =>
        useItemWindow({items, limit, anchorIndex: TOTAL_ITEMS - 1}),
      )

      expect(result.current.items).toHaveLength(expectedLength)
      expect(result.current.totalSize).toBe(TOTAL_ITEMS)
    }
  })

  test('does not allocate a new window when nothing relevant changed', () => {
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 50}},
    )
    const initialWindow = result.current.items

    rerender({anchorIndex: 51})

    expect(result.current.items).toBe(initialWindow)
  })
})

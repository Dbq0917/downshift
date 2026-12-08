import {renderHook} from '@testing-library/react'

import {useItemWindow} from '..'

const buildItems = (size: number): string[] =>
  Array.from({length: size}, (_, index) => `item-${index}`)

describe('useItemWindow', () => {
  test('returns the full collection when no limit is provided', () => {
    const items = buildItems(50000)
    const {result} = renderHook(() => useItemWindow({items}))

    expect(result.current.limit).toBeUndefined()
    expect(result.current.items).toBe(items)
    expect(result.current.startIndex).toBe(0)
    expect(result.current.endIndex).toBe(50000)
    expect(result.current.totalSize).toBe(50000)
  })

  test.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])(
    'disables windowing for the non-positive limit %p',
    limit => {
      const items = buildItems(50000)
      const {result} = renderHook(() => useItemWindow({items, limit}))

      expect(result.current.limit).toBeUndefined()
      expect(result.current.items).toBe(items)
    },
  )

  test('never keeps more items than the limit', () => {
    const items = buildItems(50000)
    const {result} = renderHook(() =>
      useItemWindow({items, limit: 100, anchorIndex: 49999}),
    )

    expect(result.current.items).toHaveLength(100)
    expect(result.current.startIndex).toBe(49900)
    expect(result.current.endIndex).toBe(50000)
  })

  test('keeps the anchored item in the window, including item 49999', () => {
    const items = buildItems(50000)
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 0}},
    )

    const anchors = [0, 1, 50, 99, 100, 25000, 49998, 49999]

    for (const anchorIndex of anchors) {
      rerender({anchorIndex})
      const {startIndex, endIndex, items: windowItems} = result.current

      expect(anchorIndex).toBeGreaterThanOrEqual(startIndex)
      expect(anchorIndex).toBeLessThan(endIndex)
      expect(windowItems[anchorIndex - startIndex]).toBe(items[anchorIndex])
    }
  })

  test('does not reorder the window while the anchor moves inside a chunk', () => {
    const items = buildItems(50000)
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 100}},
    )

    rerender({anchorIndex: 100})
    const initialWindow = result.current

    for (let anchorIndex = 101; anchorIndex < 200; anchorIndex += 1) {
      rerender({anchorIndex})

      expect(result.current.startIndex).toBe(initialWindow.startIndex)
      expect(result.current.endIndex).toBe(initialWindow.endIndex)
      expect(result.current.items).toBe(initialWindow.items)
      expect(result.current.chunkIndex).toBe(initialWindow.chunkIndex)
    }
  })

  test('moves to the next chunk only when the anchor crosses the boundary', () => {
    const items = buildItems(50000)
    const {result, rerender} = renderHook(
      ({anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {anchorIndex: 99}},
    )

    rerender({anchorIndex: 99})
    expect(result.current.startIndex).toBe(0)

    rerender({anchorIndex: 100})
    expect(result.current.startIndex).toBe(100)
    expect(result.current.endIndex).toBe(200)
    expect(result.current.items[0]).toBe(items[100])
  })

  test('reports the full collection size regardless of the window', () => {
    const items = buildItems(50000)
    const {result} = renderHook(() =>
      useItemWindow({items, limit: 100, anchorIndex: 49999}),
    )

    expect(result.current.totalSize).toBe(50000)
    expect(result.current.items).toHaveLength(100)
  })

  test('exposes isIndexInWindow for the current chunk only', () => {
    const items = buildItems(50000)
    const {result} = renderHook(() =>
      useItemWindow({items, limit: 100, anchorIndex: 150}),
    )

    expect(result.current.isIndexInWindow(99)).toBe(false)
    expect(result.current.isIndexInWindow(100)).toBe(true)
    expect(result.current.isIndexInWindow(150)).toBe(true)
    expect(result.current.isIndexInWindow(199)).toBe(true)
    expect(result.current.isIndexInWindow(200)).toBe(false)
  })

  test('clamps the window when the collection shrinks', () => {
    const initialItems = buildItems(50000)
    const {result, rerender} = renderHook(
      ({items, anchorIndex}) => useItemWindow({items, limit: 100, anchorIndex}),
      {initialProps: {items: initialItems, anchorIndex: 49999}},
    )

    expect(result.current.endIndex).toBe(50000)

    const shrunkItems = buildItems(150)
    rerender({items: shrunkItems, anchorIndex: 149})

    expect(result.current.startIndex).toBe(100)
    expect(result.current.endIndex).toBe(150)
    expect(result.current.items).toHaveLength(50)
  })
})

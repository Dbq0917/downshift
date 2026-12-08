import {useMemo} from 'react'

import {getItemWindowRange} from './getItemWindowRange'
import {UseItemWindowOptions, UseItemWindowReturnValue} from './index.types'

/**
 * Headless windowing primitive.
 *
 * Given the full items collection and a caller-provided `limit`, it returns
 * the only items that should be kept on the page. Every other item never
 * enters the page and never participates in rendering, so memory and DOM work
 * scale with the limit instead of with the total number of items.
 *
 * The collection is split into fixed chunks of `limit` items:
 * - the anchor (highlighted or active index) is always part of the window,
 *   including the very last item of the collection;
 * - moving the anchor inside a chunk returns the same range, so rows are not
 *   reordered and no reflow happens within a chunk;
 * - the window only changes when the anchor crosses a chunk boundary.
 *
 * When `limit` is omitted or is not a positive number, windowing is disabled
 * and the full collection is returned unchanged, preserving the previous
 * behaviour for callers that do not opt in.
 */
export function useItemWindow<Item>({
  items,
  limit,
  anchorIndex = 0,
}: UseItemWindowOptions<Item>): UseItemWindowReturnValue<Item> {
  const totalSize = items.length
  const safeLimit =
    typeof limit === 'number' && Number.isFinite(limit) && limit > 0
      ? Math.floor(limit)
      : undefined

  const range = useMemo(() => {
    if (safeLimit === undefined || totalSize <= safeLimit) {
      return {startIndex: 0, endIndex: totalSize, chunkIndex: 0}
    }

    return getItemWindowRange(totalSize, safeLimit, anchorIndex)
  }, [safeLimit, totalSize, anchorIndex])

  const {startIndex, endIndex, chunkIndex} = range

  const windowItems = useMemo(
    () =>
      startIndex === 0 && endIndex === totalSize
        ? items
        : items.slice(startIndex, endIndex),
    [items, startIndex, endIndex, totalSize],
  )

  const isIndexInWindow = useMemo(
    () => (index: number) => index >= startIndex && index < endIndex,
    [startIndex, endIndex],
  )

  return {
    items: windowItems,
    startIndex,
    endIndex,
    chunkIndex,
    totalSize,
    limit: safeLimit,
    isIndexInWindow,
  }
}

export default useItemWindow
export {getItemWindowRange}
export type {
  ItemWindowRange,
  UseItemWindowOptions,
  UseItemWindowReturnValue,
} from './index.types'

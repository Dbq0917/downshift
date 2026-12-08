import {ItemWindowRange} from './index.types'

/**
 * Computes the boundaries of the window that contains `anchorIndex`.
 *
 * The full collection is partitioned into fixed chunks of `limit` items, so
 * the boundaries only depend on which chunk the anchor falls in. Moving the
 * anchor (for example with ArrowDown/ArrowUp) inside the same chunk returns an
 * identical range, which keeps every rendered row in place and guarantees zero
 * reflows within a chunk. The window changes exactly once, at a chunk
 * boundary, and the anchor is always contained in the returned range.
 */
export function getItemWindowRange(
  totalSize: number,
  limit: number,
  anchorIndex: number,
): ItemWindowRange {
  if (totalSize <= 0) {
    return {startIndex: 0, endIndex: 0, chunkIndex: 0}
  }

  const safeAnchor = Number.isFinite(anchorIndex)
    ? Math.min(Math.max(anchorIndex, 0), totalSize - 1)
    : 0
  const chunkIndex = Math.floor(safeAnchor / limit)
  const startIndex = chunkIndex * limit
  const endIndex = Math.min(startIndex + limit, totalSize)

  return {startIndex, endIndex, chunkIndex}
}

export interface ItemWindowRange {
  /**
   * Inclusive index of the first item that belongs to the current window,
   * relative to the full items array.
   */
  startIndex: number
  /**
   * Exclusive index of the item right after the current window, relative to
   * the full items array.
   */
  endIndex: number
  /**
   * Zero-based position of the window inside the sequence of fixed chunks.
   */
  chunkIndex: number
}

export interface UseItemWindowOptions<Item> {
  /**
   * The full items collection. The collection itself is never truncated: only
   * the rendered window is derived from it.
   */
  items: Item[]
  /**
   * Maximum number of items kept in the page (and therefore rendered). When
   * it is not provided or is not a positive number the full collection is
   * returned and the behaviour is identical to rendering every item.
   */
  limit?: number
  /**
   * Index that must always be present in the returned window, typically the
   * highlighted index (useSelect/useCombobox) or the active index
   * (useMultipleSelection/useTagGroup). Defaults to the start of the list.
   */
  anchorIndex?: number
}

export interface UseItemWindowReturnValue<Item> extends ItemWindowRange {
  /**
   * The items that are allowed on the page. Its length never exceeds `limit`
   * when a positive limit is provided.
   */
  items: Item[]
  /**
   * Total number of items across every window. It always reflects the full
   * collection, never only the rendered window, so assistive technology can
   * keep announcing full-list positions.
   */
  totalSize: number
  /**
   * The normalized positive limit, or `undefined` when windowing is disabled.
   */
  limit: number | undefined
  /**
   * Whether an index of the full collection is part of the current window.
   */
  isIndexInWindow: (index: number) => boolean
}

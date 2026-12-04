/**
 * Returns the highlighted index only when it points to an existing enabled item.
 *
 * @param items The current list of items.
 * @param highlightedIndex The index to validate.
 * @param isItemDisabled Callback used to determine whether an item is disabled.
 * @returns The valid index, or -1 when the index is out of bounds or disabled.
 */
export function getSelectableHighlightedIndex<Item>(
  items: readonly Item[],
  highlightedIndex: number,
  isItemDisabled: (item: Item, index: number) => boolean,
): number {
  if (
    !Number.isInteger(highlightedIndex) ||
    highlightedIndex < 0 ||
    highlightedIndex >= items.length
  ) {
    return -1
  }

  const item = items[highlightedIndex]

  if (item === undefined || isItemDisabled(item, highlightedIndex)) {
    return -1
  }

  return highlightedIndex
}

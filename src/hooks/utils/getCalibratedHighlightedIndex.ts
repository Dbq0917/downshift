import {getSelectableHighlightedIndex} from './getSelectableHighlightedIndex'

export interface GetCalibratedHighlightedIndexOptions<Item> {
  items: readonly Item[]
  itemToKey: (item: Item | null) => unknown
  isItemDisabled: (item: Item, index: number) => boolean
  previousItemKey?: unknown
  previousHighlightedIndex?: number
}

function getNearestSelectableIndex<Item>(
  items: readonly Item[],
  anchor: number,
  isItemDisabled: (item: Item, index: number) => boolean,
): number {
  const lastIndex = items.length - 1
  const clampedAnchor = Math.min(Math.max(anchor, 0), lastIndex)

  for (let distance = 0; distance <= lastIndex; distance += 1) {
    const backwardIndex = clampedAnchor - distance

    if (
      backwardIndex >= 0 &&
      getSelectableHighlightedIndex(items, backwardIndex, isItemDisabled) !== -1
    ) {
      return backwardIndex
    }

    const forwardIndex = clampedAnchor + distance

    if (
      forwardIndex <= lastIndex &&
      forwardIndex !== backwardIndex &&
      getSelectableHighlightedIndex(items, forwardIndex, isItemDisabled) !== -1
    ) {
      return forwardIndex
    }
  }

  return -1
}

/**
 * Calibrates the highlighted index after the item list changes.
 *
 * The previous highlighted item is restored by key when it is still present.
 * Otherwise, the previous index is clamped into the new list and the closest
 * enabled row is selected.
 *
 * @param options The current items, key helper, disabled checker and previous highlight.
 * @returns The calibrated highlighted index.
 */
export function getCalibratedHighlightedIndex<Item>({
  items,
  itemToKey,
  isItemDisabled,
  previousItemKey,
  previousHighlightedIndex = -1,
}: GetCalibratedHighlightedIndexOptions<Item>): number {
  if (items.length === 0) {
    return -1
  }

  const hasPreviousHighlight =
    Number.isInteger(previousHighlightedIndex) && previousHighlightedIndex >= 0

  if (hasPreviousHighlight) {
    const keyedIndex = items.findIndex(
      item => itemToKey(item) === previousItemKey,
    )

    if (keyedIndex !== -1) {
      const keyedSelectableIndex = getSelectableHighlightedIndex(
        items,
        keyedIndex,
        isItemDisabled,
      )

      if (keyedSelectableIndex !== -1) {
        return keyedSelectableIndex
      }

      return getNearestSelectableIndex(items, keyedIndex, isItemDisabled)
    }

    return getNearestSelectableIndex(
      items,
      previousHighlightedIndex,
      isItemDisabled,
    )
  }

  return getNearestSelectableIndex(items, 0, isItemDisabled)
}

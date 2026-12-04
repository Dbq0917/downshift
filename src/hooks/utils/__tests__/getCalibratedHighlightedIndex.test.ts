import {getCalibratedHighlightedIndex} from '../getCalibratedHighlightedIndex'
import {getSelectableHighlightedIndex} from '../getSelectableHighlightedIndex'

const isItemDisabled = (_item: unknown, index: number) => index === 2

describe('getSelectableHighlightedIndex', () => {
  test('accepts an existing enabled index', () => {
    expect(getSelectableHighlightedIndex(['a', 'b'], 1, () => false)).toBe(1)
  })

  test.each([-1, 2, 5, Number.NaN])('rejects out-of-bounds index %s', index => {
    expect(getSelectableHighlightedIndex(['a', 'b'], index, () => false)).toBe(
      -1,
    )
  })

  test('rejects a disabled item', () => {
    expect(
      getSelectableHighlightedIndex(['a', 'b', 'c'], 2, isItemDisabled),
    ).toBe(-1)
  })
})

describe('getCalibratedHighlightedIndex', () => {
  test('returns -1 for an empty list', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: [],
        itemToKey: item => item,
        isItemDisabled: () => false,
        previousItemKey: 'a',
        previousHighlightedIndex: 0,
      }),
    ).toBe(-1)
  })

  test('restores the previous item by key after shrinking', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['beta'],
        itemToKey: item => item,
        isItemDisabled: () => false,
        previousItemKey: 'beta',
        previousHighlightedIndex: 1,
      }),
    ).toBe(0)
  })

  test('restores the previous item by key after reordering', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['gamma', 'alpha', 'beta'],
        itemToKey: item => item,
        isItemDisabled: () => false,
        previousItemKey: 'beta',
        previousHighlightedIndex: 1,
      }),
    ).toBe(2)
  })

  test('uses itemToKey for object items', () => {
    const previousItem = {id: 2, name: 'beta'}
    const items = [{id: 3, name: 'gamma'}, {id: 1, name: 'alpha'}, previousItem]

    expect(
      getCalibratedHighlightedIndex({
        items,
        itemToKey: item => (item as {id: number}).id,
        isItemDisabled: () => false,
        previousItemKey: previousItem.id,
        previousHighlightedIndex: 1,
      }),
    ).toBe(2)
  })

  test('clamps the old index to the nearest enabled row when the key is missing', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['only'],
        itemToKey: item => item,
        isItemDisabled: () => false,
        previousItemKey: 'missing',
        previousHighlightedIndex: 1,
      }),
    ).toBe(0)
  })

  test('skips a disabled matched item and uses the nearest enabled row', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['a', 'b', 'c', 'd'],
        itemToKey: item => item,
        isItemDisabled,
        previousItemKey: 'c',
        previousHighlightedIndex: 2,
      }),
    ).toBe(1)
  })

  test('searches outward from the clamped old index when the key is missing', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['a', 'b', 'c', 'd'],
        itemToKey: item => item,
        isItemDisabled,
        previousItemKey: 'missing',
        previousHighlightedIndex: 2,
      }),
    ).toBe(1)
  })

  test('returns -1 when every available row is disabled', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['a', 'b'],
        itemToKey: item => item,
        isItemDisabled: () => true,
        previousItemKey: 'a',
        previousHighlightedIndex: 0,
      }),
    ).toBe(-1)
  })

  test('starts at the first row when there is no previous highlight', () => {
    expect(
      getCalibratedHighlightedIndex({
        items: ['a', 'b', 'c'],
        itemToKey: item => item,
        isItemDisabled: () => false,
        previousHighlightedIndex: -1,
      }),
    ).toBe(0)
  })
})

# useItemWindow

## The problem

A dropdown or a tag group backed by tens of thousands of items renders every
single node on open. The page freezes for seconds, memory grows with the total
number of items and scrolling only recovers after a few screens.

## This solution

`useItemWindow` is a headless windowing (virtualization) primitive. The caller
provides the full items collection together with a `limit`: the hook returns
only the items that are allowed on the page, at most `limit` of them. Every
other item never enters the page and never participates in rendering, so DOM
work and memory scale with the limit instead of with the total number of items.

The full collection is partitioned into fixed chunks of `limit` items and the
window always follows an `anchorIndex`, typically the highlighted index
(`useSelect`/`useCombobox`) or the active index (`useTagGroup`/
`useMultipleSelection`):

- the anchored item is always part of the window, including the very last item
  of the collection, so keyboard navigation can never land on a blank row;
- moving the anchor inside a chunk returns the exact same window, which keeps
  every rendered row in place and causes zero reflows within a chunk;
- the window changes only when the anchor crosses a chunk boundary, and the
  update is a constant-time slice, well below a key press frame;
- `totalSize` and every item index always refer to the full collection, so the
  screen reader keeps announcing full-list positions through the standard
  `aria-activedescendant`/option ids emitted by the other hooks.

When `limit` is not provided (or is not a positive number), windowing is
disabled and the full collection is returned unchanged: existing callers that do
not opt in keep behaving exactly as before.

## Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Usage with useSelect](#usage-with-useselect)
- [Usage with useTagGroup](#usage-with-usetaggroup)
- [Options](#options)
- [Return value](#return-value)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Usage with useSelect

```jsx
import {useSelect, useItemWindow} from 'downshift'

const ITEM_LIMIT = 100

function ProductSelect({items}) {
  const {
    isOpen,
    highlightedIndex,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
  } = useSelect({items})
  const itemWindow = useItemWindow({
    items,
    limit: ITEM_LIMIT,
    anchorIndex: highlightedIndex,
  })

  return (
    <div>
      <div {...getToggleButtonProps()}>Products</div>
      <ul {...getMenuProps()}>
        {isOpen &&
          itemWindow.items.map((item, offset) => {
            // Keep using the index from the full items collection: this is what
            // keeps ARIA ids, selection and announcements full-list based.
            const index = itemWindow.startIndex + offset

            return (
              <li key={index} {...getItemProps({item, index})}>
                {item}
              </li>
            )
          })}
      </ul>
    </div>
  )
}
```

The same composition works with `useCombobox` by anchoring on its
`highlightedIndex`.

## Usage with useTagGroup

```jsx
import {useTagGroup, useItemWindow} from 'downshift'

const TAG_LIMIT = 100

function ProductTagGroup() {
  const {getTagGroupProps, getTagProps, items, activeIndex} = useTagGroup()
  const itemWindow = useItemWindow({
    items,
    limit: TAG_LIMIT,
    anchorIndex: activeIndex,
  })

  return (
    <div {...getTagGroupProps()}>
      {itemWindow.items.map((tag, offset) => {
        const index = itemWindow.startIndex + offset

        return (
          <span key={index} {...getTagProps({index})}>
            {tag}
          </span>
        )
      })}
    </div>
  )
}
```

## Options

| Name          | Type     | Default | Description                                                                                                                              |
| ------------- | -------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | `Item[]` |         | The full items collection. It is never truncated; only the returned window is derived from it.                                           |
| `limit`       | `number` |         | Maximum number of items kept on the page. Omit it, or pass a non-positive number, to disable windowing and render the full collection.   |
| `anchorIndex` | `number` | `0`     | Index that must always be in the window. Use the highlighted index for dropdowns and the active index for tag groups/multiple selection. |

## Return value

| Name              | Type                         | Description                                                                    |
| ----------------- | ---------------------------- | ------------------------------------------------------------------------------ |
| `items`           | `Item[]`                     | The window items to render; its length never exceeds `limit`.                  |
| `startIndex`      | `number`                     | Inclusive full-collection index of the first window item.                      |
| `endIndex`        | `number`                     | Exclusive full-collection index right after the last window item.              |
| `chunkIndex`      | `number`                     | Zero-based position of the window in the sequence of fixed chunks.             |
| `totalSize`       | `number`                     | Total number of items across all windows, always based on the full collection. |
| `limit`           | `number \| undefined`        | The normalized positive limit, or `undefined` when windowing is disabled.      |
| `isIndexInWindow` | `(index: number) => boolean` | Whether a full-collection index belongs to the current window.                 |

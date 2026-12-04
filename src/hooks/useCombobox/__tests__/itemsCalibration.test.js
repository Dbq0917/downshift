import {renderCombobox, getInput, getItems, keyDownOnInput} from './utils'

const getItemId = index => `calibration-item-${index}`
const getActiveItemId = index => `calibration-item-${index}`

describe('useCombobox items calibration', () => {
  test('follows the highlighted key through shrinking, clearing and returning', async () => {
    const onSelectedItemChange = jest.fn()
    const {user, rerender} = renderCombobox({
      items: ['alpha', 'beta', 'gamma'],
      initialIsOpen: true,
      initialHighlightedIndex: 1,
      getItemId,
      onSelectedItemChange,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(1),
    )

    rerender({
      items: ['beta'],
      getItemId,
      onSelectedItemChange,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(0),
    )
    expect(getItems()[0]).toHaveAttribute('aria-selected', 'true')

    rerender({
      items: [],
      getItemId,
      onSelectedItemChange,
    })

    expect(getInput()).toHaveAttribute('aria-activedescendant', '')
    expect(getItems()).toHaveLength(0)

    rerender({
      items: ['delta', 'epsilon'],
      getItemId,
      onSelectedItemChange,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(0),
    )

    await keyDownOnInput(user, '{Enter}')

    expect(getInput()).toHaveValue('delta')
    expect(onSelectedItemChange).toHaveBeenCalledWith(
      expect.objectContaining({selectedItem: 'delta'}),
    )
  })

  test('restores the same key after a reordered list and keeps arrow navigation working', async () => {
    const {user, rerender} = renderCombobox({
      items: ['alpha', 'beta', 'gamma'],
      initialIsOpen: true,
      initialHighlightedIndex: 1,
      getItemId,
    })

    rerender({
      items: ['gamma', 'alpha', 'beta'],
      getItemId,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(2),
    )
    expect(getItems()[2]).toHaveTextContent('beta')

    await keyDownOnInput(user, '{ArrowDown}')

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(0),
    )

    await keyDownOnInput(user, '{Enter}')

    expect(getInput()).toHaveValue('gamma')
  })

  test('remembers the highlighted key across an empty list and restores it on return', () => {
    const {rerender} = renderCombobox({
      items: ['alpha', 'beta', 'gamma'],
      initialIsOpen: true,
      initialHighlightedIndex: 1,
      getItemId,
    })

    rerender({
      items: [],
      getItemId,
    })

    expect(getInput()).toHaveAttribute('aria-activedescendant', '')

    rerender({
      items: ['gamma', 'beta', 'alpha'],
      getItemId,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(1),
    )
    expect(getItems()[1]).toHaveTextContent('beta')
  })

  test('does not recalibrate when a new array reference contains the same ordered keys', async () => {
    const {user, rerender} = renderCombobox({
      items: ['alpha', 'beta', 'gamma'],
      initialIsOpen: true,
      initialHighlightedIndex: 1,
      getItemId,
    })

    rerender({
      items: ['alpha', 'beta', 'gamma'],
      getItemId,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(1),
    )

    await keyDownOnInput(user, '{ArrowDown}')

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(2),
    )
  })

  test('does not select a disabled highlighted item after a list update', async () => {
    const {user, rerender} = renderCombobox({
      items: ['alpha', 'beta', 'gamma'],
      initialIsOpen: true,
      initialHighlightedIndex: 1,
      getItemId,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(1),
    )

    rerender({
      items: ['alpha', 'beta'],
      getItemId,
      isItemDisabled: (_item, index) => index === 1,
    })

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      getActiveItemId(0),
    )
    expect(getItems()[0]).toHaveTextContent('alpha')

    await keyDownOnInput(user, '{Enter}')

    expect(getInput()).toHaveValue('alpha')
  })
})

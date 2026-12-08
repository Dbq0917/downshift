import {getItemWindowRange} from '../getItemWindowRange'

describe('getItemWindowRange', () => {
  test('partitions the collection into fixed chunks of the limit', () => {
    expect(getItemWindowRange(50000, 100, 0)).toEqual({
      startIndex: 0,
      endIndex: 100,
      chunkIndex: 0,
    })
    expect(getItemWindowRange(50000, 100, 99)).toEqual({
      startIndex: 0,
      endIndex: 100,
      chunkIndex: 0,
    })
    expect(getItemWindowRange(50000, 100, 100)).toEqual({
      startIndex: 100,
      endIndex: 200,
      chunkIndex: 1,
    })
  })

  test('keeps the same range for every anchor inside a chunk (zero reflow)', () => {
    const first = getItemWindowRange(50000, 100, 120)

    for (let anchor = 100; anchor < 200; anchor += 1) {
      expect(getItemWindowRange(50000, 100, anchor)).toEqual(first)
    }
  })

  test('always contains the anchor, including the very last item', () => {
    const lastRange = getItemWindowRange(50000, 100, 49999)

    expect(lastRange).toEqual({
      startIndex: 49900,
      endIndex: 50000,
      chunkIndex: 499,
    })
    expect(49999).toBeGreaterThanOrEqual(lastRange.startIndex)
    expect(49999).toBeLessThan(lastRange.endIndex)
  })

  test('shrinks the final chunk instead of overflowing the collection', () => {
    expect(getItemWindowRange(50005, 100, 50004)).toEqual({
      startIndex: 50000,
      endIndex: 50005,
      chunkIndex: 500,
    })
  })

  test('clamps anchors outside the collection bounds', () => {
    expect(getItemWindowRange(50000, 100, -50)).toEqual({
      startIndex: 0,
      endIndex: 100,
      chunkIndex: 0,
    })
    expect(getItemWindowRange(50000, 100, 999999)).toEqual({
      startIndex: 49900,
      endIndex: 50000,
      chunkIndex: 499,
    })
  })

  test('handles non-finite anchors and empty collections', () => {
    expect(getItemWindowRange(50000, 100, Number.NaN)).toEqual({
      startIndex: 0,
      endIndex: 100,
      chunkIndex: 0,
    })
    expect(getItemWindowRange(0, 100, 0)).toEqual({
      startIndex: 0,
      endIndex: 0,
      chunkIndex: 0,
    })
  })
})

// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import useTypewriter from './useTypewriter'

const options = { typeSpeed: 10, backSpeed: 5, backDelay: 50, startDelay: 100 }

// Advance the fake clock inside act(), so React applies the state updates.
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

describe('useTypewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits for startDelay, then types one character per typeSpeed', () => {
    const { result } = renderHook(() => useTypewriter(['Hi'], options))
    expect(result.current).toBe('')

    advance(100) // start delay → first character
    expect(result.current).toBe('H')

    advance(10)
    expect(result.current).toBe('Hi')
  })

  it('erases the string and then types the next one', () => {
    const { result } = renderHook(() => useTypewriter(['ab', 'cd'], options))

    advance(100 + 10) // "ab" typed
    expect(result.current).toBe('ab')

    advance(50) // back delay → first character erased
    expect(result.current).toBe('a')

    advance(5) // fully erased
    expect(result.current).toBe('')

    advance(100) // start delay → next string
    expect(result.current).toBe('c')
  })

  it('restarts from scratch when the strings change (language switch)', () => {
    const { result, rerender } = renderHook(
      ({ strings }) => useTypewriter(strings, options),
      { initialProps: { strings: ['Hello'] } },
    )
    advance(100 + 10 * 2)
    expect(result.current).toBe('Hel')

    rerender({ strings: ['Hola'] })
    expect(result.current).toBe('')

    advance(100)
    expect(result.current).toBe('H')
    advance(10)
    expect(result.current).toBe('Ho')
  })

  it('keeps running when the same strings are passed in a new array', () => {
    const { result, rerender } = renderHook(
      ({ strings }) => useTypewriter(strings, options),
      { initialProps: { strings: ['abc'] } },
    )
    advance(100 + 10)
    expect(result.current).toBe('ab')

    rerender({ strings: ['abc'] }) // new array, same content
    advance(10)
    expect(result.current).toBe('abc')
  })

  it('stops its timer on unmount', () => {
    const { unmount } = renderHook(() => useTypewriter(['abc'], options))
    advance(100)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

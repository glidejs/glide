import html from '../fixtures/html'
import { query } from '../fixtures/query'

import Glide from '../../entry/entry-complete'

describe('Pending swipe moves', () => {
  let glide, elements, onMove

  beforeEach(() => {
    jest.useFakeTimers()
    document.body.innerHTML = html
    elements = query(document)
    Object.defineProperty(elements.track, 'offsetWidth', { value: 500 })
    onMove = jest.fn()
    glide = new Glide('#glide', { startAt: 1, throttle: 20 })
    glide.on('swipe.move', onMove)
    glide.mount()
  })

  afterEach(() => {
    if (glide) glide.destroy()
    jest.useRealTimers()
  })

  function dispatch (type, pageX) {
    const point = { pageX, pageY: 0 }
    const event = new window.Event(type, { bubbles: true })
    if (type.startsWith('touch')) {
      event.touches = type === 'touchend' ? [] : [point]
      event.changedTouches = [point]
    } else {
      Object.assign(event, point)
    }
    elements.wrapper.dispatchEvent(event)
  }

  function startSwipe (start = 'mousedown', move = 'mousemove') {
    dispatch(start, 100)
    dispatch(move, 90)
    dispatch(move, 70)
  }

  test.each([
    ['mousedown', 'mousemove', 'mouseup'],
    ['touchstart', 'touchmove', 'touchend']
  ])('a short swipe starting with %s snaps back', (start, move, end) => {
    const initial = elements.wrapper.style.transform
    startSwipe(start, move)
    dispatch(end, 70)
    jest.advanceTimersByTime(20)

    expect(elements.wrapper.style.transform).toBe(initial)
    expect(onMove).toHaveBeenCalledTimes(1)
    expect(elements.root.classList.contains(glide.settings.classes.dragging)).toBe(false)
  })

  test('only the current swipe can deliver a pending move', () => {
    startSwipe()
    dispatch('mouseup', 70)
    startSwipe()
    expect(onMove).toHaveBeenCalledTimes(2)
    jest.advanceTimersByTime(20)

    expect(onMove).toHaveBeenCalledTimes(3)
    dispatch('mouseup', 70)
  })

  test('destroy cancels a queued move during a drag', () => {
    startSwipe()
    const dragging = glide.settings.classes.dragging
    glide.destroy()
    glide = null
    jest.advanceTimersByTime(20)

    expect(elements.root.classList.contains(dragging)).toBe(false)
    expect(elements.wrapper.style.transform).toBe('')
    expect(onMove).toHaveBeenCalledTimes(1)
  })
})

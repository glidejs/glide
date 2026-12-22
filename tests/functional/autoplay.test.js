import html from '../fixtures/html'
import { query } from '../fixtures/query'
import { afterTransition } from '../fixtures/transition'

import defaults from '../../src/defaults'
import Glide from '../../entry/entry-complete'

describe('Glide initialized with `autoplay`', () => {
  beforeEach(() => {
    document.body.innerHTML = html
  })

  test('as `Number` should move to the next slide after defined interval', (done) => {
    let { slides } = query(document)

    let glide = new Glide('#glide', { autoplay: 500 }).mount()

    setTimeout(() => {
      afterTransition(() => {
        expect(glide.index).toBe(1)
        expect(slides[0].classList.contains(defaults.classes.slide.active)).toBe(false)
        expect(slides[1].classList.contains(defaults.classes.slide.active)).toBe(true)

        done()
      })
    }, 500)
  })

  test('as `false` should not move to the next slide', (done) => {
    let { slides } = query(document)

    let glide = new Glide('#glide', { autoplay: false }).mount()

    setTimeout(() => {
      afterTransition(() => {
        expect(glide.index).toBe(0)
        expect(slides[0].classList.contains(defaults.classes.slide.active)).toBe(true)
        expect(slides[1].classList.contains(defaults.classes.slide.active)).toBe(false)

        done()
      })
    }, 500)
  })
})

describe('Autoplay at responsive breakpoints', () => {
  let glide
  let matchMedia
  let narrow

  beforeEach(() => {
    jest.useFakeTimers()
    document.body.innerHTML = html
    narrow = false
    matchMedia = window.matchMedia
    window.matchMedia = () => ({ matches: narrow })
  })

  afterEach(() => {
    glide.destroy()
    window.matchMedia = matchMedia
    jest.clearAllTimers()
    jest.useRealTimers()
  })

  function resize (isNarrow) {
    narrow = isNarrow
    window.dispatchEvent(new window.Event('resize'))
  }

  test('starts and stops autoplay when crossing a breakpoint', () => {
    glide = new Glide('#glide', {
      autoplay: false,
      breakpoints: { 600: { autoplay: 500 } }
    }).mount()

    resize(true)
    jest.advanceTimersByTime(500)
    expect(glide.index).toBe(1)

    resize(false)
    jest.advanceTimersByTime(1000)
    expect(glide.index).toBe(1)
  })

  test('immediately switches interval without resetting on an unchanged breakpoint', () => {
    glide = new Glide('#glide', {
      autoplay: 10000,
      breakpoints: { 600: { autoplay: 1000 } }
    }).mount()

    resize(true)
    jest.advanceTimersByTime(500)
    resize(true)
    jest.advanceTimersByTime(500)
    expect(glide.index).toBe(1)
  })

  test('does not resume a manually paused carousel on resize', () => {
    glide = new Glide('#glide', {
      autoplay: false,
      breakpoints: { 600: { autoplay: 500 } }
    }).mount()

    glide.pause()
    resize(true)
    jest.advanceTimersByTime(1000)
    expect(glide.index).toBe(0)
  })

  test('waits until mouseout to start autoplay when a breakpoint changes while hovered', () => {
    glide = new Glide('#glide', {
      autoplay: false,
      breakpoints: { 600: { autoplay: 500 } }
    }).mount()

    const root = document.querySelector('#glide')
    root.dispatchEvent(new window.MouseEvent('mouseover'))
    resize(true)
    jest.advanceTimersByTime(1000)
    expect(glide.index).toBe(0)

    root.dispatchEvent(new window.MouseEvent('mouseout'))
    jest.advanceTimersByTime(500)
    expect(glide.index).toBe(1)
  })

  test('waits until the active swipe ends before starting autoplay', () => {
    glide = new Glide('#glide', {
      autoplay: false,
      breakpoints: { 600: { autoplay: 500 } }
    }).mount()

    const wrapper = document.querySelector('.glide__slides')
    wrapper.dispatchEvent(new window.MouseEvent('mousedown', { clientX: 100 }))
    resize(true)
    jest.advanceTimersByTime(1000)
    expect(glide.index).toBe(0)

    wrapper.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 100 }))
    jest.advanceTimersByTime(500)
    expect(glide.index).toBe(1)
  })
})

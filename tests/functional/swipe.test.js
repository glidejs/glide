import html from '../fixtures/html'
import { query } from '../fixtures/query'

import Glide from '../../entry/entry-complete'

describe('Clicks after dragging', () => {
  let glide, image, onClick

  beforeEach(() => {
    document.body.innerHTML = html
    image = document.createElement('img')
    query(document).slides[1].appendChild(image)
    onClick = jest.fn()
    image.addEventListener('click', onClick)
    glide = new Glide('#glide', { startAt: 1, dragThreshold: 40 }).mount()
  })

  afterEach(() => {
    glide.destroy()
  })

  function mouse (type, pageX, detail = 1) {
    const event = new window.MouseEvent(type, { bubbles: true, cancelable: true, detail })
    // jsdom does not derive page coordinates from client coordinates.
    Object.defineProperties(event, { pageX: { value: pageX }, pageY: { value: 0 } })
    image.dispatchEvent(event)
    return event
  }

  function drag (distance) {
    mouse('mousedown', 100)
    mouse('mousemove', 100 + distance)
    mouse('mouseup', 100 + distance)
  }

  test.each([-50, 50])('prevents the click on the image after dragging %i pixels', (distance) => {
    drag(distance)
    expect(glide.index).toBe(distance > 0 ? 0 : 2)

    const click = mouse('click', 100 + distance)
    expect(onClick).not.toHaveBeenCalled()
    expect(click.defaultPrevented).toBe(true)
  })

  test('allows clicks when the drag threshold is not exceeded', () => {
    drag(40)
    mouse('click', 140)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('allows keyboard activation and a new press if the drag did not generate a click', () => {
    drag(-50)
    mouse('click', 50, 0)
    mouse('mousedown', 50)
    mouse('mouseup', 50)
    mouse('click', 50)
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})

import { describe, expect, it } from 'vitest'
import { clampView, visible, zoomAt } from './view'

const room = { width: 1280, height: 720 }
const desktop = { width: 1366, height: 680 }
const phone = { width: 390, height: 560 }

describe('the view of the room', () => {
  it('shows the full height on any screen', () => {
    for (const screen of [desktop, phone]) expect(visible({ x: 0, y: 0, zoom: 1 }, screen, room).height).toBeCloseTo(720)
  })

  it('stays in the middle when the whole room fits', () => {
    expect(clampView({ x: 0, y: 0, zoom: 1 }, desktop, room)).toMatchObject({ x: 640, y: 360 })
  })

  it('stops at the walls on an upright phone', () => {
    const { width } = visible({ x: 0, y: 0, zoom: 1 }, phone, room)
    expect(width).toBeLessThan(room.width / 2)
    expect(clampView({ x: -500, y: 0, zoom: 1 }, phone, room).x).toBeCloseTo(width / 2)
    expect(clampView({ x: 9999, y: 0, zoom: 1 }, phone, room).x).toBeCloseTo(room.width - width / 2)
  })

  it('zooms around the fingers, within limits', () => {
    const view = { x: 640, y: 360, zoom: 1 }
    const point = { x: 700, y: 380 }
    const near = zoomAt(view, 2, point, desktop, room)
    expect((point.x - near.x) * 2).toBeCloseTo(point.x - view.x)
    expect(zoomAt(view, 99, point, desktop, room).zoom).toBe(2.5)
    expect(zoomAt(view, 0.1, point, desktop, room).zoom).toBe(1)
  })
})

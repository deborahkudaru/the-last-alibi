export const MAX_ZOOM = 2.5

interface Size {
  width: number
  height: number
}

export interface View {
  /** The middle of what is on screen, in room units. */
  x: number
  y: number
  /** 1 shows the full height of the room. */
  zoom: number
}

/** Screen pixels for each room unit. The room always fills the height of the screen, so an upright phone sees part of its width. */
export const pixels = (view: View, screen: Size, room: Size) => (screen.height / room.height) * view.zoom

/** How much of the room fits on screen. */
export const visible = (view: View, screen: Size, room: Size): Size => {
  const scale = pixels(view, screen, room)
  return { width: screen.width / scale, height: screen.height / scale }
}

/** Keeps the view inside the room, and in the middle when the whole room fits. */
export function clampView(view: View, screen: Size, room: Size): View {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, view.zoom))
  const seen = visible({ ...view, zoom }, screen, room)
  const inside = (at: number, size: number, whole: number) =>
    size >= whole ? whole / 2 : Math.min(whole - size / 2, Math.max(size / 2, at))
  return { x: inside(view.x, seen.width, room.width), y: inside(view.y, seen.height, room.height), zoom }
}

/** Zooms while the point under the fingers stays under the fingers. */
export function zoomAt(view: View, zoom: number, point: { x: number; y: number }, screen: Size, room: Size): View {
  const next = Math.min(MAX_ZOOM, Math.max(1, zoom))
  const ratio = view.zoom / next
  return clampView({ x: point.x + (view.x - point.x) * ratio, y: point.y + (view.y - point.y) * ratio, zoom: next }, screen, room)
}

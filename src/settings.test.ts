import { describe, expect, it } from 'vitest'
import { parseSettings } from './settings'

const defaults = { muted: false, ambience: 70, effects: 80, textSpeed: 'normal', shake: true, sideways: true }

describe('settings', () => {
  it.each([null, 'null', 'not json', '{"ambience":900,"effects":"loud","textSpeed":"warp","shake":3}'])(
    'uses the defaults when the saved value is %s',
    (raw) => expect(parseSettings(raw)).toEqual(defaults),
  )

  it('keeps valid choices, including zero volume', () => {
    const chosen = { muted: true, ambience: 0, effects: 100, textSpeed: 'instant', shake: false, sideways: false }
    expect(parseSettings(JSON.stringify(chosen))).toEqual(chosen)
  })

  it('turns shaking off for people who prefer less motion, unless they chose otherwise', () => {
    expect(parseSettings(null, true).shake).toBe(false)
    expect(parseSettings('{"shake":true}', true).shake).toBe(true)
  })
})

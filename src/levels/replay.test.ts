import { expect, it } from 'vitest'
import { momentPictures } from '../art/warmUp'
import { REPLAY } from './replay'

it('has a picture for every moment of the night', () => {
  for (const moment of REPLAY) expect(momentPictures(moment).every(Boolean), moment.time).toBe(true)
})

it('shows the night in order', () => {
  const minutes = REPLAY.map((m) => /^(\d+):(\d+)$/.exec(m.time)).filter((t) => t !== null).map((t) => +t[1]! * 60 + +t[2]!)
  expect(minutes).toEqual([...minutes].sort((a, b) => a - b))
})

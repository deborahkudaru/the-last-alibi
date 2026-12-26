import { expect, it } from 'vitest'
import { pagePictures } from '../art/warmUp'
import { findLevel } from '.'
import { REPLAY } from './replay'

it('has a picture for every moment of the night', () => {
  const needed = pagePictures('replay', findLevel('finale')!, [])
  expect(needed.length).toBeGreaterThan(REPLAY.length)
  expect(needed.every(Boolean)).toBe(true)
})

it('shows the night in order', () => {
  const minutes = REPLAY.map((m) => /^(\d+):(\d+)$/.exec(m.time)).filter((t) => t !== null).map((t) => +t[1]! * 60 + +t[2]!)
  expect(minutes).toEqual([...minutes].sort((a, b) => a - b))
})

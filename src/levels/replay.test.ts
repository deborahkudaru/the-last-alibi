import { expect, it } from 'vitest'
import { momentPictures } from '../art/warmUp'
import { STORIES } from './index'

const REPLAYS = STORIES.flatMap((story) => (story.replay ? [{ title: story.title, moments: story.replay }] : []))

it.each(REPLAYS)('$title has a picture for every moment of the night', ({ moments }) => {
  for (const moment of moments) expect(momentPictures(moment).every(Boolean), moment.time).toBe(true)
})

it.each(REPLAYS)('$title shows the night in order', ({ moments }) => {
  const minutes = moments.map((m) => /^(\d+):(\d+)$/.exec(m.time)).filter((t) => t !== null).map((t) => +t[1]! * 60 + +t[2]!)
  expect(minutes).toEqual([...minutes].sort((a, b) => a - b))
})

import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// An animation without keyframes fails silently. A missing "flash" once left the screen white.
it('defines keyframes for every animation', () => {
  const css = readFileSync('src/style.css', 'utf8')
  const defined = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]))
  const used = [...css.matchAll(/--animate-[\w-]+:([^;]+);/g)].flatMap((m) => m[1]!.replace(/\([^)]*\)/g, '').split(',').map((part) => part.trim().split(' ')[0]!))
  expect(used.length).toBeGreaterThan(0)
  expect(used.filter((name) => !defined.has(name))).toEqual([])
})

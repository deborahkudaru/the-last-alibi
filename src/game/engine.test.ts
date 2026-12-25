import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')
const engine = read('engine.cjs')
const game = ['SearchScene.ts', 'LitRoom.ts', 'createSearch.ts'].map(read).join('\n')

/** Which part of Phaser makes each thing. */
const FACTORIES: Record<string, string> = {
  image: 'image/ImageFactory',
  text: 'text/TextFactory',
  circle: 'shape/arc/ArcFactory',
  rectangle: 'shape/rectangle/RectangleFactory',
  particles: 'particles/ParticleEmitterFactory',
}

describe('the trimmed engine', () => {
  // The calls may be split over two lines.
  const made = [...new Set([...game.matchAll(/\b(?:this|scene)\s*\.\s*add\s*\.\s*(\w+)/g)].map((m) => m[1]!))]

  it.each(made)('can make: %s', (name) => {
    expect(FACTORIES[name], `add ${name} to engine.cjs and to this test`).toBeTruthy()
    expect(engine).toContain(FACTORIES[name])
  })
})

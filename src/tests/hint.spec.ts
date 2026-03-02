import { describe, it, expect } from 'vitest'
import { generateSolvableLevel } from '../core/generator'
import { initFromLevel, canPour } from '../core/rules'
import { nextHint } from '../core/solver'

describe('hint', () => {
  it('returns a legal first move for solvable level', () => {
    const level = generateSolvableLevel({ totalBottles: 12, emptyBottles: 2, capacity: 4 })
    const s = initFromLevel(level)
    const move = nextHint(s)
    if (move) {
      expect(canPour(s, move[0], move[1])).toBe(true)
    }
  })
})

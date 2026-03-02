import { describe, it, expect } from 'vitest'
import { generateSolvableLevel } from '../core/generator'

describe('difficulty colors', () => {
  it('total=20, empty bottles=2, unique colors equals chosen, slots consistent', () => {
    const colors = 4
    const lvl = generateSolvableLevel({ colors, totalBottles: 20, capacity: 4, emptyBottles: 2 })
    expect(lvl.bottles.length).toBe(20)
    const empties = lvl.bottles.filter(b => b.layers.length === 0).length
    expect(empties).toBe(2)
    const uniqueColors = new Set(lvl.bottles.flatMap(b => b.layers.map(l => l.color))).size
    expect(uniqueColors).toBe(colors)
    const coloredSlots = lvl.bottles.reduce((acc, b) => acc + b.layers.length, 0)
    expect(coloredSlots).toBe((20 - 2) * 4)
  })
})

import { describe, it, expect } from 'vitest'
import { initFromLevel } from '../core/rules'
import { generateSimpleLevel } from '../core/generator'
import { isVictorySimple } from '../core/rules'

describe('simple mode', () => {
  it('victory when all bottles are sealed or empty', () => {
    // construct a trivial solved level: 2 colors, 2 bottles sealed, 2 empty
    const level = generateSimpleLevel({ colors: 2, extraEmpty: 2, capacity: 4 })
    level.bottles = [
      { layers: [{type:'color',color:'red'},{type:'color',color:'red'},{type:'color',color:'red'},{type:'color',color:'red'}] },
      { layers: [{type:'color',color:'blue'},{type:'color',color:'blue'},{type:'color',color:'blue'},{type:'color',color:'blue'}] },
      { layers: [] },
      { layers: [] },
    ]
    const s = initFromLevel(level)
    expect(isVictorySimple(s)).toBe(true)
  })
})

import { describe, it, expect } from 'vitest'
import { initFromLevel, isVictoryMission } from '../core/rules'

describe('mission mode closed loop', () => {
  it('not victory when order empty but mixed bottle exists', () => {
    const level = {
      capacity: 4,
      maxExtraEmpty: 0,
      order: [],
      crates: [],
      bottles: [
        { layers: [{type:'color',color:'red'},{type:'color',color:'red'},{type:'color',color:'red'},{type:'color',color:'blue'}] },
        { layers: [] },
      ],
    }
    const s = initFromLevel(level as any)
    expect(isVictoryMission(s)).toBe(false)
  })
})

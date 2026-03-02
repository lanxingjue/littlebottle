import { describe, it, expect } from 'vitest'
import { initFromLevel, canPour, pour, isVictory, spawnEmptyBottle } from '../core/rules'
import { LEVELS } from '../core/level-presets'

describe('core rules', () => {
  it('init and simple pour with reveal', () => {
    const s = initFromLevel(LEVELS[0])
    // pick a bottle with top unknown that is actually red; find index 0
    expect(s.bottles[0].layers.at(-1)?.type).toBe('unknown')
    // cannot pour onto unknown top, so pour into an empty bottle index 3
    expect(canPour(s, 0, 3)).toBe(true)
    const s2 = pour(s, 0, 3)
    expect(s2.bottles[3].layers.at(-1)?.type).toBe('color')
  })

  it('respect matching color rule', () => {
    let s = initFromLevel(LEVELS[0])
    // pour blue from bottle 1 to empty 4
    s = pour(s, 1, 4)
    const targetTop = s.bottles[4].layers.at(-1)?.color
    const sourceRunColor = s.bottles[0].layers.at(-1)?.color
    expect(canPour(s, 0, 4)).toBe(targetTop === sourceRunColor)
  })

  it('spawn empty within limits', () => {
    const s = initFromLevel(LEVELS[0])
    const s2 = spawnEmptyBottle(s)
    expect(s2.bottles.length).toBe(s.bottles.length + 1)
  })

  // 任务模式暂移除订单/箱子，此用例跳过

  it('victory when order empty', () => {
    const s = initFromLevel({ ...LEVELS[0], order: [] })
    expect(isVictory(s)).toBe(true)
  })
})

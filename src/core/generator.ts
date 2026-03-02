import type { BottleSpec, ColorId, Level } from './types'
import { initFromLevel, canPour, pour, isVictorySimple } from './rules'
import type { GameState } from './types'

function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (rnd() * (i + 1)) | 0
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const ALL_COLORS: ColorId[] = ['red','blue','green','yellow','orange','purple','brown','gray','pink','teal','lime','cyan','magenta','indigo','navy','maroon','olive','gold','silver','sky','violet','emerald','amber','rose'] as any

export function generateSimpleLevel(opts?: { colors?: number; capacity?: number; extraEmpty?: number }): Level {
  const capacity = opts?.capacity ?? 4
  const colorsCount = Math.min(opts?.colors ?? 5, ALL_COLORS.length)
  const extraEmpty = opts?.extraEmpty ?? 2
  const palette = ALL_COLORS.slice(0, colorsCount)

  // pool all layers equally: color appears capacity times
  const pool: ColorId[] = []
  for (const c of palette) for (let i = 0; i < capacity; i++) pool.push(c)
  shuffle(pool)

  const bottleCount = colorsCount + extraEmpty
  const bottles: BottleSpec[] = Array.from({ length: bottleCount }, () => ({ layers: [] }))

  // Fill non-empty bottles first (front part), leave extraEmpty at end
  for (let i = 0; i < colorsCount; i++) {
    const layers: BottleSpec['layers'] = []
    for (let k = 0; k < capacity; k++) {
      const color = pool.pop()!
      layers.push({ type: 'color', color })
    }
    bottles[i] = { layers }
  }
  // remaining bottles are empty

  return {
    capacity,
    bottles,
    order: [],
    crates: [],
    maxExtraEmpty: 0,
  }
}

// Convert any 'unknown' layers in a Level to visible color layers and turn off extra empty bottles.
export function revealLevel(level: Level): Level {
  return {
    ...level,
    bottles: level.bottles.map(b => ({
      layers: b.layers.map(l => (l.type === 'color' ? l : { type: 'color', color: l.color })),
    })),
    maxExtraEmpty: 0,
  }
}

function isTriviallySolved(level: Level): boolean {
  const cap = level.capacity
  return level.bottles.every((b) => {
    if (b.layers.length === 0) return true
    if (b.layers.length !== cap) return false
    return b.layers.every((l) => l.type === 'color' && l.color === b.layers[0].color)
  })
}

// Generate a solvable level by scrambling from a solved state with many valid pours.
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6D2B79F5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateSolvableLevel(opts?: { colors?: number; totalBottles?: number; capacity?: number; emptyBottles?: number; seed?: string }): Level {
  const capacity = opts?.capacity ?? 4
  const total = opts?.totalBottles ?? 20
  const emptyBottles = opts?.emptyBottles ?? 2
  const maxColors = Math.min(ALL_COLORS.length, total - emptyBottles)
  const colorsCount = Math.min(Math.max(opts?.colors ?? 6, 1), maxColors)
  const colorBottlesTotal = total - emptyBottles
  const palette = ALL_COLORS.slice(0, colorsCount)
  const rnd = opts?.seed ? mulberry32(hashSeed(opts.seed)) : Math.random

  function hashSeed(s: string): number {
    let h = 2166136261 >>> 0
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }

  // start from solved
  // Randomly split colorBottlesTotal into colorsCount positive integers (each >=1)
  const units = Array.from({ length: colorsCount }, () => 1)
  let remain = colorBottlesTotal - colorsCount
  while (remain > 0) {
    const i = (rnd() * colorsCount) | 0
    units[i]++
    remain--
  }

  // Build a random pool consistent with the bottle counts per color (units), then fill bottles.
  function serialize(s: GameState): string {
    return s.bottles.map(b => b.layers.map(l => l.color ?? '').join(',')).join('|')
  }
  function isSolvableByDFS(level: Level, nodeLimit = 4000): boolean {
    const start = initFromLevel(level)
    const seen = new Set<string>()
    const stack: { state: GameState; prev?: [number, number] }[] = [{ state: start }]
    while (stack.length && seen.size < nodeLimit) {
      const { state, prev } = stack.pop()!
      const key = serialize(state)
      if (seen.has(key)) continue
      seen.add(key)
      if (isVictorySimple(state)) return true
      for (let i = 0; i < state.bottles.length; i++) {
        for (let j = 0; j < state.bottles.length; j++) {
          if (i === j) continue
          if (prev && prev[0] === j && prev[1] === i) continue
          if (canPour(state, i, j)) {
            stack.push({ state: pour(state, i, j), prev: [i, j] })
          }
        }
      }
    }
    return false
  }

  function deal(): Level {
    const pool: ColorId[] = []
    for (let idx = 0; idx < colorsCount; idx++) {
      for (let k = 0; k < units[idx] * capacity; k++) pool.push(palette[idx])
    }
    shuffle(pool, rnd)
    const bottles: BottleSpec[] = []
    for (let i = 0; i < colorBottlesTotal; i++) {
      const layers: BottleSpec['layers'] = []
      for (let k = 0; k < capacity; k++) layers.push({ type: 'color', color: pool.pop()! })
      bottles.push({ layers })
    }
    for (let i = 0; i < emptyBottles; i++) bottles.push({ layers: [] })
    return { capacity, bottles, order: [], crates: [], maxExtraEmpty: 0 }
  }

  for (let attempt = 0; attempt < 10; attempt++) {
    const lvl = deal()
    if (isTriviallySolved(lvl)) continue
    if (isSolvableByDFS(lvl, 4000)) return lvl
  }
  return deal()
}

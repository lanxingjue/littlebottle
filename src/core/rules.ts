import type { Bottle, BottleSpec, ColorId, GameState, Level, Layer } from './types'
import { makeBottle } from './types'

export function initFromLevel(level: Level): GameState {
  return {
    capacity: level.capacity || 4,
    bottles: level.bottles.map(makeBottle),
    order: [...level.order],
    deliveredCounts: {} as any,
    crates: level.crates.map((c) => ({ spec: c, opened: false, injected: false })),
    maxExtraEmpty: level.maxExtraEmpty ?? 0,
    extraEmptyUsed: 0,
  }
}

export function isEmptyBottle(b: Bottle): boolean {
  return b.layers.length === 0
}

export function topLayer(b: Bottle): Layer | undefined {
  return b.layers[b.layers.length - 1]
}

export function isSealed(b: Bottle, capacity: number): boolean {
  if (b.layers.length !== capacity) return false
  const first = b.layers[0]
  if (!first || first.type !== 'color' || !first.color) return false
  for (const l of b.layers) {
    if (l.type !== 'color' || l.color !== first.color) return false
  }
  return true
}

// Determine the top contiguous run color to pour and how many layers are eligible
function topRunInfo(b: Bottle): { color: ColorId; count: number } | null {
  if (b.layers.length === 0) return null
  const last = b.layers[b.layers.length - 1]
  const baseColor = (last.type === 'color' ? last.color : last.color)!
  let count = 0
  for (let i = b.layers.length - 1; i >= 0; i--) {
    const l = b.layers[i]
    const c = (l.type === 'color' ? l.color : l.color)!
    if (c === baseColor) count++
    else break
  }
  return { color: baseColor, count }
}

export function canPour(state: GameState, from: number, to: number): boolean {
  if (from === to) return false
  const A = state.bottles[from], B = state.bottles[to]
  if (!A || !B) return false
  if (A.sealed || B.sealed) return false
  if (A.layers.length === 0) return false
  if (B.layers.length >= state.capacity) return false

  const run = topRunInfo(A)
  if (!run) return false

  if (isEmptyBottle(B)) return true
  const t = topLayer(B)!
  if (t.type !== 'color' || !t.color) return false
  return t.color === run.color
}

export function pour(state: GameState, from: number, to: number): GameState {
  if (!canPour(state, from, to)) return state
  const next: GameState = { ...state, bottles: state.bottles.map((b) => ({ layers: b.layers.map((l) => ({ ...l })), sealed: b.sealed })) }
  const A = next.bottles[from]
  const B = next.bottles[to]
  const run = topRunInfo(A)!
  const space = state.capacity - B.layers.length
  const moveCount = Math.min(space, run.count)

  for (let i = 0; i < moveCount; i++) {
    const l = A.layers.pop()!
    const color = (l.type === 'color' ? l.color : l.color)!
    B.layers.push({ type: 'color', color, revealed: true })
  }

  A.sealed = isSealed(A, state.capacity)
  B.sealed = isSealed(B, state.capacity)
  return next
}

export function deliverFromBottle(state: GameState, bottleIndex: number): GameState {
  const nextColor = state.order[0]
  if (!nextColor) return state
  const b = state.bottles[bottleIndex]
  if (!b || !b.sealed) return state
  const color = b.layers[0]?.color
  if (!color || color !== nextColor) return state

  const next: GameState = {
    ...state,
    bottles: state.bottles.filter((_, i) => i !== bottleIndex),
    order: state.order.slice(1),
    deliveredCounts: { ...state.deliveredCounts, [color]: state.deliveredCounts[color] + 1 },
  }

  // unlock crates
  for (const crate of next.crates) {
    if (!crate.opened && next.deliveredCounts[crate.spec.color] >= crate.spec.need) {
      crate.opened = true
    }
  }
  // inject opened contents once
  const toInject: BottleSpec[] = []
  for (const crate of next.crates) {
    if (crate.opened && !crate.injected) {
      toInject.push(...crate.spec.contents)
      crate.injected = true
    }
  }
  if (toInject.length) {
    next.bottles = next.bottles.concat(toInject.map(makeBottle))
  }
  return next
}

export function spawnEmptyBottle(state: GameState): GameState {
  if (state.extraEmptyUsed >= state.maxExtraEmpty) return state
  return {
    ...state,
    bottles: state.bottles.concat([{ layers: [], sealed: false }]),
    extraEmptyUsed: state.extraEmptyUsed + 1,
  }
}

export function isVictory(state: GameState): boolean {
  return state.order.length === 0
}

export function isVictorySimple(state: GameState): boolean {
  // All bottles are either empty or sealed
  for (const b of state.bottles) {
    if (b.layers.length === 0) continue
    if (!isSealed(b, state.capacity)) return false
  }
  return true
}

export function isVictoryMission(state: GameState): boolean {
  return isVictory(state) && isVictorySimple(state)
}

import type { GameState } from './types'
import { canPour, pour, isVictorySimple } from './rules'

function keyOf(s: GameState): string {
  return s.bottles.map(b => b.layers.map(l => l.color ?? '').join(',')).join('|')
}

export function findSolution(state: GameState, nodeLimit = 20000): Array<[number, number]> | null {
  const seen = new Set<string>()
  const states: GameState[] = []
  const moves: Array<[number, number] | null> = []
  const parent: number[] = []

  states.push(state)
  moves.push(null)
  parent.push(-1)

  let idx = 0
  while (idx < states.length && seen.size < nodeLimit) {
    const s = states[idx]
    const k = keyOf(s)
    if (seen.has(k)) {
      idx++
      continue
    }
    seen.add(k)
    if (isVictorySimple(s)) {
      const path: Array<[number, number]> = []
      let p = idx
      while (moves[p]) {
        path.push(moves[p] as [number, number])
        p = parent[p]
      }
      path.reverse()
      return path
    }
    for (let i = 0; i < s.bottles.length; i++) {
      for (let j = 0; j < s.bottles.length; j++) {
        if (i === j) continue
        if (canPour(s, i, j)) {
          const ns = pour(s, i, j)
          states.push(ns)
          moves.push([i, j])
          parent.push(idx)
        }
      }
    }
    idx++
  }
  return null
}

export function nextHint(state: GameState): [number, number] | null {
  const sol = findSolution(state, 15000)
  if (sol && sol.length > 0) return sol[0]
  for (let i = 0; i < state.bottles.length; i++) {
    for (let j = 0; j < state.bottles.length; j++) {
      if (i === j) continue
      if (!canPour(state, i, j)) continue
      const t = state.bottles[j]
      if (t.layers.length === 0) return [i, j]
      const top = t.layers[t.layers.length - 1]
      const sTop = state.bottles[i].layers[state.bottles[i].layers.length - 1]
      if (top.type === 'color' && sTop?.type === 'color' && top.color === sTop.color) {
        return [i, j]
      }
    }
  }
  return null
}

function sealedCount(s: GameState): number {
  const cap = s.capacity
  let n = 0
  for (const b of s.bottles) {
    if (b.layers.length === cap) {
      const c = b.layers[0]?.color
      if (c && b.layers.every(l => l.color === c)) n++
    }
  }
  return n
}

export function canIncreaseSealed(state: GameState, nodeLimit = 6000): boolean {
  const base = sealedCount(state)
  const seen = new Set<string>()
  const stack: { s: GameState; prev?: [number, number] }[] = [{ s: state }]
  while (stack.length && seen.size < nodeLimit) {
    const { s, prev } = stack.pop()!
    const k = keyOf(s)
    if (seen.has(k)) continue
    seen.add(k)
    if (sealedCount(s) > base) return true
    for (let i = 0; i < s.bottles.length; i++) {
      for (let j = 0; j < s.bottles.length; j++) {
        if (i === j) continue
        if (prev && prev[0] === j && prev[1] === i) continue
        if (canPour(s, i, j)) stack.push({ s: pour(s, i, j), prev: [i, j] })
      }
    }
  }
  return false
}

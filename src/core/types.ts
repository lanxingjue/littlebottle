export type ColorId =
  | 'red' | 'blue' | 'green' | 'yellow' | 'orange' | 'purple' | 'brown' | 'gray'
  | 'pink' | 'teal' | 'lime' | 'cyan' | 'magenta' | 'indigo' | 'navy' | 'maroon'
  | 'olive' | 'gold' | 'silver' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose'

export interface Layer {
  type: 'color' | 'unknown'
  color?: ColorId
  revealed?: boolean
}

export interface Bottle {
  layers: Layer[]
  sealed?: boolean
}

export interface BottleSpec {
  layers: Array<
    | { type: 'color'; color: ColorId }
    | { type: 'unknown'; color: ColorId }
  >
}

export interface CrateSpec {
  color: ColorId
  need: number
  contents: BottleSpec[]
}

export interface CrateState {
  spec: CrateSpec
  opened: boolean
  injected: boolean
}

export interface Level {
  capacity: number
  bottles: BottleSpec[]
  order: ColorId[]
  crates: CrateSpec[]
  maxExtraEmpty: number
}

export interface GameState {
  capacity: number
  bottles: Bottle[]
  order: ColorId[]
  deliveredCounts: Record<ColorId, number>
  crates: CrateState[]
  maxExtraEmpty: number
  extraEmptyUsed: number
}

export const COLORS: Record<ColorId, string> = {
  red: '#e04b59',
  blue: '#4a78e0',
  green: '#36b37e',
  yellow: '#ffd166',
  orange: '#f8961e',
  purple: '#8e62dc',
  brown: '#7a4f3b',
  gray: '#8e9aa6',
  pink: '#ff7ab6',
  teal: '#14b8a6',
  lime: '#84cc16',
  cyan: '#06b6d4',
  magenta: '#d946ef',
  indigo: '#6366f1',
  navy: '#1e3a8a',
  maroon: '#7b2c2c',
  olive: '#6b8e23',
  gold: '#d4af37',
  silver: '#a8b0b9',
  sky: '#38bdf8',
  violet: '#a78bfa',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#fb7185',
}

export function makeBottle(spec: BottleSpec): Bottle {
  return {
    layers: spec.layers.map((l) =>
      l.type === 'unknown'
        ? { type: 'unknown', color: l.color, revealed: false }
        : { type: 'color', color: l.color, revealed: true }
    ),
    sealed: false,
  }
}

export function cloneState(s: GameState): GameState {
  return {
    capacity: s.capacity,
    bottles: s.bottles.map((b) => ({
      sealed: b.sealed,
      layers: b.layers.map((l) => ({ ...l })),
    })),
    order: [...s.order],
    deliveredCounts: { ...s.deliveredCounts },
    crates: s.crates.map((c) => ({ spec: c.spec, opened: c.opened, injected: c.injected })),
    maxExtraEmpty: s.maxExtraEmpty,
    extraEmptyUsed: s.extraEmptyUsed,
  }
}

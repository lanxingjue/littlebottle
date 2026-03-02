import { useReducer } from 'react'
import type { GameState } from '../core/types'
import { initFromLevel, canPour, pour, deliverFromBottle, spawnEmptyBottle, isVictorySimple, isVictoryMission } from '../core/rules'
import { generateSolvableLevel } from '../core/generator'
import { nextHint } from '../core/solver'

export interface UIState {
  game: GameState
  selected: number | null
  past: GameState[]
  levelIndex: number
  victory: boolean
  mode: 'simple' | 'mission'
  difficultyColors: number
  seed?: string | null
  moves: number
  startedAt: number | null
  playMode: 'classic' | 'challenge'
  undoLeft: number
  hintLeft: number
}

type Action =
  | { type: 'select'; index: number }
  | { type: 'deliver'; index: number }
  | { type: 'spawnEmpty' }
  | { type: 'undo' }
  | { type: 'reset' }
  | { type: 'setLevel'; index: number }
  | { type: 'setMode'; mode: 'simple' | 'mission' }
  | { type: 'hint' }
  | { type: 'setDifficulty'; colors: number }
  | { type: 'setSeed'; seed: string | null }
  | { type: 'setPlayMode'; playMode: 'classic' | 'challenge' }

export function createInitialUIState(levelIndex = 0, mode: 'simple' | 'mission' = 'simple', difficultyColors = 6, seed: string | null = null, playMode: 'classic' | 'challenge' = 'classic'): UIState {
  const game = initFromLevel(
    generateSolvableLevel({ colors: difficultyColors, totalBottles: 20, capacity: 4, emptyBottles: 2, seed: seed ?? undefined })
  )
  return {
    game,
    selected: null,
    past: [],
    levelIndex,
    victory: false,
    mode,
    difficultyColors,
    seed,
    moves: 0,
    startedAt: null,
    playMode,
    undoLeft: playMode === 'challenge' ? 3 : 9999,
    hintLeft: playMode === 'challenge' ? 3 : 9999,
  }
}

export function reducer(state: UIState, action: Action): UIState {
  switch (action.type) {
    case 'select': {
      const i = action.index
      if (state.selected == null) {
        return { ...state, selected: i }
      }
      // second click: try pour
      if (state.selected === i) {
        return { ...state, selected: null }
      }
      if (!canPour(state.game, state.selected, i)) {
        return { ...state, selected: i }
      }
      const nextGame = pour(state.game, state.selected, i)
      const victory = state.mode === 'simple' ? isVictorySimple(nextGame) : isVictoryMission(nextGame)
      const startedAt = state.startedAt ?? Date.now()
      return { ...state, game: nextGame, selected: null, past: [...state.past, state.game], victory, moves: state.moves + 1, startedAt }
    }
    case 'deliver': {
      if (state.mode === 'simple') return state
      const nextGame = deliverFromBottle(state.game, action.index)
      if (nextGame === state.game) return state
      const victory = isVictoryMission(nextGame)
      return { ...state, past: [...state.past, state.game], game: nextGame, victory }
    }
    case 'spawnEmpty': {
      const nextGame = spawnEmptyBottle(state.game)
      if (nextGame === state.game) return state
      return { ...state, past: [...state.past, state.game], game: nextGame }
    }
    case 'undo': {
      if (state.playMode === 'challenge' && state.undoLeft <= 0) return state
      if (state.past.length === 0) return state
      const prev = state.past[state.past.length - 1]
      const rest = state.past.slice(0, -1)
      const victory = state.mode === 'simple' ? isVictorySimple(prev) : isVictoryMission(prev)
      return { ...state, game: prev, past: rest, selected: null, victory, undoLeft: state.playMode === 'challenge' ? state.undoLeft - 1 : state.undoLeft }
    }
    case 'reset': {
      return createInitialUIState(state.levelIndex, state.mode, state.difficultyColors, state.seed ?? null, state.playMode)
    }
    case 'setLevel': {
      return createInitialUIState(action.index, state.mode, state.difficultyColors, state.seed ?? null, state.playMode)
    }
    case 'setMode': {
      return createInitialUIState(state.levelIndex, action.mode, state.difficultyColors, state.seed ?? null, state.playMode)
    }
    case 'hint': {
      if (state.playMode === 'challenge' && state.hintLeft <= 0) return state
      const move = nextHint(state.game)
      if (!move) return state
      const nextGame = pour(state.game, move[0], move[1])
      const victory = state.mode === 'simple' ? isVictorySimple(nextGame) : isVictoryMission(nextGame)
      const startedAt = state.startedAt ?? Date.now()
      return { ...state, past: [...state.past, state.game], game: nextGame, selected: null, victory, moves: state.moves + 1, startedAt, hintLeft: state.playMode === 'challenge' ? state.hintLeft - 1 : state.hintLeft }
    }
    case 'setDifficulty': {
      return createInitialUIState(state.levelIndex, state.mode, action.colors, state.seed ?? null, state.playMode)
    }
    case 'setSeed': {
      return createInitialUIState(state.levelIndex, state.mode, state.difficultyColors, action.seed, state.playMode)
    }
    case 'setPlayMode': {
      return createInitialUIState(state.levelIndex, state.mode, state.difficultyColors, state.seed ?? null, action.playMode)
    }
    default:
      return state
  }
}

export function useGame(levelIndex = 0, mode: 'simple' | 'mission' = 'simple', difficultyColors = 6, seed: string | null = null, playMode: 'classic' | 'challenge' = 'classic') {
  return useReducer(reducer, createInitialUIState(levelIndex, mode, difficultyColors, seed, playMode))
}

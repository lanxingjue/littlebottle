import './App.css'
import { useGame } from './app/GameReducer'
import Board from './ui/components/Board'
import Controls from './ui/components/Controls'
import { LEVELS } from './core/level-presets'
import { useEffect, useMemo, useState } from 'react'
import { canPour } from './core/rules'
import { canIncreaseSealed } from './core/solver'
import { playPour, playCelebrate } from './ui/sound'

function parseInitial(): { mode: 'simple'|'mission'; colors: number; seed: string | null; playMode: 'classic'|'challenge' } {
  const q = new URLSearchParams(location.search)
  const mode = (q.get('mode') as any) || 'simple'
  const colors = Number(q.get('colors') || 6)
  const seed = q.get('seed')
  const playMode = (q.get('pm') as any) || 'classic'
  return { mode, colors: isFinite(colors) && colors >= 4 && colors <= 12 ? colors : 6, seed, playMode }
}

function makeShareUrl(state: ReturnType<typeof useGame>[0]): string {
  const seed = state.seed ?? `${Date.now()}`
  const params = new URLSearchParams({
    mode: state.mode,
    colors: String(state.difficultyColors),
    seed,
    pm: state.playMode,
  })
  return `${location.origin}${location.pathname}?${params.toString()}`
}

function setQueryParams(params: Partial<{ mode: string; colors: number; seed: string; pm: string }>) {
  const q = new URLSearchParams(location.search)
  Object.entries(params).forEach(([k, v]) => {
    if (v == null) return
    q.set(k, String(v))
  })
  history.replaceState(null, '', `${location.pathname}?${q.toString()}`)
}

function computeStars(moves: number, secs: number, colors: number): 1|2|3 {
  const s3 = colors * 6
  const s2 = colors * 8
  const t3 = colors * 8
  const t2 = colors * 12
  if (moves <= s3 && secs <= t3) return 3
  if (moves <= s2 && secs <= t2) return 2
  return 1
}

export default function App() {
  const init = useMemo(parseInitial, [])
  const [state, dispatch] = useGame(0, init.mode, init.colors, init.seed, init.playMode)
  const [screen, setScreen] = useState<'home' | 'game'>('game')
  useEffect(() => {
    setQueryParams({ mode: state.mode, colors: state.difficultyColors, pm: state.playMode, seed: state.seed ?? undefined })
  }, [state.mode, state.difficultyColors, state.playMode, state.seed])
  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: 12 }}>
      <h2 style={{ textAlign: 'center', margin: '8px 0' }}>瓶子填色解谜</h2>
      {screen === 'home' ? (
        <HomeScreen
          stateMode={state.mode}
          colors={state.difficultyColors}
          levelIndex={state.levelIndex}
          playMode={state.playMode}
          onMode={(m) => dispatch({ type: 'setMode', mode: m })}
          onColors={(c) => dispatch({ type: 'setDifficulty', colors: c })}
          onLevel={(i) => dispatch({ type: 'setLevel', index: i })}
          onPlayMode={(pm) => dispatch({ type: 'setPlayMode', playMode: pm })}
          onDaily={() => {
            const today = new Date()
            const seed = `${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}`
            dispatch({ type: 'setSeed', seed })
            setScreen('game')
          }}
          onStart={() => {
            dispatch({ type: 'reset' })
            setScreen('game')
          }}
        />
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <label style={{ fontSize: 12, color: '#555' }}>模式：</label>
            <select value={state.mode} onChange={(e) => dispatch({ type: 'setMode', mode: e.target.value as any })}>
              <option value="simple">简单拼色</option>
              <option value="mission">任务模式</option>
            </select>
            <label style={{ fontSize: 12, color: '#555' }}>颜色数：</label>
            <select value={state.difficultyColors} onChange={(e) => dispatch({ type: 'setDifficulty', colors: Number(e.target.value) })}>
              {Array.from({ length: 9 }, (_, k) => 4 + k).map(n => (
                <option value={n} key={n}>{n}</option>
              ))}
            </select>
            {state.mode === 'mission' && (
              <>
                <label style={{ fontSize: 12, color: '#555', marginLeft: 8 }}>关卡：</label>
                <select value={state.levelIndex} onChange={(e) => dispatch({ type: 'setLevel', index: Number(e.target.value) })}>
                  {LEVELS.map((_, i) => (
                    <option value={i} key={i}>Level {i + 1}</option>
                  ))}
                </select>
              </>
            )}
          </div>
          <div style={{ textAlign: 'center', fontSize: 12, color: '#555', marginBottom: 8 }}>
            目标：把每种颜色装满一瓶（全部瓶子要么空、要么封装）
          </div>
          <Board
            state={state}
            onBottleClick={(i) => {
              if (state.selected != null && state.selected !== i && canPour(state.game, state.selected, i)) {
                playPour()
              }
              dispatch({ type: 'select', index: i })
            }}
          />
          <Controls
            onUndo={() => dispatch({ type: 'undo' })}
            onSpawn={() => dispatch({ type: 'spawnEmpty' })}
            onReset={() => dispatch({ type: 'reset' })}
            showSpawn={state.game.extraEmptyUsed < state.game.maxExtraEmpty}
            onHint={() => dispatch({ type: 'hint' })}
          />
          <NoMoveHelper stateObj={state} onUndo={() => dispatch({ type: 'undo' })} onReset={() => dispatch({ type: 'reset' })} />
          {state.victory && (
            <CelebrateOverlay
              onHome={() => setScreen('home')}
              onAgain={() => dispatch({ type: 'reset' })}
              moves={state.moves}
              elapsedMs={state.startedAt ? Date.now() - state.startedAt : 0}
              colors={state.difficultyColors}
              shareUrl={makeShareUrl(state)}
            />
          )}
        </>
      )}
    </div>
  )
}

// reserved for potential quick-checks

function NoMoveHelper({ stateObj, onUndo, onReset }: { stateObj: ReturnType<typeof useGame>[0]; onUndo: () => void; onReset: () => void }) {
  const [progressPossible, setProgressPossible] = useState<boolean | null>(null)
  useEffect(() => {
    let cancelled = false
    setProgressPossible(null)
    // async compute to avoid blocking render
    setTimeout(() => {
      if (cancelled) return
      setProgressPossible(canIncreaseSealed(stateObj.game, 5000))
    }, 0)
    return () => { cancelled = true }
  }, [stateObj])
  if (progressPossible === null) return null
  if (progressPossible) return null
  const hasPast = stateObj.past.length > 0
  return (
    <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '6px 10px', border: '1px solid #e5e7eb', borderRadius: 8, background: '#fffbea', color: '#92400e' }}>
        <span>当前无法再拼满一个完整瓶子</span>
        {hasPast && <button onClick={onUndo} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff' }}>撤销一步</button>}
        <button onClick={onReset} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff' }}>重新开始</button>
      </div>
    </div>
  )
}

function CelebrateOverlay({ onHome, onAgain, moves, elapsedMs, colors, shareUrl }: { onHome: () => void; onAgain: () => void; moves: number; elapsedMs: number; colors: number; shareUrl: string }) {
  useEffect(() => { playCelebrate() }, [])
  const pieces = Array.from({ length: 24 })
  const secs = Math.round(elapsedMs / 100) / 10
  const stars = computeStars(moves, secs, colors)
  return (
    <div style={{
      position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(2px)', zIndex: 50
    }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {pieces.map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${(i / pieces.length) * 100}%`,
            top: -20,
            width: 8, height: 12, borderRadius: 2,
            background: ['#f59e0b','#10b981','#3b82f6','#ef4444','#a78bfa'][i % 5],
            animation: `fall ${1.2 + (i % 5) * 0.1}s ease-in ${i * 0.05}s forwards`,
            transform: `rotate(${(i * 37) % 360}deg)`,
          }} />
        ))}
      </div>
      <style>{`@keyframes fall{to{transform:translateY(110vh) rotate(720deg); opacity:0.8}}`}</style>
      <div style={{ padding: '16px 24px', borderRadius: 12, background: 'white', boxShadow: '0 6px 24px rgba(0,0,0,0.12)', textAlign: 'center', minWidth: 260 }}>
        <div style={{ fontSize: 22, color: '#065f46', marginBottom: 4 }}>恭喜通关！</div>
        <div style={{ color: '#374151', fontSize: 12, marginBottom: 10 }}>步数 {moves}，用时 {secs}s</div>
        <div style={{ marginBottom: 12, color: '#f59e0b', fontSize: 18 }}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={onHome} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff' }}>返回主页</button>
          <button onClick={onAgain} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #10b981', background: '#10b981', color: '#fff' }}>再来一局</button>
          <button onClick={() => navigator.clipboard?.writeText(shareUrl)} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff' }}>复制本局链接</button>
        </div>
      </div>
    </div>
  )
}

function HomeScreen(props: {
  stateMode: 'simple' | 'mission'
  colors: number
  levelIndex: number
  playMode: 'classic' | 'challenge'
  onMode: (m: 'simple' | 'mission') => void
  onColors: (c: number) => void
  onLevel: (i: number) => void
  onPlayMode: (m: 'classic' | 'challenge') => void
  onDaily: () => void
  onStart: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <label style={{ fontSize: 12, color: '#555' }}>模式：</label>
        <select value={props.stateMode} onChange={(e) => props.onMode(e.target.value as any)}>
          <option value="simple">简单拼色</option>
          <option value="mission">任务模式</option>
        </select>
        <label style={{ fontSize: 12, color: '#555' }}>颜色数：</label>
        <select value={props.colors} onChange={(e) => props.onColors(Number(e.target.value))}>
          {Array.from({ length: 9 }, (_, k) => 4 + k).map(n => (
            <option value={n} key={n}>{n}</option>
          ))}
        </select>
        <label style={{ fontSize: 12, color: '#555' }}>玩法：</label>
        <select value={props.playMode} onChange={(e) => props.onPlayMode(e.target.value as any)}>
          <option value="classic">经典</option>
          <option value="challenge">挑战</option>
        </select>
        {props.stateMode === 'mission' && (
          <>
            <label style={{ fontSize: 12, color: '#555' }}>关卡：</label>
            <select value={props.levelIndex} onChange={(e) => props.onLevel(Number(e.target.value))}>
              {LEVELS.map((_, i) => (
                <option value={i} key={i}>Level {i + 1}</option>
              ))}
            </select>
          </>
        )}
      </div>
      <div style={{ fontSize: 12, color: '#555' }}>目标：把每种颜色装满一瓶（全部瓶子要么空、要么封装）</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={props.onStart} style={{ padding: '10px 16px', borderRadius: 10, background: '#3b82f6', color: '#fff', border: 'none', boxShadow: '0 2px 8px rgba(59,130,246,0.3)' }}>
          开始游戏
        </button>
        <button onClick={props.onDaily} style={{ padding: '10px 16px', borderRadius: 10, background: '#059669', color: '#fff', border: 'none', boxShadow: '0 2px 8px rgba(5,150,105,0.3)' }}>
          每日挑战
        </button>
      </div>
    </div>
  )
}

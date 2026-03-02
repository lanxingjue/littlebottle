import type { UIState } from '../../app/GameReducer'
import { COLORS } from '../../core/types'

export default function Crates({ state }: { state: UIState }) {
  return (
    <div style={{ display: 'flex', gap: 8, padding: '8px 12px', flexWrap: 'wrap' }}>
      {state.game.crates.map((c, i) => {
        const need = c.spec.need
        const have = state.game.deliveredCounts[c.spec.color]
        const unlocked = c.opened
        return (
          <div key={i} style={{
            border: '2px solid #ccc',
            borderRadius: 8,
            padding: '6px 8px',
            minWidth: 80,
            background: unlocked ? '#f9fff4' : '#fff',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 14, height: 14, background: COLORS[c.spec.color], borderRadius: 4, display: 'inline-block' }} />
              <span style={{ fontSize: 12 }}>{c.spec.color}</span>
              <span style={{ marginLeft: 'auto', fontSize: 12 }}>{have}/{need}</span>
            </div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{unlocked ? '已解锁' : '锁定'}</div>
          </div>
        )
      })}
    </div>
  )
}

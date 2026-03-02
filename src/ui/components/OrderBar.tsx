import { COLORS } from '../../core/types'

interface Props {
  nextColor?: keyof typeof COLORS
  counts: Record<string, number>
}

export default function OrderBar({ nextColor, counts }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px' }}>
      <div>订单：</div>
      {nextColor ? (
        <div
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            background: COLORS[nextColor],
            color: '#fff',
            minWidth: 60,
            textAlign: 'center',
          }}
        >
          {nextColor}
        </div>
      ) : (
        <div>已完成</div>
      )}
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(counts).map(([c, n]) => (
          <div key={c} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ width: 10, height: 10, background: (COLORS as any)[c], borderRadius: 3, display: 'inline-block' }} />
            <span style={{ fontSize: 12 }}>{n}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

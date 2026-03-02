interface Props {
  onUndo: () => void
  onSpawn: () => void
  onReset: () => void
  showSpawn?: boolean
  onHint?: () => void
}

export default function Controls({ onUndo, onSpawn, onReset, showSpawn = true, onHint }: Props) {
  const btn = {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #d0d5dd',
    background: 'linear-gradient(180deg,#ffffff,#f7fafc)',
    color: '#222',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(16,24,40,0.08)',
  } as React.CSSProperties
  return (
    <div style={{ display: 'flex', gap: 8, padding: '8px 12px' }}>
      <button style={btn} onClick={onUndo}>撤销一步</button>
      {showSpawn && <button style={btn} onClick={onSpawn}>生成空瓶</button>}
      {onHint && <button style={btn} onClick={onHint}>提示一步</button>}
      <button style={btn} onClick={onReset}>重开关卡</button>
    </div>
  )
}

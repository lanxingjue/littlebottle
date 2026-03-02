import Bottle from './Bottle'
import type { UIState } from '../../app/GameReducer'

interface Props {
  state: UIState
  onBottleClick: (i: number) => void
}

export default function Board({ state, onBottleClick }: Props) {
  const cols = 5
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: 8,
        justifyItems: 'center',
        alignItems: 'end',
        width: '100%',
        maxWidth: 420,
        margin: '0 auto',
      }}
    >
      {state.game.bottles.map((b, i) => (
        <Bottle
          key={i}
          bottle={b}
          capacity={state.game.capacity}
          selected={state.selected === i}
          onClick={() => onBottleClick(i)}
        />
      ))}
    </div>
  )
}

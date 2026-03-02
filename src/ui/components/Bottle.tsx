import type { Bottle as BottleType } from '../../core/types'
import { COLORS } from '../../core/types'
import { useEffect, useState } from 'react'

interface Props {
  bottle: BottleType
  capacity: number
  selected?: boolean
  canInteract?: boolean
  onClick?: () => void
}

export default function Bottle({ bottle, capacity, selected, onClick }: Props) {
  const height = 140
  const width = 48
  const layerHeight = height / capacity
  const borderColor = selected ? '#3b82f6' : bottle.sealed ? '#6b7280' : '#c7d2fe'
  const top = bottle.layers[bottle.layers.length - 1]
  const topColor = top && top.type === 'color' ? COLORS[top.color!] : undefined
  const [taken, setTaken] = useState(false)
  const [animSeal, setAnimSeal] = useState(false)
  useEffect(() => {
    if (bottle.sealed && !taken) {
      setAnimSeal(true)
      const t = setTimeout(() => setTaken(true), 450)
      return () => clearTimeout(t)
    }
    if (!bottle.sealed) {
      setTaken(false)
      setAnimSeal(false)
    }
  }, [bottle.sealed, taken])

  return (
    <div
      onClick={onClick}
      style={{
        width,
        height: height + 16,
        margin: 8,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        position: 'relative',
        filter: selected ? 'drop-shadow(0 2px 8px rgba(59,130,246,0.4))' : 'drop-shadow(0 1px 4px rgba(0,0,0,0.15))',
        opacity: taken ? 0 : 1,
        transform: animSeal ? 'translateY(-12px) scale(0.9)' : 'none',
        transition: 'transform 300ms ease, opacity 300ms ease',
        pointerEvents: taken ? 'none' : undefined,
      }}
    >
      <div
        style={{
          width,
          height,
          border: `2px solid ${borderColor}`,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          overflow: 'hidden',
          background: 'linear-gradient(180deg,#f8fafc,#eef2f7)',
          position: 'relative',
        }}
      >
        {Array.from({ length: capacity }).map((_, i) => {
          const layer = i < bottle.layers.length ? bottle.layers[i] : undefined
          const color =
            layer == null
              ? 'transparent'
              : layer.type === 'color'
              ? COLORS[layer.color!]
              : '#1f2937'
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                bottom: i * layerHeight,
                width: '100%',
                height: layerHeight - 2,
                background: color,
                color: '#fff',
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderTop: '1px solid rgba(0,0,0,0.06)',
                transition: 'bottom 240ms ease',
              }}
            >
              {layer && layer.type === 'unknown' ? '?' : ''}
            </div>
          )
        })}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: 'linear-gradient(180deg,rgba(255,255,255,0.7),rgba(255,255,255,0))',
          }}
        />
      </div>
      {topColor && (
        <div
          style={{
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 12,
            height: 12,
            background: topColor,
            borderRadius: 12,
            border: '2px solid #fff',
            boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
          }}
          aria-label="top-color"
        />
      )}
      {bottle.sealed && (
        <div
          style={{
            position: 'absolute',
            top: -6,
            right: -6,
            padding: '2px 6px',
            background: '#374151',
            color: '#fff',
            borderRadius: 6,
            fontSize: 10,
          }}
        >
          封
        </div>
      )}
    </div>
  )
}

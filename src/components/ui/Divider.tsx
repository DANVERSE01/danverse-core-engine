import type { CSSProperties } from 'react'
import { THEME } from '@/lib/constants'

interface DividerProps {
  vertical?: boolean
  style?: CSSProperties
}

export function Divider({ vertical, style }: DividerProps) {
  return (
    <div
      style={{
        width: vertical ? 1 : '100%',
        height: vertical ? '100%' : 1,
        background: THEME.border,
        flexShrink: 0,
        ...(vertical ? { alignSelf: 'stretch' } : {}),
        ...style,
      }}
    />
  )
}

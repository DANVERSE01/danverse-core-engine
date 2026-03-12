import { useState, type ReactNode, type CSSProperties } from 'react'
import { THEME } from '@/lib/constants'
import { Tooltip } from './Tooltip'

interface IconBtnProps {
  icon: ReactNode
  label?: string
  onClick?: () => void
  active?: boolean
  danger?: boolean
  small?: boolean
  disabled?: boolean
  style?: CSSProperties
  'aria-label'?: string
  title?: string
}

export function IconBtn({ icon, label, onClick, active, danger, small, disabled, style, 'aria-label': ariaLabel, title }: IconBtnProps) {
  const [hov, setHov] = useState(false)
  const size = small ? 28 : 32

  return (
    <Tooltip label={label}>
      <button
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        title={title ?? label}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: 7,
          border: `1px solid ${active ? THEME.accent : hov ? THEME.borderHover : THEME.border}`,
          background: active ? THEME.accentDim : hov ? THEME.bgHover : 'transparent',
          color: danger ? THEME.danger : active ? THEME.accent : hov ? THEME.text : THEME.textSub,
          cursor: disabled ? 'not-allowed' : 'pointer',
          fontSize: small ? 12 : 14,
          transition: 'all 0.15s',
          flexShrink: 0,
          opacity: disabled ? 0.4 : 1,
          fontFamily: 'inherit',
          ...style,
        }}
      >
        {icon}
      </button>
    </Tooltip>
  )
}

import { useState } from 'react'
import { THEME } from '@/lib/constants'

type BtnVariant = 'ghost' | 'primary' | 'danger'

interface TextBtnProps {
  label: string
  onClick?: () => void
  variant?: BtnVariant
  small?: boolean
  disabled?: boolean
  fullWidth?: boolean
}

export function TextBtn({ label, onClick, variant = 'ghost', small, disabled, fullWidth }: TextBtnProps) {
  const [hov, setHov] = useState(false)
  const isPrimary = variant === 'primary'
  const isDanger = variant === 'danger'

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: small ? '4px 10px' : '6px 14px',
        borderRadius: 7,
        width: fullWidth ? '100%' : undefined,
        border: `1px solid ${
          isPrimary ? THEME.accent : isDanger ? THEME.danger : hov ? THEME.borderHover : THEME.border
        }`,
        background: isPrimary
          ? hov ? '#00c9a0' : THEME.accent
          : isDanger
          ? hov ? THEME.dangerDim : 'transparent'
          : hov ? THEME.bgHover : 'transparent',
        color: isPrimary ? '#000' : isDanger ? THEME.danger : hov ? THEME.text : THEME.textSub,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: small ? 11 : 12.5,
        fontWeight: isPrimary ? 600 : 500,
        letterSpacing: '0.02em',
        transition: 'all 0.15s',
        whiteSpace: 'nowrap',
        opacity: disabled ? 0.4 : 1,
        fontFamily: 'inherit',
      }}
    >
      {label}
    </button>
  )
}
